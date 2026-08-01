import React from 'react';
import { Wallet, User } from 'lucide-react';

export default function Header({ userEmail, setActiveTab }) {
  // گرفتن حرف اول ایمیل برای آواتار
  const avatarLetter = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';

  return (
    <header className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700/60 sticky top-0 z-40 px-4 py-3 rounded-2xl shadow-sm mb-4">
      <div className="flex justify-between items-center">
        
        {/* لوگو و اسم برنامه */}
        <div className="flex items-center gap-2.5">
          <div className="bg-blue-600/20 p-2 rounded-xl text-blue-400 border border-blue-500/20">
            <Wallet size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100 tracking-tight">مدیریت مالی خانواده</h1>
          </div>
        </div>

        {/* آواتار پروفایل (کلیک برای رفتن به پروفایل) */}
        <button 
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-700 p-1.5 pl-3 rounded-full border border-slate-700 transition"
          title="مشاهده پروفایل و تنظیمات"
        >
          <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
            {avatarLetter}
          </div>
          <span className="text-xs font-medium text-slate-300">پروفایل</span>
        </button>

      </div>
    </header>
  );
}