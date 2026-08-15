import React, { useState, useEffect } from 'react';
import { Key, Lock, Cigarette, CheckCircle2, Sparkles, Calculator, Wallet, Unlock, Flame } from 'lucide-react';

export default function Features({ setActiveTab }) {
  const [secretCode, setSecretCode] = useState('');
  const [unlockedFeatures, setUnlockedFeatures] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // تعریف کدهای فعال‌سازی
  const SECRET_CODES = {
    'alive': { id: 'quit_smoking', title: 'دستیار ترک سیگار (Alive)', icon: Cigarette },
    'fat burning': { id: 'calorie_tracker', title: 'کالری‌شمار و تناسب اندام', icon: Flame },
    'fatburning': { id: 'calorie_tracker', title: 'کالری‌شمار و تناسب اندام', icon: Flame },
    'full': { id: 'ALL_FEATURES', title: 'دسترسی کامل به تمام امکانات', icon: Unlock },
    'all': { id: 'ALL_FEATURES', title: 'دسترسی کامل به تمام امکانات', icon: Unlock }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('unlocked_features') || '[]');
    setUnlockedFeatures(saved);
  }, []);

  const handleUnlock = (e) => {
    e.preventDefault();
    const cleanCode = secretCode.trim().toLowerCase();

    if (SECRET_CODES[cleanCode]) {
      const feature = SECRET_CODES[cleanCode];

      // اگر کد full یا all وارد شود
      if (feature.id === 'ALL_FEATURES') {
        const allFeatureIds = ['quit_smoking', 'calorie_tracker']; // شامل همه امکانات مخفی
        setUnlockedFeatures(allFeatureIds);
        localStorage.setItem('unlocked_features', JSON.stringify(allFeatureIds));

        setSuccessMsg('🎉 تمام امکانات ویژه (ترک سیگار + کالری‌شمار) فعال شدند!');
        setErrorMsg('');
        setSecretCode('');
        return;
      }

      // اگر کد مربوط به یک قابلیت تک باشد (مثل alive یا fat burning)
      if (unlockedFeatures.includes(feature.id)) {
        setErrorMsg('این قابلیت قبلاً برای شما فعال شده است!');
        setSuccessMsg('');
        return;
      }

      const updated = [...unlockedFeatures, feature.id];
      setUnlockedFeatures(updated);
      localStorage.setItem('unlocked_features', JSON.stringify(updated));

      setSuccessMsg(`قابلیت "${feature.title}" با موفقیت فعال شد!`);
      setErrorMsg('');
      setSecretCode('');
    } else {
      setErrorMsg('کد وارد شده معتبر نیست.');
      setSuccessMsg('');
    }
  };

  return (
    <div className="space-y-6 pb-20">

      {/* ۱. امکانات اصلی و پیش‌فرض اپلیکیشن */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 text-right px-1">
          امکانات و ابزارها
        </h3>

        {/* محاسبه‌گر وام */}
        <div 
          onClick={() => setActiveTab('loan_calculator')} 
          className="bg-[#182032] border border-[#232f48] hover:border-blue-500/50 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Calculator size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white text-right">محاسبه‌گر وام و اقساط</h4>
              <p className="text-[11px] text-slate-400 text-right">محاسبه سود، اقساط ماهانه و جدول پرداخت</p>
            </div>
          </div>
          <span className="text-xs bg-[#232f48] text-slate-300 px-3 py-1.5 rounded-xl font-medium">ورود</span>
        </div>

        {/* مدیریت بودجه و تراکنش‌ها */}
        <div 
          onClick={() => setActiveTab('transactions')} 
          className="bg-[#182032] border border-[#232f48] hover:border-blue-500/50 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white text-right">مدیریت تراکنش‌ها</h4>
              <p className="text-[11px] text-slate-400 text-right">ثبت درآمدها، هزینه‌ها و گزارش‌گیری</p>
            </div>
          </div>
          <span className="text-xs bg-[#232f48] text-slate-300 px-3 py-1.5 rounded-xl font-medium">ورود</span>
        </div>
      </div>

      {/* ۲. امکانات ویژه فعال‌شده با کد مخفی */}
      {unlockedFeatures.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold text-slate-400 text-right px-1 flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-400" />
            <span>امکانات ویژه فعال‌شده</span>
          </h3>

          {/* دستیار ترک سیگار */}
          {unlockedFeatures.includes('quit_smoking') && (
            <div 
              onClick={() => setActiveTab('quit_smoking')} 
              className="bg-[#182032] border border-[#232f48] hover:border-amber-500/50 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Cigarette size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white text-right">دستیار ترک سیگار (Alive)</h4>
                  <p className="text-[11px] text-slate-400 text-right">کاهش تدریجی و تحلیل رفتار</p>
                </div>
              </div>
              <span className="text-xs bg-amber-500/20 text-amber-300 px-3 py-1.5 rounded-xl font-medium">ورود</span>
            </div>
          )}

          {/* کالری‌شمار و تناسب اندام */}
          {unlockedFeatures.includes('calorie_tracker') && (
            <div 
              onClick={() => setActiveTab('calorie_tracker')} 
              className="bg-[#182032] border border-[#232f48] hover:border-rose-500/50 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
                  <Flame size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white text-right">کالری‌شمار و تناسب اندام</h4>
                  <p className="text-[11px] text-slate-400 text-right">ثبت وعده‌های غذایی و دریافت کالری روزانه</p>
                </div>
              </div>
              <span className="text-xs bg-rose-500/20 text-rose-300 px-3 py-1.5 rounded-xl font-medium">ورود</span>
            </div>
          )}
        </div>
      )}

      {/* ۳. فرم ورود کد مخفی */}
      <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-2xl space-y-4 mt-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
            <Key size={18} />
          </div>
          <div className="text-right">
            <h4 className="text-xs font-bold text-slate-200">فعال‌سازی امکانات ویژه</h4>
            <p className="text-[10px] text-slate-400">کد اختصاصی قابلیت مورد نظر را وارد کنید</p>
          </div>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <div className="relative">
            <input 
              type="text"
              placeholder="کد فعال‌سازی ..." 
              value={secretCode}
              onChange={(e) => setSecretCode(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 pr-10 rounded-xl text-xs text-white text-left font-mono outline-none transition"
              dir="ltr"
            />
            <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>

          {errorMsg && <p className="text-[11px] text-rose-400 text-right">{errorMsg}</p>}
          {successMsg && (
            <p className="text-[11px] text-emerald-400 text-right flex items-center gap-1 justify-end">
              <span>{successMsg}</span>
              <CheckCircle2 size={12} />
            </p>
          )}

          <button 
            type="submit"
            className="w-full bg-[#1c263b] hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-bold py-3 rounded-xl transition active:scale-[0.98]"
          >
            بررسی و فعال‌سازی
          </button>
        </form>
      </div>

    </div>
  );
}