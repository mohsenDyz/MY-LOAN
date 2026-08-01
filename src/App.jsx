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
  serverTimestamp 
} from 'firebase/firestore';
import { LogOut, User, PlusCircle, CreditCard, ShieldCheck, Moon, Sun } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  // استیت‌های برنامه‌ی وام/حسابداری
  const [loans, setLoans] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');

  // ۱. بررسی وضعیت لاگین بودن کاربر
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setError('');
    });
    return () => unsubscribe();
  }, []);

  // ۲. دریافت اطلاعات مخصوص به «همین کاربر» از Firestore (تفکیک اطلاعات)
  useEffect(() => {
    if (!user) {
      setLoans([]);
      return;
    }

    // گرفتن فقط دیتاهایی که userId آنها برابر با آی‌دی کاربر فعلی است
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

  // ۳. ثبت‌نام و ورود
  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        // ثبت نام جدید
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        // ورود کاربر قبلی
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
        setError('خطایی رخ داد: ' + err.message);
      }
    }
  };

  // ۴. خروج از حساب
  const handleLogout = () => {
    signOut(auth);
  };

  // ۵. ثبت وام/دیتا برای کاربر متصل
  const handleAddLoan = async (e) => {
    e.preventDefault();
    if (!title || !amount) return;

    try {
      await addDoc(collection(db, "loans"), {
        title,
        amount: Number(amount),
        userId: user.uid, // ذخیره شناسه اختصاصی کاربر
        userEmail: user.email,
        createdAt: serverTimestamp()
      });
      setTitle('');
      setAmount('');
    } catch (err) {
      console.error("خطا در ثبت:", err);
    }
  };

  // ---------------- UI و رندر صفحه ----------------

  // اگر کاربر لاگین نکرده باشد (صفحه لاگین/ثبت‌نام)
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 dir-rtl" dir="rtl">
        <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600/20 p-4 rounded-full text-blue-400">
              <ShieldCheck size={48} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">
            {isSignUp ? 'ایجاد حساب جدید' : 'ورود به حساب کاربری'}
          </h1>
          <p className="text-slate-400 text-center text-sm mb-6">
            {isSignUp ? 'برای شروع اطلاعات خود را وارد کنید' : 'جهت دسترسی به پنل مدیریت وارد شوید'}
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
              {isSignUp ? 'ثبت‌نام' : 'ورود'}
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

  // پنل اصلی بعد از ورود کاربر
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 dir-rtl" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* الهدر / بالای صفحه */}
        <header className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-lg text-white">
              <User size={24} />
            </div>
            <div>
              <h2 className="font-bold text-lg">{user.email}</h2>
              <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                حساب فعال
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

        {/* فرم ثبت اطلاعات جدید */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <PlusCircle className="text-blue-400" size={20} />
            افزودن اطلاعات جدید
          </h3>
          <form onSubmit={handleAddLoan} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text"
              placeholder="عنوان (مثلا: وام صندوق)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500"
              required
            />
            <input 
              type="number"
              placeholder="مبلغ (تومان)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:border-blue-500"
              required
            />
            <button 
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium p-3 rounded-lg transition"
            >
              ثبت در حساب من
            </button>
          </form>
        </section>

        {/* لیست اطلاعات ذخیره‌شده (فقط مخصوص این کاربر) */}
        <section className="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <CreditCard className="text-emerald-400" size={20} />
            لیست ثبت‌شده‌های شما ({loans.length})
          </h3>

          {loans.length === 0 ? (
            <p className="text-slate-500 text-center py-8">هنوز هیچ اطللاعاتی ثبت نکرده‌اید.</p>
          ) : (
            <div className="space-y-3">
              {loans.map((item) => (
                <div key={item.id} className="bg-slate-900/80 p-4 rounded-lg border border-slate-700/60 flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{item.title}</span>
                  <span className="text-emerald-400 font-mono text-lg">{item.amount?.toLocaleString()} تومان</span>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}