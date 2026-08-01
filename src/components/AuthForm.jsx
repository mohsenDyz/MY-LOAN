import React, { useState } from 'react';
import { 
  AlertCircle, 
  Loader2, 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  Wallet 
} from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { auth } from '../firebase'; // مطمئن شو مسیر فایل firebase درست باشه

export default function AuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // تابع ترجمه خطاهای فایربیس به فارسی
  const getPersianErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'کاربری با این ایمیل یافت نشد.';
      case 'auth/wrong-password':
        return 'رمز عبور اشتباه است.';
      case 'auth/invalid-credential':
        return 'ایمیل یا رمز عبور اشتباه است.';
      case 'auth/email-already-in-use':
        return 'این ایمیل قبلاً ثبت شده است.';
      case 'auth/weak-password':
        return 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
      case 'auth/invalid-email':
        return 'فرمت ایمیل وارد شده معتبر نیست.';
      case 'auth/too-many-requests':
        return 'تلاش‌های ناموفق زیادی صورت گرفته. لطفاً چند دقیقه دیگر مجدداً تلاش کنید.';
      case 'auth/network-request-failed':
        return 'خطا در اتصال به شبکه. وضعیت اینترنت یا فیلترشکن خود را بررسی کنید.';
      case 'auth/unauthorized-domain':
        return 'این دامنه در فایربیس مجاز نشده است. لطفاً تنظیمات کنسول فایربیس را بررسی کنید.';
      default:
        return 'خطایی در احراز هویت رخ داد. لطفاً دوباره تلاش کنید.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // ۱. ریست کردن ارور قبلی
    setError('');

    // بررسی برابری رمز عبور در حالت ثبت‌نام
    if (isSignUp && password !== confirmPassword) {
      setError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        // ایجاد حساب جدید
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        // ورود به حساب
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      console.error("Auth Error Code:", err.code, err.message);
      setError(getPersianErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] flex items-center justify-center p-4 text-slate-100 dir-rtl">
      <div className="w-full max-w-md bg-[#111726] border border-[#1d283d] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
        
        {/* هدر / لوگو */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto text-blue-500 mb-3">
            <Wallet size={28} />
          </div>
          <h2 className="text-xl font-extrabold text-white">
            {isSignUp ? 'ایجاد حساب کاربری' : 'ورود به حساب کاربری'}
          </h2>
          <p className="text-xs text-slate-400">
            {isSignUp 
              ? 'اطلاعات خود را برای ثبت‌نام وارد کنید' 
              : 'برای مدیریت امور مالی خود وارد شوید'}
          </p>
        </div>

        {/* نمایش پیام ارور با انیمیشن */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3.5 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 duration-200">
            <AlertCircle size={18} className="shrink-0 text-rose-400" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {/* فرم اصلی */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* ایمیل */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300 text-right">
              ایمیل
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 pl-4 pr-10 py-3.5 rounded-2xl text-xs text-white outline-none transition text-left dir-ltr"
                required
              />
              <Mail size={18} className="absolute right-3.5 top-3.5 text-slate-500" />
            </div>
          </div>

          {/* رمز عبور */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-300 text-right">
              رمز عبور
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 pl-4 pr-10 py-3.5 rounded-2xl text-xs text-white outline-none transition text-left dir-ltr"
                required
              />
              <Lock size={18} className="absolute right-3.5 top-3.5 text-slate-500" />
            </div>
          </div>

          {/* تکرار رمز عبور (فقط در حالت ثبت‌نام) */}
          {isSignUp && (
            <div className="space-y-1 animate-in fade-in duration-200">
              <label className="block text-xs font-medium text-slate-300 text-right">
                تکرار رمز عبور
              </label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 pl-4 pr-10 py-3.5 rounded-2xl text-xs text-white outline-none transition text-left dir-ltr"
                  required
                />
                <Lock size={18} className="absolute right-3.5 top-3.5 text-slate-500" />
              </div>
            </div>
          )}

          {/* دکمه ارسال (با وضعیت Loading) */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/40 text-white font-bold py-4 rounded-2xl text-sm transition active:scale-[0.98] shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin text-white" />
                <span>در حال بررسی...</span>
              </>
            ) : isSignUp ? (
              <>
                <UserPlus size={18} />
                <span>ثبت‌نام حساب جدید</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>ورود به حساب</span>
              </>
            )}
          </button>
        </form>

        {/* سوییچ بین ورود و ثبت‌نام */}
        <div className="text-center pt-2 border-t border-[#1d283d]/60">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-xs text-slate-400 hover:text-blue-400 transition"
          >
            {isSignUp ? (
              <span>قبلاً ثبت‌نام کرده‌اید؟ <strong className="text-blue-400">ورود</strong></span>
            ) : (
              <span>حساب کاربری ندارید؟ <strong className="text-blue-400">ثبت‌نام کنید</strong></span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}