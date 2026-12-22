import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  auth,
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from '../firebase';
import { ExpressiveButton, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export function AuthComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Firebase Error Code:', error.code);
      console.error('Firebase Error Message:', error.message);
      setErrorMsg(error.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Auth Error:', error);
      setErrorMsg(error.message);
    }
  };

  return (
    <div
      className="min-h-screen bg-m3-bg text-m3-on-surface flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="w-full max-w-md bg-m3-surface-low p-7 rounded-[34px] border border-m3-outline-variant/35 shadow-[var(--md-sys-shadow-lg)] space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <ExpressiveShapeBadge shape="scallop" tone="primary" size={64}>
            <ShieldCheck size={28} />
          </ExpressiveShapeBadge>
          <h2 className="text-xl font-extrabold text-m3-on-surface">ورود / ثبت‌نام</h2>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-3.5">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ایمیل"
            className="m3-field w-full p-3.5 text-sm text-left"
            dir="ltr"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="رمز عبور"
            className="m3-field w-full p-3.5 text-sm text-left"
            dir="ltr"
          />
          <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full">
            ثبت‌نام / ورود
          </ExpressiveButton>
        </form>

        <ExpressiveButton
          variant="surface"
          size="md"
          onClick={handleGoogleSignIn}
          className="w-full"
        >
          ورود با حساب گوگل
        </ExpressiveButton>

        {errorMsg && (
          <div className="p-3 rounded-[18px] bg-m3-error-container text-m3-on-error-container text-xs font-bold">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}