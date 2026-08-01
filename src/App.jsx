import React, { useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from './firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  LogOut, 
  User, 
  PlusCircle, 
  CreditCard, 
  ShieldCheck, 
  Calculator, 
  Trash2, 
  TrendingUp, 
  CheckCircle2 
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // استیت‌های سیستم مدیریت وام
  const [loans, setLoans] = useState([]);
  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installments, setInstallments] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');

  // ۱. بررسی وضعیت لاگین بودن کاربر
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setError('');
    });
    return () => unsubscribe();
  }, []);

  // ۲. دریافت اطلاعات تفکیک‌شده مخصوص به هر کاربر از Firestore
  useEffect(() => {
    if (!user) {
      setLoans([]);
      return;
    }

    const q = query(
      collection(db, "loans"), 
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loanData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLoans(loanData);
    }, (err) => {
      console.error("خطا در دریافت اطلاعات:", err);
    });

    return () => unsubscribe();
  }, [user]);

  // ۳. محاسبه خودکار مبلغ هر قسط
  useEffect(() => {
    if (totalAmount && installments && Number(installments) > 0) {
      const calculated = Math.round(Number(totalAmount) / Number(installments));
      setMonthlyAmount(calculated);
    } else {
      setMonthlyAmount('');
    }
  }, [totalAmount, installments]);

  // ۴. مدیریت ورود و ثبت‌نام
  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setEmail('');
      setPassword('');
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('ایمیل یا رمز عبور اشتباه است.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('این ایمیل قبلاً ثبت‌نام شده است. لطفاً وارد شوید.');
      } else if (err.code === 'auth/weak-password') {
        setError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      } else {
        setError('خطا در ورود به سیستم.');
      }
    }
  };

  // ۵. خروج از حساب
  const handleLogout = () => {
    signOut(auth);
  };

  // ۶. ثبت وام جدید برای کاربر فعلی
  const handleAddLoan = async (e) => {
    e.preventDefault();
    if (!title || !totalAmount || !installments) return;

    try {
      await addDoc(collection(db, "loans"), {
        title,
        totalAmount: Number(totalAmount),
        installments: Number(installments),
        monthlyAmount: Number(monthlyAmount),
        paidInstallments: 0,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      setTitle('');
      setTotalAmount('');
      setInstallments('');
      setMonthlyAmount('');
    } catch (err) {
      console.error("خطا در ثبت وام:", err);
    }
  };

  // ۷. حذف وام
  const handleDeleteLoan = async (id) => {
    try {
      await deleteDoc(doc(db, "loans", id));
    } catch (err) {
      console.error("خطا در حذف:", err);
    }
  };

  // ---------------- UI و رندر صفحه ----------------

  // صفحه ورود / ثبت‌نام
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 font-sans" dir="rtl">
        <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600/20 p-4 rounded-full text-blue-400">
              <ShieldCheck size={48} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">
            {isSignUp ? 'ایجاد حساب کاربری' : 'ورود به سامانه مدیریت وام'}
          </h1>
          <p className="text-slate-400 text-center text-sm mb-6">
            {isSignUp ? 'اطلاعات خود را جهت ثبت‌نام وارد کنید' : 'برای مدیریت حساب‌ها و اقساط وارد شوید'}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm text-center mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">ایمیل</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500 text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-slate-300">رمز عبور</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500 text-left"
                dir="ltr"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium p-3 rounded-lg transition duration-200 mt-2 shadow-lg shadow-blue-600/30"
            >
              {isSignUp ? 'ثبت‌نام' : 'ورود به حساب'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            {isSignUp ? 'حساب کاربری دارید؟ ' : 'حساب کاربری ندارید؟ '}
            <button 
              onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
              className="text-blue-400 hover:underline font-medium"
            >
              {isSignUp ? 'ورود' : 'ثبت‌نام کنید'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // داشبورد اصلی پس از ورود
  const totalLoanAmount = loans.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
  const totalMonthlyAmount = loans.reduce((acc, curr) => acc + (curr.monthlyAmount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* هدر بالای صفحه */}
        <header className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-lg text-white">
              <User size={24} />
            </div>
            <div>
              <h2 className="font-bold text-lg">{user.email}</h2>
              <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                پنل مدیریت وام‌ها
              </span>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-sm transition"
          >
            <LogOut size={18} />
            خروج از حساب
          </button>
        </header>

        {/* کارت‌های آمار کل */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">مجموع کل وام‌ها</p>
              <p className="text-2xl font-bold text-blue-400">{totalLoanAmount.toLocaleString()} تومان</p>
            </div>
            <div className="bg-blue-500/10 p-3 rounded-lg text-blue-400">
              <CreditCard size={32} />
            </div>
          </div>

          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">مجموع اقساط ماهانه</p>
              <p className="text-2xl font-bold text-emerald-400">{totalMonthlyAmount.toLocaleString()} تومان</p>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-400">
              <TrendingUp size={32} />
            </div>
          </div>
        </div>

        {/* فرم ثبت وام جدید */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-200">
            <PlusCircle className="text-blue-400" size={20} />
            افزودن وام جدید
          </h3>
          <form onSubmit={handleAddLoan} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">نام وام / صندوق</label>
              <input 
                type="text"
                placeholder="مثلاً: وام خانوادگی"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">مبلغ کل (تومان)</label>
              <input 
                type="number"
                placeholder="50000000"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">تعداد اقساط</label>
              <input 
                type="number"
                placeholder="10"
                value={installments}
                onChange={(e) => setInstallments(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div className="flex flex-col justify-end">
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium p-3 rounded-lg transition shadow-md shadow-blue-600/20"
              >
                ثبت وام
              </button>
            </div>
          </form>

          {monthlyAmount && (
            <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 flex items-center gap-2 text-sm text-slate-300">
              <Calculator size={16} className="text-blue-400" />
              مبلغ محاسبه‌شده هر قسط: <span className="font-bold text-emerald-400">{monthlyAmount.toLocaleString()} تومان</span>
            </div>
          )}
        </section>

        {/* لیست وام‌های ثبت شده کاربر */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-200">
            <CreditCard className="text-emerald-400" size={20} />
            لیست وام‌های شما ({loans.length})
          </h3>

          {loans.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <CreditCard size={48} className="mx-auto mb-3 opacity-30" />
              <p>هنوز هیچ وامی ثبت نکرده‌اید.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loans.map((item) => (
                <div key={item.id} className="bg-slate-900 p-5 rounded-xl border border-slate-700/80 flex flex-col justify-between space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg text-slate-100 mb-1">{item.title}</h4>
                      <p className="text-xs text-slate-400">تعداد اقساط: {item.installments} ماهه</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteLoan(item.id)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded transition"
                      title="حذف وام"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="border-t border-slate-800 pt-3 flex justify-between items-center text-sm">
                    <div>
                      <span className="text-slate-400 block text-xs">مبلغ کل</span>
                      <span className="font-bold text-slate-200">{item.totalAmount?.toLocaleString()} تومان</span>
                    </div>
                    <div className="text-left">
                      <span className="text-slate-400 block text-xs">مبلغ قسط ماهانه</span>
                      <span className="font-bold text-emerald-400">{item.monthlyAmount?.toLocaleString()} تومان</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}