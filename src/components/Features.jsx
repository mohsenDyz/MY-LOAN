import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Key,
  Lock,
  Cigarette,
  CheckCircle2,
  Sparkles,
  Calculator,
  Wallet,
  Unlock,
  Flame,
  ChevronLeft,
  PiggyBank,
} from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveSectionHeader,
  ExpressiveShapeBadge,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

export default function Features({ setActiveTab }) {
  const [secretCode, setSecretCode] = useState('');
  const [unlockedFeatures, setUnlockedFeatures] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const SECRET_CODES = {
    alive: { id: 'quit_smoking', title: 'دستیار ترک سیگار (Alive)', icon: Cigarette },
    'fat burning': { id: 'calorie_tracker', title: 'کالری‌شمار و تناسب اندام', icon: Flame },
    fatburning: { id: 'calorie_tracker', title: 'کالری‌شمار و تناسب اندام', icon: Flame },
    full: { id: 'ALL_FEATURES', title: 'دسترسی کامل به تمام امکانات', icon: Unlock },
    all: { id: 'ALL_FEATURES', title: 'دسترسی کامل به تمام امکانات', icon: Unlock },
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

      if (feature.id === 'ALL_FEATURES') {
        const allFeatureIds = ['quit_smoking', 'calorie_tracker'];
        setUnlockedFeatures(allFeatureIds);
        localStorage.setItem('unlocked_features', JSON.stringify(allFeatureIds));

        setSuccessMsg('تمام امکانات ویژه (ترک سیگار + کالری‌شمار) فعال شدند!');
        setErrorMsg('');
        setSecretCode('');
        return;
      }

      if (unlockedFeatures.includes(feature.id)) {
        setErrorMsg('این قابلیت قبلاً برای شما فعال شده است!');
        setSuccessMsg('');
        return;
      }

      const updated = [...unlockedFeatures, feature.id];
      setUnlockedFeatures(updated);
      localStorage.setItem('unlocked_features', JSON.stringify(updated));

      setSuccessMsg(`قابلیت «${feature.title}» با موفقیت فعال شد!`);
      setErrorMsg('');
      setSecretCode('');
    } else {
      setErrorMsg('کد وارد شده معتبر نیست.');
      setSuccessMsg('');
    }
  };

  return (
    <div className="space-y-6 pb-20 text-right">
      {/* ۱. ابزارها و امکانات اصلی */}
      <div className="space-y-3">
        <ExpressiveSectionHeader
          title="امکانات و ابزارهای مالی"
          subtitle="ابزارهای کاربردی روزمره"
          icon={Sparkles}
        />

        <div className="m3-list-group">
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={() => setActiveTab('loan_calculator')}
            className="m3-list-item m3-list-item-interactive w-full bg-m3-surface-container hover:bg-m3-surface-high p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ExpressiveShapeBadge shape="clover" tone="primary" size={46}>
                <Calculator size={21} />
              </ExpressiveShapeBadge>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-m3-on-surface">
                  محاسبه‌گر وام و اقساط
                </h4>
                <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
                  محاسبه سود، اقساط ماهانه و بازپرداخت
                </p>
              </div>
            </div>
            <span className="w-9 h-9 rounded-full bg-m3-surface-high text-m3-on-surface-variant flex items-center justify-center shrink-0">
              <ChevronLeft size={18} />
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={() => setActiveTab('transactions')}
            className="m3-list-item m3-list-item-interactive w-full bg-m3-surface-container hover:bg-m3-surface-high p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ExpressiveShapeBadge shape="scallop" tone="secondary" size={46}>
                <Wallet size={21} />
              </ExpressiveShapeBadge>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-m3-on-surface">
                  مدیریت تراکنش‌ها و فاکتور
                </h4>
                <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
                  ثبت درآمد، فاکتور چندکالا و گزارش اکسل
                </p>
              </div>
            </div>
            <span className="w-9 h-9 rounded-full bg-m3-surface-high text-m3-on-surface-variant flex items-center justify-center shrink-0">
              <ChevronLeft size={18} />
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={() => setActiveTab('savings')}
            className="m3-list-item m3-list-item-interactive w-full bg-m3-surface-container hover:bg-m3-surface-high p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ExpressiveShapeBadge shape="arch" tone="tertiary" size={46}>
                <PiggyBank size={21} />
              </ExpressiveShapeBadge>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-m3-on-surface">
                  صندوق‌های پس‌انداز هدفمند
                </h4>
                <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
                  پس‌انداز جداگانه برای اهداف مالی شما
                </p>
              </div>
            </div>
            <span className="w-9 h-9 rounded-full bg-m3-surface-high text-m3-on-surface-variant flex items-center justify-center shrink-0">
              <ChevronLeft size={18} />
            </span>
          </motion.button>
        </div>
      </div>

      {/* ۲. امکانات ویژه فعال‌شده */}
      {unlockedFeatures.length > 0 && (
        <div className="space-y-3">
          <ExpressiveSectionHeader
            title="امکانات ویژه فعال‌شده"
            subtitle="دسترسی اختصاصی شما"
            icon={Sparkles}
          />

          <div className="m3-list-group">
            {unlockedFeatures.includes('quit_smoking') && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={M3_SPRINGS.fastSpatial}
                onClick={() => setActiveTab('quit_smoking')}
                className="m3-list-item m3-list-item-interactive w-full bg-m3-surface-container hover:bg-m3-surface-high p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <ExpressiveShapeBadge shape="burst" tone="tertiary" size={46}>
                    <Cigarette size={21} />
                  </ExpressiveShapeBadge>
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-m3-on-surface">
                      دستیار ترک سیگار (Alive)
                    </h4>
                    <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
                      کاهش تدریجی هوشمند و تایمر خویشتن‌داری
                    </p>
                  </div>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-m3-tertiary-container text-m3-on-tertiary-container text-xs font-extrabold shrink-0">
                  ورود
                </span>
              </motion.button>
            )}

            {unlockedFeatures.includes('calorie_tracker') && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={M3_SPRINGS.fastSpatial}
                onClick={() => setActiveTab('calorie_tracker')}
                className="m3-list-item m3-list-item-interactive w-full bg-m3-surface-container hover:bg-m3-surface-high p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <ExpressiveShapeBadge shape="scallop" tone="error" size={46}>
                    <Flame size={21} />
                  </ExpressiveShapeBadge>
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-m3-on-surface">
                      کالری‌شمار و تناسب اندام
                    </h4>
                    <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
                      ثبت وعده‌های غذایی و پایش کالری روزانه
                    </p>
                  </div>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-m3-error-container text-m3-on-error-container text-xs font-extrabold shrink-0">
                  ورود
                </span>
              </motion.button>
            )}
          </div>
        </div>
      )}

      {/* ۳. کارت فعال‌سازی کد مخفی */}
      <section className="bg-m3-surface-container rounded-[30px] p-5 space-y-4 border border-m3-outline-variant/30">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="clover" tone="primary" size={42}>
            <Key size={18} />
          </ExpressiveShapeBadge>
          <div>
            <h4 className="text-sm font-extrabold text-m3-on-surface">
              فعال‌سازی امکانات ویژه
            </h4>
            <p className="text-[11px] text-m3-on-surface-variant mt-0.5">
              کد اختصاصی قابلیت مورد نظر را وارد کنید
            </p>
          </div>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <div className="relative">
            <input
              type="text"
              placeholder="کد فعال‌سازی..."
              value={secretCode}
              onChange={(e) => setSecretCode(e.target.value)}
              className="m3-field w-full py-3.5 px-4 pr-11 text-sm text-left"
              dir="ltr"
            />
            <Lock
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-m3-on-surface-variant pointer-events-none"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-[18px] bg-m3-error-container text-m3-on-error-container text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-[18px] bg-m3-secondary-container text-m3-on-secondary-container text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <ExpressiveButton type="submit" variant="tonal" size="md" className="w-full">
            بررسی و فعال‌سازی
          </ExpressiveButton>
        </form>
      </section>
    </div>
  );
}