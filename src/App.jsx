import React, { useState, useEffect } from 'react';
import Features from './components/Features';
import QuitSmokingView from './components/QuitSmokingView';
import LoanCalculator from './components/LoanCalculator';
import Transactions from './components/Transactions';
import FamilySetup from './components/FamilySetup';
import NotificationManager from './components/NotificationManager';
import CalorieTracker from './components/CalorieTracker';

import { 
  auth, db, googleProvider, signInWithPopup, 
  createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged 
} from './firebase';

import { 
  collection, addDoc, query, where, onSnapshot, 
  deleteDoc, updateDoc, doc, serverTimestamp 
} from 'firebase/firestore';

import AuthForm from './components/AuthForm';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Profile from './components/Profile';
import SavingsBoxes from './components/SavingsBoxes';
import AddLoanForm from './components/AddLoanForm';
import LoanList from './components/LoanList';
import { numberToPersianWords } from './utils/numberToWords';
import InstallPWA from './components/InstallPWA';
import { 
  ShoppingCart, TrendingUp, Plus, ChevronDown, ArrowDownRight, ArrowUpRight, 
  Users, LogOut, Key, X, CheckCircle2, List 
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [error, setError] = useState('');

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [balance, setBalance] = useState(0);
  const [loans, setLoans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [members, setMembers] = useState([]);

  // وضعیت نشست گروه خانواده
  const [familySession, setFamilySession] = useState(null);

  // ==================== Stateهای اصلی مودال تراکنش ====================
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('خوراک');
  const [txTitle, setTxTitle] = useState('');

  // ==================== Stateهای جدید برای حالت Single/Multi ====================
  const [initialTxMode, setInitialTxMode] = useState('single'); // 'single' | 'multi'

  // تابع باز کردن مودال با حالت مشخص
  const handleOpenAddModal = (mode = 'single') => {
    setInitialTxMode(mode);
    setShowTxModal(true);
  };
  // ===========================================================================

  // ==================== متغیرهای فرم وام ====================
  const [title, setTitle] = useState('');
  const [principalAmount, setPrincipalAmount] = useState(''); 
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [installments, setInstallments] = useState('');
  const [payDay, setPayDay] = useState('');
  const [note, setNote] = useState('');

  const [showAddLoanModal, setShowAddLoanModal] = useState(false);

  // ==================== کدهای مخفی (Secret Features) ====================
  const [activeSecretFeatures, setActiveSecretFeatures] = useState(() => {
    return JSON.parse(localStorage.getItem('secret_features') || '[]');
  });
  const [showFullCodeDrawer, setShowFullCodeDrawer] = useState(false);
  const [showSecretInput, setShowSecretInput] = useState(false);
  const [secretInputCode, setSecretInputCode] = useState('');

  const handleSecretCodeSubmit = (inputCode) => {
    const cleanCode = inputCode.trim().toLowerCase();
    
    if (cleanCode === 'full') {
      setShowFullCodeDrawer(true);
      setSecretInputCode('');
      setShowSecretInput(false);
      return;
    }

    if (cleanCode === 'fat burning') {
      if (!activeSecretFeatures.includes('calorie_tracker')) {
        const updated = [...activeSecretFeatures, 'calorie_tracker'];
        setActiveSecretFeatures(updated);
        localStorage.setItem('secret_features', JSON.stringify(updated));
        
        setActiveTab('calorie_tracker');
        alert('بخش کالری‌شمار با موفقیت فعال شد! 🔥');
        setSecretInputCode('');
        setShowSecretInput(false);
      } else {
        setActiveTab('calorie_tracker');
        setSecretInputCode('');
        setShowSecretInput(false);
      }
    } else {
      alert('کد وارد شده صحیح نیست!');
    }
  };
  // =====================================================================

  const handleBackFromFeature = () => {
    setActiveTab('features');
  };

  // دریافت وضعیت خانواده از localStorage در ابتدای لود
  useEffect(() => {
    const savedFamily = localStorage.getItem('alive_family_session');
    if (savedFamily) {
      try {
        setFamilySession(JSON.parse(savedFamily));
      } catch (e) {
        console.error('خطا در خواندن نشست خانواده', e);
      }
    }
  }, []);

  // احراز هویت
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setError('');
    });
    return () => unsubscribe();
  }, []);

  // همگام‌سازی اطلاعات دیتا بیس
  useEffect(() => {
    if (!user) return;

    const qLoans = query(collection(db, "loans"), where("userId", "==", user.uid));
    const unsubLoans = onSnapshot(qLoans, (s) => setLoans(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qTx = query(collection(db, "transactions"), where("userId", "==", user.uid));
    const unsubTx = onSnapshot(qTx, (s) => setTransactions(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qBoxes = query(collection(db, "boxes"), where("userId", "==", user.uid));
    const unsubBoxes = onSnapshot(qBoxes, (s) => setBoxes(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    const qMembers = query(collection(db, "members"), where("userId", "==", user.uid));
    const unsubMembers = onSnapshot(qMembers, (s) => setMembers(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    return () => { unsubLoans(); unsubTx(); unsubBoxes(); unsubMembers(); };
  }, [user]);

  // محاسبه موجودی اصلی
  useEffect(() => {
    let computed = 0;
    transactions.forEach(t => {
      if (t.type === 'income') computed += Number(t.amount || 0);
      else computed -= Number(t.amount || 0);
    });
    boxes.forEach(b => {
      computed -= Number(b.current || 0);
    });
    
    setBalance(computed);
  }, [transactions, boxes]);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (err) { setError('خطا در احراز هویت.'); }
  };

  const handleGoogleSignIn = async () => {
    try { await signInWithPopup(auth, googleProvider); } 
    catch (err) { setError('خطا در ورود گوگل.'); }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!txAmount || !txTitle) return;
    await addDoc(collection(db, "transactions"), {
      title: txTitle,
      amount: Number(txAmount),
      type: txType,
      category: txCategory,
      userId: user.uid,
      familyId: familySession ? familySession.inviteCode : null,
      createdAt: serverTimestamp()
    });
    setTxAmount('');
    setTxTitle('');
    setShowTxModal(false);
  };

  const handleLeaveFamily = () => {
    localStorage.removeItem('alive_family_session');
    setFamilySession(null);
  };

  if (!user) {
    return (
      <AuthForm 
        isSignUp={isSignUp} 
        setIsSignUp={setIsSignUp} 
        email={email} 
        setEmail={setEmail} 
        password={password} 
        setPassword={setPassword} 
        handleAuth={handleAuth} 
        handleGoogleSignIn={handleGoogleSignIn} 
        error={error} 
        setError={setError} 
      />
    );
  }

  const boxesTotal = boxes.reduce((acc, c) => acc + (c.current || 0), 0);
  const totalAssets = balance + boxesTotal;

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans" dir="rtl">
      <div className="p-4 pb-0 max-w-md mx-auto">
        <Header userEmail={user.email} setActiveTab={setActiveTab} />
      </div>

      <main className="max-w-md mx-auto">
        {/* ==================== صفحات اصلی ==================== */}
        {activeTab === 'dashboard' && (
          <DashboardView 
            balance={balance}
            totalAssets={totalAssets}
            transactions={transactions}
            onOpenModal={() => handleOpenAddModal('single')} // <-- استفاده از تابع جدید
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'features' && (
          <div className="p-4">
            <Features 
              setActiveTab={setActiveTab} 
              onGoToLoanCalculator={() => setActiveTab('loan_calculator')}
              onGoToTransactions={() => setActiveTab('transactions')}
            />
          </div>
        )}

        {activeTab === 'loans' && (
          <div className="p-4 space-y-6 pb-24">
            <LoanList 
              loans={loans} 
              handleDeleteLoan={async (id) => await deleteDoc(doc(db, "loans", id))} 
              handleToggleInstallment={async (id, val) => await updateDoc(doc(db, "loans", id), { paidInstallments: val })} 
              onOpenAddModal={() => setShowAddLoanModal(true)}
            />

            <AddLoanForm 
              isOpen={showAddLoanModal}
              onClose={() => setShowAddLoanModal(false)}
              title={title} 
              setTitle={setTitle} 
              principalAmount={principalAmount} 
              setPrincipalAmount={setPrincipalAmount}
              monthlyAmount={monthlyAmount} 
              setMonthlyAmount={setMonthlyAmount}
              installments={installments} 
              setInstallments={setInstallments} 
              payDay={payDay} 
              setPayDay={setPayDay} 
              note={note} 
              setNote={setNote} 
              handleAddLoan={async (e) => {
                e.preventDefault();
                if (!title || !monthlyAmount || !installments) return;
                
                const pAmt = Number(principalAmount) || 0;
                const mAmt = Number(monthlyAmount);
                const inst = Number(installments);
                const totalRepay = mAmt * inst; 

                await addDoc(collection(db, "loans"), {
                  title,
                  principalAmount: pAmt,
                  monthlyAmount: mAmt,
                  totalAmount: totalRepay,
                  installments: inst,
                  paidInstallments: 0,
                  payDay: payDay ? Number(payDay) : 1,
                  note: note || '',
                  userId: user.uid,
                  createdAt: serverTimestamp()
                });

                setTitle(''); 
                setPrincipalAmount(''); 
                setMonthlyAmount(''); 
                setInstallments(''); 
                setPayDay(''); 
                setNote('');
                setShowAddLoanModal(false);
              }} 
            />
          </div>
        )}

        {activeTab === 'savings' && (
          <div className="p-4 pb-24">
            <SavingsBoxes 
              boxes={boxes} 
              balance={balance} 
              handleAddBox={async (t, g) => await addDoc(collection(db, "boxes"), { title: t, goal: g, current: 0, userId: user.uid })} 
              handleTransferBox={async (id, type, amt) => {
                const b = boxes.find(x => x.id === id);
                if (!b) return;
                const newC = type === 'deposit' ? (b.current || 0) + amt : Math.max(0, (b.current || 0) - amt);
                await updateDoc(doc(db, "boxes", id), { current: newC });
              }} 
              handleDeleteBox={async (b) => await deleteDoc(doc(db, "boxes", b.id))} 
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-4 pb-24 space-y-4">
            <NotificationManager />

            {!familySession ? (
              <FamilySetup onFamilyConnected={(session) => setFamilySession(session)} />
            ) : (
              <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4 text-white">
                <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="text-blue-400" size={20} />
                    <h3 className="text-sm font-bold">اطلاعات گروه خانواده</h3>
                  </div>
                  <button 
                    onClick={handleLeaveFamily}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20"
                  >
                    <LogOut size={14} />
                    <span>خروج از گروه</span>
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="text-slate-300">نام گروه: <span className="font-bold text-white">{familySession.familyName}</span></p>
                  <p className="text-slate-300">نام شما: <span className="font-bold text-white">{familySession.memberName}</span></p>
                  <p className="text-slate-300">کد دعوت: <span className="font-mono font-bold text-blue-400 tracking-wider">{familySession.inviteCode}</span></p>
                </div>
              </div>
            )}

            <Profile 
              userEmail={user.email} 
              handleLogout={() => signOut(auth)} 
              familyCode={familySession ? familySession.inviteCode : 'بدون گروه'} 
              members={members} 
              handleAddMember={async (n, inc) => await addDoc(collection(db, "members"), { name: n, income: inc, userId: user.uid })} 
              handleDeleteMember={async (id) => await deleteDoc(doc(db, "members", id))} 
              handleJoinFamily={(code) => alert(`کد ${code} ثبت شد.`)} 
            />
          </div>
        )}

        {/* ==================== صفحات داخلی ==================== */}
        {activeTab === 'quit_smoking' && (
          <div className="p-4 pb-24">
            <QuitSmokingView onBack={handleBackFromFeature} />
          </div>
        )}

        {activeTab === 'calorie_tracker' && (
          <div className="p-4 pb-24">
            <CalorieTracker onBack={handleBackFromFeature} />
          </div>
        )}

        {activeTab === 'loan_calculator' && (
          <div className="p-4 pb-24">
            <LoanCalculator onBack={handleBackFromFeature} />
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="p-4 pb-24">
            <Transactions onBack={handleBackFromFeature} />
          </div>
        )}
      </main>

      {/* ==================== مدال ثبت تراکنش جدید ==================== */}
      {showTxModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[#131927] border border-[#1f293d] p-6 rounded-t-[32px] sm:rounded-3xl max-w-md w-full space-y-5 shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-[#1f293d] pb-4">
              <h3 className="font-bold text-slate-100 text-base">
                {initialTxMode === 'multi' ? 'ثبت فاکتور / چند کالا' : 'ثبت تراکنش جدید'}
              </h3>
              <div className="flex items-center gap-2">
                {/* اگر حالت single است، یک دکمه برای رفتن به حالت multi نشان بده */}
                {initialTxMode === 'single' && (
                  <button 
                    type="button"
                    onClick={() => handleOpenAddModal('multi')}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20 transition"
                  >
                    <List size={14} />
                    <span>حالت فاکتور</span>
                  </button>
                )}
                <button 
                  onClick={() => setShowTxModal(false)}
                  className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded-lg bg-[#182032]"
                >
                  انصراف
                </button>
              </div>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">عنوان تراکنش</label>
                <input 
                  type="text" 
                  placeholder="مثلاً: خرید سوپرمارکت، حقوق..." 
                  value={txTitle} 
                  onChange={e => setTxTitle(e.target.value)} 
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 rounded-2xl text-sm text-white transition outline-none" 
                  required 
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">مبلغ (تومان)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    placeholder="۰" 
                    value={txAmount} 
                    onChange={e => {
                      const rawValue = e.target.value.replace(/[^0-9]/g, '');
                      setTxAmount(rawValue);
                    }} 
                    className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 pl-14 rounded-2xl text-lg font-bold text-white text-left font-mono transition outline-none" 
                    dir="ltr" 
                    required 
                  />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium pointer-events-none">
                    تومان
                  </span>
                </div>
                
                {txAmount && (
                  <div className="mt-2 p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-1">
                    <p className="text-xs text-blue-300 font-bold text-right dir-ltr">
                      {Number(txAmount).toLocaleString('fa-IR')} تومان
                    </p>
                    <p className="text-[11px] text-blue-400 font-medium text-right">
                      {numberToPersianWords(Number(txAmount))} تومان
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">نوع تراکنش</label>
                  <select 
                    value={txType} 
                    onChange={e => setTxType(e.target.value)} 
                    className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white transition outline-none cursor-pointer"
                  >
                    <option value="expense">هزینه (برداشت)</option>
                    <option value="income">درآمد (واریز)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">دسته‌بندی</label>
                  <select 
                    value={txCategory} 
                    onChange={e => setTxCategory(e.target.value)} 
                    className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white transition outline-none cursor-pointer"
                  >
                    <option value="خوراک">خوراک</option>
                    <option value="قبوض">قبوض</option>
                    <option value="حقوق">حقوق</option>
                    <option value="اقساط">اقساط</option>
                    <option value="سایر">سایر</option>
                  </select>
                </div>
              </div>

              {/* اگر حالت فاکتور (Multi) باشد، یک نکته نمایش داده می‌شود */}
              {initialTxMode === 'multi' && (
                <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-300 text-right">
                  💡 در حالت فاکتور، شما می‌توانید چندین کالا را با هم ثبت کنید. 
                  (برای فعال‌سازی کامل این قابلیت، باید کامپوننت <code>TransactionsModal</code> را بسازید).
                </div>
              )}

              <div className="pt-3">
                <button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white text-sm py-4 rounded-2xl font-bold transition shadow-lg shadow-blue-600/20"
                >
                  ثبت تراکنش
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <InstallPWA />

      {/* ==================== بخش مخفی: ورود کد ایستر اگ ==================== */}
      <div className="pb-24 px-4">
        <div className="flex flex-col items-center justify-center">
          
          {!showSecretInput && (
            <button 
              onClick={() => setShowSecretInput(true)}
              className="text-[10px] text-slate-700 hover:text-slate-400 transition flex items-center gap-1 bg-[#111726] border border-[#1d283d] px-3 py-1.5 rounded-full mt-2"
            >
              <Key size={12} />
              <span>دسترسی مخفی</span>
            </button>
          )}

          {showSecretInput && (
            <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl flex items-center gap-2 mt-2 w-full max-w-[280px] shadow-lg animate-in fade-in zoom-in-95 duration-200">
              <input 
                type="text" 
                placeholder="کد مخفی را وارد کنید..." 
                value={secretInputCode}
                onChange={e => setSecretInputCode(e.target.value)}
                className="flex-1 bg-[#182032] border border-[#232f48] focus:border-blue-500 px-3 py-2 rounded-xl text-xs text-white outline-none"
                onKeyDown={e => e.key === 'Enter' && handleSecretCodeSubmit(secretInputCode)}
              />
              <button 
                onClick={() => handleSecretCodeSubmit(secretInputCode)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition active:scale-95"
              >
                رفت
              </button>
              <button 
                onClick={() => { setShowSecretInput(false); setSecretInputCode(''); }}
                className="text-slate-500 hover:text-white p-1.5 rounded-lg bg-[#182032] transition"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ==================== دراور نمایش کد کامل (full) ==================== */}
      {showFullCodeDrawer && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end justify-center">
          <div className="absolute inset-0" onClick={() => setShowFullCodeDrawer(false)} />
          <div className="bg-[#131927] border-t border-[#232f48] w-full max-w-md rounded-t-3xl p-5 space-y-4 shadow-2xl relative z-10 animate-in slide-in-from-bottom duration-300 max-h-[80vh] flex flex-col">
            
            <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto -mt-1 mb-1" />
            
            <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
              <div className="flex items-center gap-2">
                <Key className="text-blue-400" size={18} />
                <h3 className="text-sm font-bold text-white">لیست کدهای مخفی</h3>
              </div>
              <button 
                onClick={() => setShowFullCodeDrawer(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-[#182032]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-[#182032] border border-[#232f48] p-3 rounded-xl flex justify-between items-center">
                <span>کد فعال‌سازی کالری‌شمار</span>
                <span className="font-mono font-bold text-blue-400">fat burning</span>
              </div>
              <div className="bg-[#182032] border border-[#232f48] p-3 rounded-xl flex justify-between items-center">
                <span>نمایش لیست کامل کدها (همین صفحه)</span>
                <span className="font-mono font-bold text-blue-400">full</span>
              </div>
              
              {activeSecretFeatures.includes('calorie_tracker') && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 size={14} />
                  <span>ویژگی کالری‌شمار در حال حاضر فعال است! 🔥</span>
                </div>
              )}
            </div>

            <button 
              onClick={() => setShowFullCodeDrawer(false)}
              className="w-full bg-[#182032] hover:bg-[#232f48] text-slate-200 font-bold py-3 rounded-xl text-xs transition mt-2"
            >
              بستن
            </button>

          </div>
        </div>
      )}

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

function DashboardView({ balance, totalAssets, transactions, onOpenModal, setActiveTab }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative min-h-[calc(100vh-100px)] overflow-hidden">
      <div className={`pt-4 pb-4 px-5 text-center space-y-3 transition-all duration-300 ${isExpanded ? 'opacity-20 blur-[1px]' : 'opacity-100'}`}>
        <p className="text-[13px] text-[#3b82f6] font-medium tracking-wide">
          موجودی قابل خرج اصلی
        </p>

        <div className="flex items-center justify-center gap-2" dir="ltr">
          <span className={`text-4xl font-extrabold tracking-tight ${balance < 0 ? 'text-rose-400' : 'text-white'}`}>
            {balance < 0 ? `${Math.abs(balance).toLocaleString('fa-IR')}-` : balance.toLocaleString('fa-IR')}
          </span>
          <span className="text-sm text-slate-400 font-normal">تومان</span>
        </div>

        <div>
          <p className="text-[12px] text-slate-400">
            کل دارایی (موجودی + صندوق‌ها):{' '}
            <span className={`font-medium dir-ltr inline-block mr-1 ${totalAssets < 0 ? 'text-rose-400' : 'text-[#10b981]'}`}>
              {totalAssets < 0 ? `${Math.abs(totalAssets).toLocaleString('fa-IR')}-` : totalAssets.toLocaleString('fa-IR')} تومان
            </span>
          </p>
        </div>

        <div className="pt-2">
          <div className="flex items-center gap-2">
            <button 
              onClick={onOpenModal}
              className="flex-1 bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] text-[#60a5fa] py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition active:scale-[0.98]"
            >
              <Plus size={20} className="text-[#3b82f6]" />
              <span>دخل و خرج</span>
            </button>
            
            <button 
              onClick={onOpenModal}
              className="bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] p-3.5 rounded-2xl text-[#60a5fa] transition active:scale-[0.98]"
            >
              <ChevronDown size={20} />
            </button>
          </div>
        </div>
      </div>
      
      <div 
        className={`fixed left-0 right-0 max-w-md mx-auto bg-[#131927] border-t border-[#1f293d] rounded-t-[32px] p-5 pt-2 shadow-2xl transition-all duration-300 ease-in-out z-30 flex flex-col ${
          isExpanded ? 'top-[75px] bottom-[64px]' : 'bottom-[64px] h-[52vh]'
        }`}
      >
        <div 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-2.5 cursor-pointer flex justify-center items-center group"
        >
          <div className="w-12 h-1.5 bg-[#27354e] group-hover:bg-blue-500 rounded-full transition" />
        </div>

        <div className="flex items-center justify-between pr-1 mb-3">
          <h3 className="text-sm font-bold text-slate-200">
            تراکنش‌های اخیر
          </h3>
          {isExpanded && (
            <button 
              onClick={() => setIsExpanded(false)}
              className="text-xs text-blue-400 font-medium px-2 py-1 rounded-lg bg-blue-500/10"
            >
              بستن
            </button>
          )}
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 pb-4">
          {transactions && transactions.length > 0 ? (
            transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const amountValue = Math.abs(Number(tx.amount) || 0);

              return (
                <div key={tx.id} className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${(
                      isIncome 
                        ? 'bg-[#122c27] border border-[#18473c] text-[#34d399]' 
                        : 'bg-[#2b1724] border border-[#4a1d2e] text-[#f87171]'
                    )}`}>
                      {isIncome ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-200 block text-right">
                        {tx.title}
                      </span>
                      {tx.category && (
                        <span className="text-[10px] text-slate-400 block text-right">
                          {tx.category}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className={`px-3 py-1.5 rounded-xl border ${(
                    isIncome
                      ? 'bg-[#0e352b] border-[#145242] text-[#34d399]'
                      : 'bg-[#3b1825] border-[#5c2032] text-[#f87171]'
                  )}`}>
                    <span className="text-xs font-bold" dir="ltr">
                      {isIncome ? '+' : '-'}{amountValue.toLocaleString('fa-IR')} تومان
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 border border-dashed border-[#1f293d] rounded-2xl my-auto">
              <p className="text-xs text-slate-400">هنوز هیچ تراکنشی ثبت نشده است</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}