import React, { useState, useEffect } from 'react';
import num2persian from 'num2persian';
import { 
  auth, 
  db, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from './firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

import { MonthlyIncomePrompt } from './components/MonthlyIncomePrompt';
import { InstallmentCard } from './components/InstallmentCard';
import { SharedVaultCard } from './components/SharedVaultCard';

const THEME_KEY = 'finance_app_theme_mode';

export default function App() {
  // --- Dark Mode State ---
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    return savedTheme ? JSON.parse(savedTheme) : false;
  });

  useEffect(() => {
    localStorage.setItem(THEME_KEY, JSON.stringify(darkMode));
  }, [darkMode]);

  // --- Auth & Sync State ---
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  
  // Auth Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [familyCodeInput, setFamilyCodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  // --- Shared App State (Synced with Firestore) ---
  const [appState, setAppState] = useState({
    balance: 0,
    familyMembers: [],
    transactions: [],
    loans: [],
    installments: [],
    boxes: [],
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedLoanId, setSelectedLoanId] = useState(null);

  // Transaction Form & Modal
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txForm, setTxForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'خوراک و سوپرمارکت',
    owner: 'شخصی',
    date: new Date().toISOString().split('T')[0],
  });

  // Loan Form
  const [loanForm, setLoanForm] = useState({
    title: '',
    installmentAmount: '',
    totalCount: '',
    startDate: new Date().toISOString().split('T')[0],
    owner: 'مشترک',
  });

  // Vault Form & Modal
  const [boxForm, setBoxForm] = useState({ title: '', goal: '' });
  const [transferModal, setTransferModal] = useState({ open: false, boxId: null, type: 'deposit' });
  const [transferAmount, setTransferAmount] = useState('');

  // Member Form
  const [memberForm, setMemberForm] = useState({ name: '', income: '' });

  // 1. Listen to Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Sync (وقتی کاربر لاگین است، تمام تغییرات بقیه همزمان سینک می‌شود)
  useEffect(() => {
    if (!currentUser) return;

    // شناسه خانواده از دیتای کاربر یا کد اختصاصی
    const familyId = currentUser.photoURL || 'FAM-DEFAULT';
    const familyDocRef = doc(db, 'families', familyId);

    const unsubscribe = onSnapshot(familyDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setAppState(docSnap.data());
      } else {
        // ایجاد سند خانواده در صورت عدم وجود
        const initialData = {
          balance: 0,
          familyMembers: [{ id: currentUser.uid, name: currentUser.displayName || 'کاربر', income: 0 }],
          transactions: [],
          loans: [],
          installments: [],
          boxes: [],
        };
        setDoc(familyDocRef, initialData);
        setAppState(initialData);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Helper to Push Updated Data to Firestore
  const updateCloudState = async (newState) => {
    if (!currentUser) return;
    const familyId = currentUser.photoURL || 'FAM-DEFAULT';
    const familyDocRef = doc(db, 'families', familyId);
    await setDoc(familyDocRef, newState, { merge: true });
  };

  const formatCurrency = (val) => Number(val || 0).toLocaleString('fa-IR');
  const getPersianWords = (val) => (val && !isNaN(val) && Number(val) > 0 ? num2persian(val) + ' تومان' : '');

  // --- Auth Handlers ---
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'register') {
        if (!displayName) return setAuthError('لطفاً نام خود را وارد کنید.');
        const familyCode = familyCodeInput.trim() ? familyCodeInput.trim().toUpperCase() : 'FAM-' + Math.floor(1000 + Math.random() * 9000);
        
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // ذخیره کد خانواده در photoURL به عنوان میانبر ساده
        await userCredential.user.updateProfile({
          displayName: displayName,
          photoURL: familyCode
        });
        window.location.reload();
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setAuthError('خطا در ورود/ثبت‌نام. ایمیل یا رمز عبور را بررسی کنید.');
    }
  };

  const handleLogout = () => {
    if (confirm('آیا می‌خواهید از حساب کاربری خارج شوید؟')) {
      signOut(auth);
    }
  };

  // --- Transaction Handlers ---
  const handleConfirmMonthlySalary = (salaryAmount) => {
    if (!salaryAmount || salaryAmount <= 0) return;
    const autoIncomeTx = {
      id: Date.now().toString(),
      title: 'حقوق ماهانه',
      amount: salaryAmount,
      type: 'income',
      category: 'حقوق و درآمد',
      owner: 'شخصی',
      date: new Date().toISOString().split('T')[0],
      createdBy: currentUser?.displayName || 'کاربر',
    };

    const newState = {
      ...appState,
      balance: appState.balance + salaryAmount,
      transactions: [autoIncomeTx, ...appState.transactions],
    };
    updateCloudState(newState);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amountNum = Number(txForm.amount);
    if (!txForm.title || !amountNum) return alert('لطفاً عنوان و مبلغ را وارد کنید.');

    const newTx = {
      id: Date.now().toString(),
      ...txForm,
      amount: amountNum,
      createdBy: currentUser?.displayName || 'کاربر',
    };

    const balanceChange = txForm.type === 'income' ? amountNum : -amountNum;
    const newState = {
      ...appState,
      balance: appState.balance + balanceChange,
      transactions: [newTx, ...appState.transactions],
    };

    updateCloudState(newState);
    setTxForm({
      title: '',
      amount: '',
      type: 'expense',
      category: 'خوراک و سوپرمارکت',
      owner: 'شخصی',
      date: new Date().toISOString().split('T')[0],
    });
    setIsTxModalOpen(false);
  };

  const handleDeleteTransaction = (id) => {
    const tx = appState.transactions.find((t) => t.id === id);
    if (!tx || !confirm('آیا از حذف این تراکنش اطمینان دارید؟')) return;

    const balanceReversal = tx.type === 'income' ? -tx.amount : tx.amount;
    const newState = {
      ...appState,
      balance: appState.balance + balanceReversal,
      transactions: appState.transactions.filter((t) => t.id !== id),
    };

    updateCloudState(newState);
  };

  // --- Dynamic Theme Styles ---
  const theme = {
    bg: darkMode ? 'bg-[#131314]' : 'bg-[#F8F9FA]',
    surface: darkMode ? 'bg-[#1E1E20]' : 'bg-[#FFFFFF]',
    surfaceContainer: darkMode ? 'bg-[#282A2C]' : 'bg-[#F1F3F4]',
    textPrimary: darkMode ? 'text-[#E3E2E6]' : 'text-[#1F1F1F]',
    textSecondary: darkMode ? 'text-[#C4C7C5]' : 'text-[#444746]',
    primary: darkMode ? 'bg-[#A8C7FA] text-[#042EC0]' : 'bg-[#0B57D0] text-white',
    primaryContainer: darkMode ? 'bg-[#004A77] text-[#C2E7FF]' : 'bg-[#D3E3FD] text-[#041E49]',
    border: darkMode ? 'border-[#444746]' : 'border-[#E1E3E1]',
    inputBg: darkMode ? 'bg-[#1E1E20]' : 'bg-[#F1F3F4]',
  };

  if (authLoading) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center font-sans ${theme.textPrimary}`}>
        <p className="animate-pulse text-sm">در حال بارگذاری اطلاعات...</p>
      </div>
    );
  }

  // --- Auth / Login View ---
  if (!currentUser) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center p-4 dir-rtl ${theme.textPrimary} font-sans`}>
        <div className={`${theme.surface} p-6 rounded-[28px] shadow-sm max-w-sm w-full space-y-6 border ${theme.border}`}>
          <div className="text-center space-y-2">
            <div className={`inline-flex p-3 rounded-2xl mb-1 ${theme.primaryContainer}`}>
              <span className="material-symbols-outlined text-3xl">account_balance_wallet</span>
            </div>
            <h1 className="text-xl font-bold">ورود به حساب خانواده</h1>
            <p className={`text-xs ${theme.textSecondary}`}>جهت سینک اطلاعات بین اعضا وارد شوید.</p>
          </div>

          <div className={`flex ${theme.surfaceContainer} p-1 rounded-full text-xs font-semibold`}>
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 rounded-full transition-all ${
                authMode === 'login' ? `${theme.primary} shadow-sm` : theme.textSecondary
              }`}
            >
              ورود
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 rounded-full transition-all ${
                authMode === 'register' ? `${theme.primary} shadow-sm` : theme.textSecondary
              }`}
            >
              ثبت‌نام جدید
            </button>
          </div>

          {authError && <p className="text-xs text-red-500 text-center font-bold">{authError}</p>}

          <form onSubmit={handleAuth} className="space-y-3">
            {authMode === 'register' && (
              <div>
                <label className={`block text-xs font-medium ${theme.textSecondary} mb-1`}>نام شما</label>
                <input
                  type="text"
                  required
                  className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs outline-none`}
                  placeholder="مثلاً: علی"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className={`block text-xs font-medium ${theme.textSecondary} mb-1`}>ایمیل</label>
              <input
                type="email"
                required
                className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs outline-none`}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className={`block text-xs font-medium ${theme.textSecondary} mb-1`}>رمز عبور</label>
              <input
                type="password"
                required
                className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs outline-none`}
                placeholder="حداقل ۶ کاراکتر"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {authMode === 'register' && (
              <div>
                <label className={`block text-xs font-medium ${theme.textSecondary} mb-1`}>کد خانواده (اختیاری جهت اتصال به بقیه)</label>
                <input
                  type="text"
                  className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs uppercase outline-none`}
                  placeholder="FAM-1234 (اگر دارید وارد کنید)"
                  value={familyCodeInput}
                  onChange={(e) => setFamilyCodeInput(e.target.value)}
                />
              </div>
            )}

            <button
              type="submit"
              className={`w-full ${theme.primary} font-medium py-3 rounded-full transition shadow-sm text-xs mt-2`}
            >
              {authMode === 'login' ? 'ورود به حساب' : 'ایجاد حساب و ورود'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Calculations
  const totalBoxesBalance = (appState.boxes || []).reduce((sum, b) => sum + b.current, 0);
  const grandTotalBalance = appState.balance + totalBoxesBalance;

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.textPrimary} pb-28 dir-rtl font-sans transition-colors duration-200`}>
      <MonthlyIncomePrompt onConfirm={handleConfirmMonthlySalary} />

      {/* Top App Bar */}
      <header className={`${theme.surface} border-b ${theme.border} p-4 sticky top-0 z-30 max-w-md mx-auto flex justify-between items-center`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${theme.primaryContainer} flex items-center justify-center font-bold text-sm`}>
            {currentUser.displayName ? currentUser.displayName.charAt(0) : 'U'}
          </div>
          <div>
            <h1 className="font-bold text-sm">{currentUser.displayName || currentUser.email}</h1>
            <p className={`text-[10px] ${theme.textSecondary} flex items-center gap-1`}>
              کد خانواده: <span className={`font-mono ${theme.surfaceContainer} px-1 rounded font-bold`}>{currentUser.photoURL || 'اصلی'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* دکمه خروج از حساب */}
          <button
            onClick={handleLogout}
            className={`p-2 rounded-full ${theme.surfaceContainer} text-red-500 text-sm flex items-center justify-center`}
            title="خروج از حساب"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
          </button>

          {/* Theme Switcher Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full ${theme.surfaceContainer} text-sm flex items-center justify-center`}
            title="تغییر تم"
          >
            <span className="material-symbols-outlined text-lg">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        {/* --- Dashboard Tab --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            <div className={`${theme.primaryContainer} p-6 rounded-[28px] space-y-4 relative overflow-hidden`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-medium opacity-80">موجودی قابل خرج (همگام‌سازی آنلاین)</span>
                  <h2 className="text-3xl font-black mt-1">
                    {formatCurrency(appState.balance)} <span className="text-sm font-normal opacity-80">تومان</span>
                  </h2>
                </div>
                <span className="material-symbols-outlined text-4xl opacity-80">sync_alt</span>
              </div>

              <div className="pt-3 border-t border-current/20 flex justify-between items-center text-xs opacity-90">
                <span>کل دارایی (با باکس‌ها):</span>
                <span className="font-bold">{formatCurrency(grandTotalBalance)} تومان</span>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className={`${theme.surface} p-4 rounded-[24px] space-y-3 border ${theme.border}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xs flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">history</span>
                  تراکنش‌های اخیر (سینک آنلاین)
                </h3>
                <button onClick={() => setActiveTab('transactions')} className={`text-xs ${theme.primaryText} font-bold flex items-center`}>
                  همه
                  <span className="material-symbols-outlined text-sm">chevron_left</span>
                </button>
              </div>

              {(appState.transactions || []).length === 0 ? (
                <p className={`text-xs ${theme.textSecondary} text-center py-6`}>تراکنشی ثبت نشده است.</p>
              ) : (
                <div className="space-y-2">
                  {(appState.transactions || []).slice(0, 4).map((t) => (
                    <div key={t.id} className={`flex justify-between items-center text-xs p-3 ${theme.surfaceContainer} rounded-2xl`}>
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl flex items-center ${t.type === 'income' ? 'bg-[#E6F4EA] dark:bg-[#0F3818] text-[#137333] dark:text-[#C4EDD0]' : 'bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F2B8B5]'}`}>
                          <span className="material-symbols-outlined text-base">
                            {t.type === 'income' ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                        </div>
                        <div>
                          <p className="font-bold">{t.title}</p>
                          <p className={`text-[10px] ${theme.textSecondary}`}>
                            ثبت توسط: {t.createdBy}
                          </p>
                        </div>
                      </div>
                      <span className={`font-bold text-sm ${t.type === 'income' ? 'text-[#137333] dark:text-[#C4EDD0]' : 'text-[#C5221F] dark:text-[#F2B8B5]'}`}>
                        {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- Transactions Tab --- */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm">تاریخچه تراکنش‌ها</h3>
              <button
                onClick={() => setIsTxModalOpen(true)}
                className={`${theme.primaryContainer} text-xs font-bold px-3 py-2 rounded-full flex items-center gap-1`}
              >
                <span className="material-symbols-outlined text-base">add</span>
                ثبت جدید
              </button>
            </div>

            <div className="space-y-2">
              {(appState.transactions || []).map((t) => (
                <div key={t.id} className={`${theme.surface} p-3.5 rounded-2xl border ${theme.border} flex justify-between items-center text-xs`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${t.type === 'income' ? 'bg-[#E6F4EA] dark:bg-[#0F3818] text-[#137333] dark:text-[#C4EDD0]' : 'bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F2B8B5]'}`}>
                      <span className="material-symbols-outlined text-base">
                        {t.type === 'income' ? 'south_west' : 'north_east'}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold block">{t.title}</span>
                      <span className={`text-[10px] ${theme.textSecondary}`}>
                        {t.category} • ثبت: {t.createdBy}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-sm ${t.type === 'income' ? 'text-[#137333] dark:text-[#C4EDD0]' : 'text-[#C5221F] dark:text-[#F2B8B5]'}`}>
                      {formatCurrency(t.amount)}
                    </span>
                    <button onClick={() => handleDeleteTransaction(t.id)} className={`${theme.textSecondary} hover:text-[#B3261E]`}>
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setIsTxModalOpen(true)}
        className={`fixed bottom-20 left-4 ${theme.primaryContainer} border ${theme.border} w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center z-40 active:scale-95 transition`}
      >
        <span className="material-symbols-outlined text-2xl">edit</span>
      </button>

      {/* Transaction Modal */}
      {isTxModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end justify-center z-50">
          <div className={`${theme.surface} p-6 rounded-t-[28px] max-w-md w-full space-y-4 dir-rtl text-right border-t ${theme.border}`}>
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-sm">ثبت تراکنش جدید</h4>
              <button onClick={() => setIsTxModalOpen(false)} className={theme.textSecondary}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-3">
              <div className={`flex ${theme.surfaceContainer} p-1 rounded-full text-xs font-semibold`}>
                <button
                  type="button"
                  onClick={() => setTxForm({ ...txForm, type: 'expense' })}
                  className={`flex-1 py-2 rounded-full transition ${
                    txForm.type === 'expense' ? 'bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F2B8B5]' : theme.textSecondary
                  }`}
                >
                  هزینه
                </button>
                <button
                  type="button"
                  onClick={() => setTxForm({ ...txForm, type: 'income' })}
                  className={`flex-1 py-2 rounded-full transition ${
                    txForm.type === 'income' ? 'bg-[#E6F4EA] dark:bg-[#0F3818] text-[#137333] dark:text-[#C4EDD0]' : theme.textSecondary
                  }`}
                >
                  درآمد
                </button>
              </div>

              <input
                type="text"
                placeholder="عنوان تراکنش"
                required
                className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs outline-none`}
                value={txForm.title}
                onChange={(e) => setTxForm({ ...txForm, title: e.target.value })}
              />

              <div>
                <input
                  type="number"
                  placeholder="مبلغ (تومان)"
                  required
                  className={`w-full p-3 ${theme.inputBg} border ${theme.border} rounded-xl text-xs outline-none`}
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                />
                <p className={`text-[10px] ${theme.primaryText} mt-1`}>{getPersianWords(txForm.amount)}</p>
              </div>

              <button type="submit" className={`w-full ${theme.primary} font-medium py-3 rounded-full text-xs shadow-sm`}>
                ثبت آنلاین
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className={`fixed bottom-0 left-0 right-0 ${theme.surface} border-t ${theme.border} max-w-md mx-auto z-30`}>
        <div className="flex justify-around items-center h-16 px-2">
          {[
            { id: 'dashboard', label: 'داشبورد', icon: 'space_dashboard' },
            { id: 'transactions', label: 'تراکنش‌ها', icon: 'receipt_long' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center flex-1 h-full"
              >
                <div className={`px-4 py-1 rounded-full transition-all ${isActive ? theme.primaryContainer : theme.textSecondary}`}>
                  <span className="material-symbols-outlined text-xl">{tab.icon}</span>
                </div>
                <span className={`text-[10px] mt-0.5 ${isActive ? 'font-bold' : theme.textSecondary}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}