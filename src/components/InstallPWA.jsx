import React, { useState, useEffect } from 'react';
import { Share, PlusSquare, X, Sparkles, Smartphone } from 'lucide-react';

export default function InstallPWA() {
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // ۱. بررسی اینکه آیا کاربر قبلاً بنر رو بسته یا خیر
    const isDismissed = localStorage.getItem('pwa_banner_dismissed');
    if (isDismissed) return;

    // ۲. تشخیص سیستم‌عامل iOS (آیفون/آیپد)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // ۳. گوش دادن به رویداد نصب اندروید / کروم
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // اگر آیفون بود، بنر اختصاصی راهنمای iOS رو نشان بده
    if (isIosDevice && !window.navigator.standalone) {
      setShowBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // بستن بنر و ذخیره در LocalStorage برای عدم نمایش مجدد
  const handleDismiss = () => {
    localStorage.setItem('pwa_banner_dismissed', 'true');
    setShowBanner(false);
  };

  // هندل کردن دکمه نصب خودکار (برای اندروید/مرورگرهای دسکتاپ)
  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      handleDismiss();
    }
    setDeferredPrompt(null);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto bg-[#182032]/95 border border-blue-500/30 backdrop-blur-xl p-4 rounded-2xl shadow-2xl z-40 animate-in slide-in-from-bottom duration-300">
      
      {/* دکمه بستن */}
      <button 
        onClick={handleDismiss}
        className="absolute top-3 left-3 p-1 rounded-lg bg-[#232f48] text-slate-400 hover:text-white transition"
      >
        <X size={16} />
      </button>

      <div className="flex items-start gap-3">
        {/* آیکون */}
        <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
          <Smartphone size={20} />
        </div>

        {/* محتوای متنی */}
        <div className="space-y-2 pr-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-xs font-bold text-white">نصب اپلیکیشن روی گوشی</h4>
            <span className="flex items-center gap-1 text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-medium">
              <Sparkles size={10} /> سریع‌تر و راحت‌تر
            </span>
          </div>

          <p className="text-[11px] text-slate-300 leading-relaxed text-right">
            برای دسترسی سریع‌تر و استفاده بدون مرورگر، اپلیکیشن را به صفحه اصلی (Home Screen) اضافه کنید.
          </p>

          {/* راهنمای اختصاصی iOS (آیفون) */}
          {isIOS ? (
            <div className="mt-2 p-2.5 bg-[#101728] border border-[#232f48] rounded-xl text-[11px] text-slate-300 space-y-1.5 text-right">
              <p className="flex items-center gap-1.5 text-blue-400 font-medium">
                راهنمای آیفون (Safari):
              </p>
              <p className="flex items-center gap-2">
                ۱. دکمه <Share size={14} className="text-blue-400 inline" /> (Share) را بزنید.
              </p>
              <p className="flex items-center gap-2">
                ۲. گزینه <PlusSquare size={14} className="text-blue-400 inline" /> (Add to Home Screen) را انتخاب کنید.
              </p>
            </div>
          ) : (
            /* دکمه نصب مستقیم (اندروید و مرورگرهای پشتیبانی‌کننده) */
            <button
              onClick={handleInstallClick}
              className="mt-2 w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white text-xs font-bold py-2.5 rounded-xl transition shadow-lg shadow-blue-600/20"
            >
              افزودن به صفحه اصلی
            </button>
          )}
        </div>
      </div>
    </div>
  );
}