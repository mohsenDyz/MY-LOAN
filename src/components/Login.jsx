import { useState } from 'react';
import { 
  auth, 
  googleProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup 
} from './firebase';

export function AuthComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ۱. ثبت نام / ورود با ایمیل و رمز
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      // برای ثبت‌نام:
      await createUserWithEmailAndPassword(auth, email, password);
      // برای ورود معمولی می‌توانید از signInWithEmailAndPassword(auth, email, password) استفاده کنید
    } catch (error) {
      console.error("Firebase Error Code:", error.code);
      console.error("Firebase Error Message:", error.message);
      setErrorMsg(error.message); // نمایش پیام خطا به کاربر
    }
  };

  // ۲. ورود سریع با گوگل
  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
      console.log("با موفقیت وارد شدید!");
    } catch (error) {
      console.error("Google Auth Error:", error);
      setErrorMsg(error.message);
    }
  };

  return (
    <div>
      {/* فرم ایمیل و پسوورد */}
      <form onSubmit={handleEmailAuth}>
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          placeholder="ایمیل" 
        />
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          placeholder="رمز عبور" 
        />
        <button type="submit">ثبت‌نام / ورود</button>
      </form>

      {/* دکمه ورود با گوگل */}
      <button onClick={handleGoogleSignIn} style={{ marginTop: '10px' }}>
        ورود با حساب گوگل 🚀
      </button>

      {/* نمایش پیام خطا اگر مشکلی بود */}
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
    </div>
  );
}