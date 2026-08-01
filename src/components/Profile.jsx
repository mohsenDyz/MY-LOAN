import React, { useState } from 'react';
import { Users, LogOut, Copy, Check, ShieldCheck, UserPlus, Trash2 } from 'lucide-react';

export default function Profile({ 
  userEmail, 
  handleLogout, 
  familyCode, 
  members, 
  handleAddMember, 
  handleDeleteMember,
  handleJoinFamily
}) {
  const [copied, setCopied] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberIncome, setMemberIncome] = useState('');

  const copyCode = () => {
    navigator.clipboard.writeText(familyCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submitMember = (e) => {
    e.preventDefault();
    if (!memberName) return;
    handleAddMember(memberName, Number(memberIncome || 0));
    setMemberName('');
    setMemberIncome('');
  };

  const submitJoin = (e) => {
    e.preventDefault();
    if (!joinCodeInput) return;
    handleJoinFamily(joinCodeInput);
    setJoinCodeInput('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. کارت حساب کاربری */}
      <section className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-md space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center text-lg font-bold border border-blue-500/30">
              {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">{userEmail}</h3>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck size={12} /> حساب فعال (رئیس خانواده)
              </span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
          >
            <LogOut size={14} /> خروج از حساب
          </button>
        </div>
      </section>

      {/* 2. سیستم همگام‌سازی خانواده (کد یونیک) */}
      <section className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-2xl border border-slate-700/80 shadow-md space-y-4">
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <Users size={18} className="text-blue-400" />
            کد اختصاصی خانواده شما
          </h4>
          <p className="text-xs text-slate-400">
            این کد را برای اعضای خانواده ارسال کنید تا با وارد کردن آن به این حساب متصل شوند.
          </p>
        </div>

        {/* نمایش کد خانواده */}
        <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="font-mono text-lg font-bold tracking-widest text-blue-400 flex-1 text-center" dir="ltr">
            {familyCode || 'FAM-10293'}
          </span>
          <button 
            onClick={copyCode}
            className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            {copied ? 'کپی شد' : 'کپی کد'}
          </button>
        </div>

        {/* فرم اتصال با کد دیگران */}
        <div className="pt-2 border-t border-slate-800">
          <form onSubmit={submitJoin} className="flex gap-2">
            <input 
              type="text" 
              placeholder="کد خانواده دیگر (مثلاً: FAM-8821)" 
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 flex-1 focus:outline-none focus:border-blue-500 text-center font-mono"
              dir="ltr"
            />
            <button type="submit" className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs px-3 py-2 rounded-lg transition">
              پیوند به این خانواده
            </button>
          </form>
        </div>
      </section>

      {/* 3. مدیریت اعضای خانواده */}
      <section className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-md space-y-4">
        <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
          <UserPlus size={18} className="text-emerald-400" />
          اعضای خانواده و درآمدها
        </h4>

        <form onSubmit={submitMember} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input 
            type="text" 
            placeholder="نام عضو (مثلاً: همسر، فرزند)" 
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            required
          />
          <input 
            type="number" 
            placeholder="درآمد ماهانه (اختیاری)" 
            value={memberIncome}
            onChange={(e) => setMemberIncome(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 text-left focus:outline-none"
            dir="ltr"
          />
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded-lg transition">
            + افزودن عضو
          </button>
        </form>

        <div className="space-y-2 pt-2">
          {members.map((m) => (
            <div key={m.id} className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-slate-200">{m.name}</span>
                <span className="text-slate-400 block text-[11px] mt-0.5">
                  درآمد: {m.income ? `${m.income.toLocaleString()} تومان` : 'بدون درآمد ثبت‌شده'}
                </span>
              </div>
              <button onClick={() => handleDeleteMember(m.id)} className="text-slate-500 hover:text-red-400 p-1">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}