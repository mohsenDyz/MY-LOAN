import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share, PlusSquare, X, Sparkles, Smartphone } from 'lucide-react';
import { ExpressiveButton, ExpressiveShapeBadge, M3_SPRINGS } from './m3/ExpressiveUI';

export default function InstallPWA() {
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isDismissed = localStorage.getItem('pwa_banner_dismissed');
    if (isDismissed) return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (isIosDevice && !window.navigator.standalone) {
      setShowBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('pwa_banner_dismissed', 'true');
    setShowBanner(false);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      handleDismiss();
    }
    setDeferredPrompt(null);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 30, opacity: 0, scale: 0.96 }}
          transition={M3_SPRINGS.defaultSpatial}
          className="fixed bottom-24 left-4 right-4 max-w-md mx-auto bg-m3-surface-high/95 backdrop-blur-2xl border border-m3-outline-variant/45 p-4 rounded-[28px] shadow-[var(--md-sys-shadow-lg)] z-40"
        >
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="بستن بنر نصب"
            className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-m3-surface-highest text-m3-on-surface-variant hover:text-m3-on-surface flex items-center justify-center transition cursor-pointer"
          >
            <X size={15} />
          </button>

          <div className="flex items-start gap-3">
            <ExpressiveShapeBadge shape="scallop" tone="primary" size={44}>
              <Smartphone size={20} />
            </ExpressiveShapeBadge>

            <div className="space-y-2 flex-1 pl-6">
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="text-xs font-extrabold text-m3-on-surface">
                  نصب اپلیکیشن روی گوشی
                </h4>
                <span className="inline-flex items-center gap-1 text-[10px] bg-m3-primary-container text-m3-on-primary-container px-2 py-0.5 rounded-full font-bold">
                  <Sparkles size={10} /> تجربه بومی
                </span>
              </div>

              <p className="text-[11px] text-m3-on-surface-variant leading-relaxed text-right">
                برای دسترسی سریع‌تر و اجرای تمام‌صفحه، اپلیکیشن را به صفحه اصلی اضافه کنید.
              </p>

              {isIOS ? (
                <div className="mt-2 p-3 bg-m3-surface-container rounded-[20px] text-[11px] text-m3-on-surface-variant space-y-1.5 text-right">
                  <p className="text-m3-primary font-bold">راهنمای آیفون (Safari):</p>
                  <p className="flex items-center gap-1.5">
                    ۱. دکمه <Share size={13} className="text-m3-primary inline" /> (Share) را بزنید.
                  </p>
                  <p className="flex items-center gap-1.5">
                    ۲. گزینه <PlusSquare size={13} className="text-m3-primary inline" /> (Add to Home Screen) را انتخاب کنید.
                  </p>
                </div>
              ) : (
                <ExpressiveButton
                  variant="filled"
                  size="sm"
                  onClick={handleInstallClick}
                  className="w-full mt-2"
                >
                  افزودن به صفحه اصلی
                </ExpressiveButton>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}