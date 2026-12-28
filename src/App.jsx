import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Features from './components/Features';
import QuitSmokingView from './components/QuitSmokingView';
import LoanCalculator from './components/LoanCalculator';
import Transactions from './components/Transactions';
import FamilySetup from './components/FamilySetup';
import NotificationManager from './components/NotificationManager';
import CalorieTracker from './components/CalorieTracker';

import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from './firebase';

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

import AuthForm from './components/AuthForm';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Profile from './components/Profile';
import SavingsBoxes from './components/SavingsBoxes';
import AddLoanForm from './components/AddLoanForm';
import LoanList from './components/LoanList';
import { numberToPersianWords } from './utils/numberToWords';
import {
  formatJalaliDate,
  getInstallmentDueDate,
  getTodayJalali,
} from './utils/jalali';
import InstallPWA from './components/InstallPWA';
import {
  ExpressiveButton,
  ExpressiveSegmentedTabs,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './components/m3/ExpressiveUI';
import {
  Plus,
  ChevronDown,
  ArrowDownRight,
  ArrowUpRight,
  Users,
  LogOut,
  Key,
  X,
  CheckCircle2,
  List,
  Wallet,
  PiggyBank,
  Receipt,
  Tag,
  Sparkles,
  Maximize2,
  Minimize2,
} from 'lucide-react';

const TX_CATEGORIES = ['خوراک', 'قبوض', 'حقوق', 'اقساط', 'سایر'];

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [error, setError] = useState('');

  // تم Material 3 Expressive (تیره / روشن)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return localStorage.getItem('m3e_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('m3e_theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B111A' : '#F3F7FD');
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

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

  // Stateهای اصلی مودال تراکنش
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('خوراک');
  const [txTitle, setTxTitle] = useState('');
  const [initialTxMode, setInitialTxMode] = useState('single');

  const handleOpenAddModal = (mode = 'single') => {
    setInitialTxMode(mode);
    setShowTxModal(true);
  };

  // متغیرهای فرم وام
  const [title, setTitle] = useState('');
  const [principalAmount, setPrincipalAmount] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [installments, setInstallments] = useState('');
  const [payDay, setPayDay] = useState('');
  const [firstPayDate, setFirstPayDate] = useState(() => getTodayJalali());
  const [note, setNote] = useState('');
  const [showAddLoanModal, setShowAddLoanModal] = useState(false);

  // کدهای مخفی (Secret Features)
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

  const handleBackFromFeature = () => {
    setActiveTab('features');
  };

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

  const getAuthErrorMessage = (err) => {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'ایمیل یا رمز عبور اشتباه است.';
      case 'auth/invalid-email':
        return 'فرمت ایمیل وارد شده معتبر نیست.';
      case 'auth/email-already-in-use':
        return 'این ایمیل قبلاً ثبت‌نام شده است. از تب «ورود به حساب» وارد شوید.';
      case 'auth/weak-password':
        return 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
      case 'auth/too-many-requests':
        return 'تعداد تلاش‌ها زیاد بوده است. لطفاً چند دقیقه دیگر دوباره امتحان کنید.';
      case 'auth/network-request-failed':
        return 'خطا در اتصال به سرور احراز هویت گوگل/فایربیس. در صورت نیاز از VPN استفاده کنید.';
      case 'auth/unauthorized-domain':
        return `این دامنه (${window.location.hostname}) در بخش Authorized Domains فایربیس مجاز نشده است.`;
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return 'پنجره ورود گوگل بسته شد.';
      case 'auth/popup-blocked':
        return 'مرورگر پنجره بازشو (Popup) را مسدود کرده است.';
      case 'auth/operation-not-allowed':
        return 'این روش ورود در تنظیمات Firebase Authentication فعال نشده است.';
      default:
        return `خطا در احراز هویت${code ? ` (${code})` : ''}.`;
    }
  };

  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      if (err) {
        console.error('Google redirect error:', err);
        setError(getAuthErrorMessage(err));
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setError('');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const qLoans = query(collection(db, 'loans'), where('userId', '==', user.uid));
    const unsubLoans = onSnapshot(qLoans, (s) =>
      setLoans(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const qTx = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    const unsubTx = onSnapshot(qTx, (s) =>
      setTransactions(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const qBoxes = query(collection(db, 'boxes'), where('userId', '==', user.uid));
    const unsubBoxes = onSnapshot(qBoxes, (s) =>
      setBoxes(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const qMembers = query(collection(db, 'members'), where('userId', '==', user.uid));
    const unsubMembers = onSnapshot(qMembers, (s) =>
      setMembers(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    return () => {
      unsubLoans();
      unsubTx();
      unsubBoxes();
      unsubMembers();
    };
  }, [user]);

  useEffect(() => {
    let computed = 0;
    transactions.forEach((t) => {
      if (t.type === 'income') computed += Number(t.amount || 0);
      else computed -= Number(t.amount || 0);
    });
    boxes.forEach((b) => {
      computed -= Number(b.current || 0);
    });

    setBalance(computed);
  }, [transactions, boxes]);

  const handleAuth = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, cleanEmail, password);
      else await signInWithEmailAndPassword(auth, cleanEmail, password);
    } catch (err) {
      console.error('Auth error:', err?.code, err?.message);
      setError(getAuthErrorMessage(err));
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google sign-in error:', err?.code, err?.message);
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setError(getAuthErrorMessage(redirectErr));
          return;
        }
      }
      setError(getAuthErrorMessage(err));
    }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!txAmount || !txTitle) return;
    await addDoc(collection(db, 'transactions'), {
      title: txTitle,
      amount: Number(txAmount),
      type: txType,
      category: txCategory,
      userId: user.uid,
      familyId: familySession ? familySession.inviteCode : null,
      createdAt: serverTimestamp(),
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
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  const boxesTotal = boxes.reduce((acc, c) => acc + (c.current || 0), 0);
  const totalAssets = balance + boxesTotal;

  return (
    <div className="min-h-screen bg-m3-bg text-m3-on-surface font-sans" dir="rtl">
      <div className="px-4 pt-3 max-w-md mx-auto">
        <Header
          userEmail={user.email}
          setActiveTab={setActiveTab}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </div>

      <main className="max-w-md mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={M3_SPRINGS.effects}
          >
            {activeTab === 'dashboard' && (
              <DashboardView
                balance={balance}
                totalAssets={totalAssets}
                boxesTotal={boxesTotal}
                transactions={transactions}
                onOpenModal={handleOpenAddModal}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === 'features' && (
              <div className="px-4 pb-6">
                <Features
                  setActiveTab={setActiveTab}
                  onGoToLoanCalculator={() => setActiveTab('loan_calculator')}
                  onGoToTransactions={() => setActiveTab('transactions')}
                />
              </div>
            )}

            {activeTab === 'loans' && (
              <div className="px-4 space-y-6 pb-28">
                <LoanList
                  loans={loans}
                  handleDeleteLoan={async (id) => await deleteDoc(doc(db, 'loans', id))}
                  handleToggleInstallment={async (id, val) => {
                    const targetLoan = loans.find((l) => l.id === id);
                    if (!targetLoan) {
                      await updateDoc(doc(db, 'loans', id), { paidInstallments: val });
                      return;
                    }
                    const prevPaid = Number(targetLoan.paidInstallments || 0);
                    let nextHistory = Array.isArray(targetLoan.paymentHistory)
                      ? [...targetLoan.paymentHistory]
                      : [];

                    if (val > prevPaid) {
                      const todayJ = getTodayJalali();
                      const paidJalali = formatJalaliDate(todayJ);
                      const nowIso = new Date().toISOString();
                      for (let num = prevPaid + 1; num <= val; num++) {
                        const dueJ = getInstallmentDueDate(targetLoan, num - 1);
                        nextHistory.push({
                          installmentNumber: num,
                          paidAt: nowIso,
                          paidJalali,
                          dueJalali: formatJalaliDate(dueJ),
                          amount: Number(targetLoan.monthlyAmount || 0),
                        });
                      }
                    } else if (val < prevPaid) {
                      nextHistory = nextHistory.filter(
                        (entry) => Number(entry.installmentNumber) <= val
                      );
                    }

                    await updateDoc(doc(db, 'loans', id), {
                      paidInstallments: val,
                      paymentHistory: nextHistory,
                    });
                  }}
                  handleUpdateLoanSchedule={async (id, newFirstPayDate, newPayDay) => {
                    await updateDoc(doc(db, 'loans', id), {
                      firstPaymentJalali: newFirstPayDate,
                      payDay: Number(newPayDay || newFirstPayDate?.day || 1),
                    });
                  }}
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
                  firstPayDate={firstPayDate}
                  setFirstPayDate={setFirstPayDate}
                  note={note}
                  setNote={setNote}
                  handleAddLoan={async (e) => {
                    e.preventDefault();
                    if (!title || !monthlyAmount || !installments) return;

                    const pAmt = Number(principalAmount) || 0;
                    const mAmt = Number(monthlyAmount);
                    const inst = Number(installments);
                    const totalRepay = mAmt * inst;
                    const resolvedPayDay = payDay
                      ? Number(payDay)
                      : Number(firstPayDate?.day || 1);

                    await addDoc(collection(db, 'loans'), {
                      title,
                      principalAmount: pAmt,
                      monthlyAmount: mAmt,
                      totalAmount: totalRepay,
                      installments: inst,
                      paidInstallments: 0,
                      payDay: resolvedPayDay,
                      firstPaymentJalali: firstPayDate || getTodayJalali(),
                      paymentHistory: [],
                      note: note || '',
                      userId: user.uid,
                      createdAt: serverTimestamp(),
                    });

                    setTitle('');
                    setPrincipalAmount('');
                    setMonthlyAmount('');
                    setInstallments('');
                    setPayDay('');
                    setFirstPayDate(getTodayJalali());
                    setNote('');
                    setShowAddLoanModal(false);
                  }}
                />
              </div>
            )}

            {activeTab === 'savings' && (
              <div className="px-4 pb-28">
                <SavingsBoxes
                  boxes={boxes}
                  balance={balance}
                  handleAddBox={async (t, g) =>
                    await addDoc(collection(db, 'boxes'), {
                      title: t,
                      goal: g,
                      current: 0,
                      userId: user.uid,
                    })
                  }
                  handleTransferBox={async (id, type, amt) => {
                    const b = boxes.find((x) => x.id === id);
                    if (!b) return;
                    const newC =
                      type === 'deposit'
                        ? (b.current || 0) + amt
                        : Math.max(0, (b.current || 0) - amt);
                    await updateDoc(doc(db, 'boxes', id), { current: newC });
                  }}
                  handleDeleteBox={async (b) => await deleteDoc(doc(db, 'boxes', b.id))}
                />
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="px-4 pb-28 space-y-4">
                <NotificationManager />

                {!familySession ? (
                  <FamilySetup onFamilyConnected={(session) => setFamilySession(session)} />
                ) : (
                  <div className="bg-m3-surface-container p-5 rounded-[28px] space-y-4 border border-m3-outline-variant/30">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-m3-outline-variant/40">
                      <div className="flex items-center gap-2.5">
                        <ExpressiveShapeBadge shape="clover" tone="primary" size={38}>
                          <Users size={18} />
                        </ExpressiveShapeBadge>
                        <div>
                          <h3 className="text-sm font-extrabold text-m3-on-surface">
                            گروه خانواده متصل
                          </h3>
                          <p className="text-[11px] text-m3-on-surface-variant">
                            همگام‌سازی فعال
                          </p>
                        </div>
                      </div>
                      <ExpressiveButton
                        variant="error"
                        size="xs"
                        onClick={handleLeaveFamily}
                      >
                        <LogOut size={13} />
                        <span>خروج</span>
                      </ExpressiveButton>
                    </div>

                    <div className="m3-list-group text-xs">
                      <div className="m3-list-item bg-m3-surface-high px-4 py-3 flex justify-between items-center">
                        <span className="text-m3-on-surface-variant">نام گروه</span>
                        <span className="font-bold text-m3-on-surface">
                          {familySession.familyName}
                        </span>
                      </div>
                      <div className="m3-list-item bg-m3-surface-high px-4 py-3 flex justify-between items-center">
                        <span className="text-m3-on-surface-variant">نام شما</span>
                        <span className="font-bold text-m3-on-surface">
                          {familySession.memberName}
                        </span>
                      </div>
                      <div className="m3-list-item bg-m3-surface-high px-4 py-3 flex justify-between items-center">
                        <span className="text-m3-on-surface-variant">کد دعوت</span>
                        <span
                          className="font-mono font-extrabold text-m3-primary tracking-widest"
                          dir="ltr"
                        >
                          {familySession.inviteCode}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <Profile
                  userEmail={user.email}
                  handleLogout={() => signOut(auth)}
                  familyCode={familySession ? familySession.inviteCode : 'بدون گروه'}
                  members={members}
                  handleAddMember={async (n, inc) =>
                    await addDoc(collection(db, 'members'), {
                      name: n,
                      income: inc,
                      userId: user.uid,
                    })
                  }
                  handleDeleteMember={async (id) =>
                    await deleteDoc(doc(db, 'members', id))
                  }
                  handleJoinFamily={(code) => alert(`کد ${code} ثبت شد.`)}
                />
              </div>
            )}

            {activeTab === 'quit_smoking' && (
              <div className="px-4 pb-28">
                <QuitSmokingView onBack={handleBackFromFeature} />
              </div>
            )}

            {activeTab === 'calorie_tracker' && (
              <div className="px-4 pb-28">
                <CalorieTracker onBack={handleBackFromFeature} />
              </div>
            )}

            {activeTab === 'loan_calculator' && (
              <div className="px-4 pb-28">
                <LoanCalculator onBack={handleBackFromFeature} />
              </div>
            )}

            {activeTab === 'transactions' && (
              <div className="px-4 pb-28">
                <Transactions onBack={handleBackFromFeature} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* مدال ثبت تراکنش جدید — Material 3 Expressive Sheet */}
      <ExpressiveSheet
        isOpen={showTxModal}
        onClose={() => setShowTxModal(false)}
        title={initialTxMode === 'multi' ? 'ثبت فاکتور / چند کالا' : 'ثبت تراکنش جدید'}
        subtitle="ثبت سریع در دفتر کل مالی"
        headerActions={
          initialTxMode === 'single' ? (
            <ExpressiveButton
              variant="tertiary"
              size="xs"
              onClick={() => handleOpenAddModal('multi')}
            >
              <List size={13} />
              <span>حالت فاکتور</span>
            </ExpressiveButton>
          ) : null
        }
      >
        <form onSubmit={handleAddTransaction} className="space-y-4">
          <ExpressiveSegmentedTabs
            layoutId="tx-type-tabs"
            value={txType}
            onChange={setTxType}
            options={[
              { value: 'expense', label: 'هزینه (برداشت)', tone: 'error' },
              { value: 'income', label: 'درآمد (واریز)', tone: 'secondary' },
            ]}
          />

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              عنوان تراکنش
            </label>
            <input
              type="text"
              placeholder="مثلاً: خرید سوپرمارکت، حقوق..."
              value={txTitle}
              onChange={(e) => setTxTitle(e.target.value)}
              className="m3-field w-full p-3.5 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              مبلغ (تومان)
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                placeholder="۰"
                value={txAmount}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/[^0-9]/g, '');
                  setTxAmount(rawValue);
                }}
                className="m3-field w-full p-3.5 pl-16 text-xl font-black text-left m3-num"
                dir="ltr"
                required
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-m3-on-surface-variant pointer-events-none">
                تومان
              </span>
            </div>

            {txAmount && (
              <div className="mt-2.5 px-4 py-2.5 bg-m3-primary-container/60 text-m3-on-primary-container rounded-[18px] space-y-0.5">
                <p className="text-xs font-extrabold m3-num text-right">
                  {Number(txAmount).toLocaleString('fa-IR')} تومان
                </p>
                <p className="text-[11px] opacity-85 font-medium text-right">
                  {numberToPersianWords(Number(txAmount))} تومان
                </p>
              </div>
            )}
          </div>

          {/* چیپ‌های انتخاب دسته‌بندی M3 Expressive */}
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-2 pr-1">
              دسته‌بندی
            </label>
            <div className="flex flex-wrap gap-2">
              {TX_CATEGORIES.map((cat) => {
                const selected = txCategory === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={M3_SPRINGS.fastSpatial}
                    onClick={() => setTxCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      selected
                        ? 'bg-m3-primary-container text-m3-on-primary-container shadow-xs'
                        : 'bg-m3-surface-high text-m3-on-surface-variant hover:bg-m3-surface-highest'
                    }`}
                  >
                    {cat}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {initialTxMode === 'multi' && (
            <div className="p-3.5 rounded-[20px] bg-m3-tertiary-container/70 text-m3-on-tertiary-container text-xs leading-relaxed text-right flex items-center justify-between gap-3">
              <span>برای ثبت فاکتور کامل با چند کالا، از بخش مدیریت تراکنش‌ها استفاده کنید.</span>
              <ExpressiveButton
                variant="tertiaryFilled"
                size="xs"
                onClick={() => {
                  setShowTxModal(false);
                  setActiveTab('transactions');
                }}
              >
                باز کردن
              </ExpressiveButton>
            </div>
          )}

          <div className="pt-2">
            <ExpressiveButton
              type="submit"
              variant={txType === 'income' ? 'secondaryFilled' : 'filled'}
              size="lg"
              className="w-full"
            >
              ثبت تراکنش
            </ExpressiveButton>
          </div>
        </form>
      </ExpressiveSheet>

      <InstallPWA />

      {/* بخش دسترسی مخفی (در زیر محتوای صفحات غیر داشبورد) */}
      {activeTab !== 'dashboard' && (
        <div className="pb-28 px-4 max-w-md mx-auto">
          <div className="flex flex-col items-center justify-center">
            {!showSecretInput ? (
              <button
                type="button"
                onClick={() => setShowSecretInput(true)}
                className="text-[11px] text-m3-on-surface-variant hover:text-m3-primary transition flex items-center gap-1.5 bg-m3-surface-container px-4 py-2 rounded-full cursor-pointer"
              >
                <Key size={13} />
                <span>دسترسی مخفی</span>
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={M3_SPRINGS.fastSpatial}
                className="bg-m3-surface-container p-2.5 rounded-full flex items-center gap-2 w-full max-w-[300px] shadow-[var(--md-sys-shadow-sm)]"
              >
                <input
                  type="text"
                  placeholder="کد مخفی را وارد کنید..."
                  value={secretInputCode}
                  onChange={(e) => setSecretInputCode(e.target.value)}
                  className="flex-1 bg-m3-surface-highest px-3.5 py-2 rounded-full text-xs text-m3-on-surface outline-none"
                  onKeyDown={(e) =>
                    e.key === 'Enter' && handleSecretCodeSubmit(secretInputCode)
                  }
                />
                <ExpressiveButton
                  variant="filled"
                  size="xs"
                  onClick={() => handleSecretCodeSubmit(secretInputCode)}
                >
                  تایید
                </ExpressiveButton>
                <button
                  type="button"
                  onClick={() => {
                    setShowSecretInput(false);
                    setSecretInputCode('');
                  }}
                  className="w-8 h-8 rounded-full bg-m3-surface-high text-m3-on-surface-variant hover:text-m3-on-surface flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* دراور نمایش کد کامل (full) */}
      <ExpressiveSheet
        isOpen={showFullCodeDrawer}
        onClose={() => setShowFullCodeDrawer(false)}
        title="لیست کدهای مخفی"
        subtitle="قابلیت‌های ویژه برنامه"
        centerOnDesktop={false}
      >
        <div className="space-y-4">
          <div className="m3-list-group text-xs">
            <div className="m3-list-item bg-m3-surface-container p-4 flex justify-between items-center">
              <span className="font-bold text-m3-on-surface">فعال‌سازی کالری‌شمار</span>
              <span className="font-mono font-extrabold bg-m3-primary-container text-m3-on-primary-container px-3 py-1 rounded-full">
                fat burning
              </span>
            </div>
            <div className="m3-list-item bg-m3-surface-container p-4 flex justify-between items-center">
              <span className="font-bold text-m3-on-surface">نمایش لیست کامل کدها</span>
              <span className="font-mono font-extrabold bg-m3-primary-container text-m3-on-primary-container px-3 py-1 rounded-full">
                full
              </span>
            </div>
          </div>

          {activeSecretFeatures.includes('calorie_tracker') && (
            <div className="bg-m3-secondary-container text-m3-on-secondary-container p-3.5 rounded-[20px] text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>ویژگی کالری‌شمار در حال حاضر فعال است!</span>
            </div>
          )}

          <ExpressiveButton
            variant="tonal"
            size="md"
            onClick={() => setShowFullCodeDrawer(false)}
            className="w-full"
          >
            بستن
          </ExpressiveButton>
        </div>
      </ExpressiveSheet>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

function DashboardView({
  balance,
  totalAssets,
  boxesTotal,
  transactions,
  onOpenModal,
  setActiveTab,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [splitMenuOpen, setSplitMenuOpen] = useState(false);
  const splitRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (splitRef.current && !splitRef.current.contains(e.target)) {
        setSplitMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div className="px-4 pb-28 space-y-5">
      {/* کارت قهرمان موجودی اصلی — Material 3 Expressive */}
      <AnimatePresence initial={false}>
        {!isExpanded && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={M3_SPRINGS.defaultSpatial}
            className="overflow-visible"
          >
            <div className="m3-hero-surface rounded-[34px] p-6 text-center space-y-4 shadow-[var(--md-sys-shadow-sm)] border border-m3-outline-variant/30 relative">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-m3-primary-container text-m3-on-primary-container text-[11px] font-extrabold">
                <Wallet size={13} />
                <span>موجودی قابل خرج اصلی</span>
              </div>

              <div className="flex items-baseline justify-center gap-2 pt-1" dir="ltr">
                <span
                  className={`text-[42px] m3-display m3-num ${
                    balance < 0 ? 'text-m3-error' : 'text-m3-on-surface'
                  }`}
                >
                  {balance < 0
                    ? `${Math.abs(balance).toLocaleString('fa-IR')}-`
                    : balance.toLocaleString('fa-IR')}
                </span>
                <span className="text-xs font-bold text-m3-on-surface-variant">تومان</span>
              </div>

              {/* خلاصه کل دارایی + میانبر صندوق‌ها */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('savings')}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-m3-surface-low/85 hover:bg-m3-surface-high text-[11px] text-m3-on-surface-variant transition cursor-pointer"
                >
                  <PiggyBank size={13} className="text-m3-secondary" />
                  <span>کل دارایی:</span>
                  <span
                    className={`font-extrabold m3-num ${
                      totalAssets < 0 ? 'text-m3-error' : 'text-m3-secondary'
                    }`}
                    dir="ltr"
                  >
                    {totalAssets < 0
                      ? `${Math.abs(totalAssets).toLocaleString('fa-IR')}-`
                      : totalAssets.toLocaleString('fa-IR')}{' '}
                    تومان
                  </span>
                </button>

                {boxesTotal > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-m3-secondary-container/70 text-m3-on-secondary-container text-[10px] font-extrabold m3-num">
                    صندوق‌ها: {boxesTotal.toLocaleString('fa-IR')}
                  </span>
                )}
              </div>

              {/* دکمه دوتکه رسمی Material 3 Expressive Split Button */}
              <div className="pt-2 relative" ref={splitRef}>
                <div className="flex items-center gap-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={M3_SPRINGS.fastSpatial}
                    onClick={() => onOpenModal('single')}
                    className="flex-1 h-13 bg-m3-primary text-m3-on-primary rounded-r-full rounded-l-[8px] px-5 flex items-center justify-center gap-2 font-extrabold text-sm shadow-[var(--md-sys-shadow-sm)] cursor-pointer hover:brightness-105 transition"
                  >
                    <Plus size={19} strokeWidth={2.5} />
                    <span>دخل و خرج</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={M3_SPRINGS.fastSpatial}
                    onClick={() => setSplitMenuOpen((prev) => !prev)}
                    aria-label="گزینه‌های ثبت تراکنش"
                    className={`h-13 w-13 bg-m3-primary text-m3-on-primary flex items-center justify-center shadow-[var(--md-sys-shadow-sm)] cursor-pointer hover:brightness-105 transition-all ${
                      splitMenuOpen ? 'rounded-full' : 'rounded-l-full rounded-r-[8px]'
                    }`}
                  >
                    <motion.span
                      animate={{ rotate: splitMenuOpen ? 180 : 0 }}
                      transition={M3_SPRINGS.fastSpatial}
                    >
                      <ChevronDown size={19} />
                    </motion.span>
                  </motion.button>
                </div>

                <AnimatePresence>
                  {splitMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.95 }}
                      transition={M3_SPRINGS.fastSpatial}
                      className="absolute left-0 top-full mt-2 w-60 bg-m3-surface-high border border-m3-outline-variant/45 rounded-[24px] shadow-[var(--md-sys-shadow-lg)] p-1.5 z-40"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSplitMenuOpen(false);
                          onOpenModal('single');
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[18px] hover:bg-m3-surface-highest text-xs font-bold text-m3-on-surface transition text-right cursor-pointer"
                      >
                        <ExpressiveShapeBadge shape="clover" tone="primary" size={32}>
                          <Tag size={14} />
                        </ExpressiveShapeBadge>
                        <span>ثبت تراکنش سریع</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSplitMenuOpen(false);
                          onOpenModal('multi');
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[18px] hover:bg-m3-surface-highest text-xs font-bold text-m3-on-surface transition text-right cursor-pointer"
                      >
                        <ExpressiveShapeBadge shape="scallop" tone="tertiary" size={32}>
                          <Receipt size={14} />
                        </ExpressiveShapeBadge>
                        <span>ثبت فاکتور چندکالا</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* شیت تراکنش‌های اخیر با لیست گروهی M3 Expressive */}
      <motion.section
        layout
        transition={M3_SPRINGS.defaultSpatial}
        className="bg-m3-surface-low rounded-[32px] p-5 pt-3 space-y-4 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]"
      >
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? 'کوچک‌نمایی لیست تراکنش‌ها' : 'بزرگ‌نمایی لیست تراکنش‌ها'}
          className="w-full py-1.5 flex justify-center items-center group cursor-pointer"
        >
          <div className="w-11 h-1.5 bg-m3-outline-variant group-hover:bg-m3-primary rounded-full transition-colors" />
        </button>

        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-sm font-extrabold text-m3-on-surface">
              تراکنش‌های اخیر
            </h3>
            <p className="text-[11px] text-m3-on-surface-variant m3-num">
              {transactions.length.toLocaleString('fa-IR')} تراکنش ثبت‌شده
            </p>
          </div>

          <ExpressiveButton
            variant="tonal"
            size="xs"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span>{isExpanded ? 'نمای عادی' : 'تمام‌صفحه'}</span>
          </ExpressiveButton>
        </div>

        <div
          className={`overflow-y-auto custom-scrollbar pr-0.5 ${
            isExpanded ? 'max-h-[68vh]' : 'max-h-[42vh]'
          }`}
        >
          {transactions && transactions.length > 0 ? (
            <div className="m3-list-group">
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                const amountValue = Math.abs(Number(tx.amount) || 0);

                return (
                  <div
                    key={tx.id}
                    className="m3-list-item m3-list-item-interactive bg-m3-surface-container px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ExpressiveShapeBadge
                        shape={isIncome ? 'clover' : 'squircle'}
                        tone={isIncome ? 'secondary' : 'error'}
                        size={42}
                      >
                        {isIncome ? (
                          <ArrowUpRight size={18} />
                        ) : (
                          <ArrowDownRight size={18} />
                        )}
                      </ExpressiveShapeBadge>
                      <div className="min-w-0">
                        <span className="text-[13px] font-bold text-m3-on-surface block text-right truncate">
                          {tx.title}
                        </span>
                        {tx.category && (
                          <span className="text-[11px] text-m3-on-surface-variant block text-right mt-0.5">
                            {tx.category}
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className={`px-3 py-1.5 rounded-full shrink-0 ${
                        isIncome
                          ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                          : 'bg-m3-error-container text-m3-on-error-container'
                      }`}
                    >
                      <span className="text-xs font-extrabold m3-num" dir="ltr">
                        {isIncome ? '+' : '-'}
                        {amountValue.toLocaleString('fa-IR')} تومان
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 px-6 bg-m3-surface-container rounded-[28px] space-y-3">
              <ExpressiveShapeBadge
                shape="burst"
                tone="primary"
                size={56}
                className="mx-auto"
              >
                <Sparkles size={24} />
              </ExpressiveShapeBadge>
              <div>
                <p className="text-xs font-bold text-m3-on-surface">
                  هنوز هیچ تراکنشی ثبت نشده است
                </p>
                <p className="text-[11px] text-m3-on-surface-variant mt-1">
                  با دکمه «دخل و خرج» اولین تراکنش خود را ثبت کنید.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}