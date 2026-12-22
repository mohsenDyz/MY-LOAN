import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Cigarette,
  Clock,
  AlertTriangle,
  RefreshCw,
  Flame,
  History,
  CheckCircle2,
  HelpCircle,
  Layers,
  Info,
  Calendar,
  ChevronLeft,
  ArrowRight,
} from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

export default function QuitSmokingView({ onBack }) {
  const [config, setConfig] = useState(null);
  const [nextSmokeTime, setNextSmokeTime] = useState(null);
  const [timeText, setTimeText] = useState('');
  const [isOverdue, setIsOverdue] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showPhaseDrawer, setShowPhaseDrawer] = useState(false);

  const [initialCigs, setInitialCigs] = useState('20');
  const [awakeHours, setAwakeHours] = useState('16');

  const startTimeRef = useRef(null);
  const [timePercentage, setTimePercentage] = useState(0);

  useEffect(() => {
    const savedConfig = JSON.parse(localStorage.getItem('alive_config'));
    const savedTarget = localStorage.getItem('alive_next_smoke_target');

    if (savedConfig) setConfig(savedConfig);
    if (savedTarget) setNextSmokeTime(Number(savedTarget));
  }, []);

  const getDailyAllowedForPhase = (phase, cfg) => {
    const targetConfig = cfg || config;
    if (!targetConfig) return 20;
    const reduction = 1 - (phase - 1) * 0.15;
    return Math.max(1, Math.round(targetConfig.initialCigs * reduction));
  };

  const currentDailyAllowed = config
    ? getDailyAllowedForPhase(config.currentPhase, config)
    : 20;

  const getIntervalMinutes = (cfg) => {
    const targetConfig = cfg || config;
    if (!targetConfig) return 45;
    return Math.round((targetConfig.awakeHours * 60) / currentDailyAllowed);
  };

  useEffect(() => {
    if (!nextSmokeTime) return;

    if (!startTimeRef.current) {
      const intervalMinutes = getIntervalMinutes(config);
      startTimeRef.current = nextSmokeTime - intervalMinutes * 60 * 1000;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = nextSmokeTime - now;
      const fullDiff = nextSmokeTime - startTimeRef.current;

      if (diff <= 0) {
        setIsOverdue(true);
        setTimePercentage(100);
        const overdueMs = Math.abs(diff);
        const minutes = Math.floor(overdueMs / (1000 * 60));
        const seconds = Math.floor((overdueMs % (1000 * 60)) / 1000);
        setTimeText(`+${minutes}:${seconds < 10 ? '0' : ''}${seconds}`);
      } else {
        setIsOverdue(false);
        const minutes = Math.floor(diff / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeText(`${minutes}:${seconds < 10 ? '0' : ''}${seconds}`);

        const percentage = ((fullDiff - diff) / fullDiff) * 100;
        setTimePercentage(percentage > 100 ? 100 : Math.max(0, percentage));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [nextSmokeTime, config]);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    const newConfig = {
      initialCigs: Number(initialCigs),
      awakeHours: Number(awakeHours),
      currentPhase: 1,
      logs: [],
    };
    setConfig(newConfig);
    localStorage.setItem('alive_config', JSON.stringify(newConfig));

    const intervalMinutes = Math.round(
      (newConfig.awakeHours * 60) / newConfig.initialCigs
    );
    const target = Date.now() + intervalMinutes * 60 * 1000;

    startTimeRef.current = Date.now();
    setNextSmokeTime(target);
    localStorage.setItem('alive_next_smoke_target', target.toString());
  };

  const handleSmoke = (wasEarly) => {
    if (!config) return;

    const now = Date.now();
    const currentInterval = getIntervalMinutes(config);

    const newLog = {
      timestamp: now,
      wasEarly,
    };
    const updatedLogs = [...(config.logs || []), newLog];

    const updatedConfig = { ...config, logs: updatedLogs };
    setConfig(updatedConfig);
    localStorage.setItem('alive_config', JSON.stringify(updatedConfig));

    const nextTarget = now + currentInterval * 60 * 1000;
    startTimeRef.current = now;
    setNextSmokeTime(nextTarget);
    localStorage.setItem('alive_next_smoke_target', nextTarget.toString());
  };

  const todayLogs = (config?.logs || [])
    .filter((log) => {
      const logDate = new Date(log.timestamp).toDateString();
      const todayDate = new Date().toDateString();
      return logDate === todayDate;
    })
    .reverse();

  const smokedTodayCount = todayLogs.length;
  const remainingToday = Math.max(0, currentDailyAllowed - smokedTodayCount);

  const totalPhases = config ? Math.ceil(1 / 0.15) : 7;
  const remainingPhases = config
    ? Math.max(0, totalPhases - config.currentPhase + 1)
    : 0;
  const remainingDaysEstimate = remainingPhases * 7;

  const circleColor = isOverdue
    ? 'var(--md-sys-color-secondary)'
    : timePercentage > 80
    ? 'var(--md-sys-color-error)'
    : timePercentage > 50
    ? 'var(--md-sys-color-tertiary)'
    : 'var(--md-sys-color-primary)';

  const radius = 74;
  const circumference = 2 * Math.PI * radius;

  if (!config) {
    return (
      <div className="space-y-5 text-right">
        {onBack && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-m3-surface-high text-m3-on-surface flex items-center justify-center cursor-pointer"
          >
            <ArrowRight size={19} />
          </motion.button>
        )}

        <div className="m3-hero-surface rounded-[32px] p-6 space-y-5 border border-m3-outline-variant/30">
          <div className="flex items-center gap-3">
            <ExpressiveShapeBadge shape="burst" tone="tertiary" size={50}>
              <Cigarette size={22} />
            </ExpressiveShapeBadge>
            <div>
              <h3 className="text-base font-extrabold text-m3-on-surface">
                راه‌اندازی برنامه ترک سیگار (Alive)
              </h3>
              <p className="text-xs text-m3-on-surface-variant mt-0.5">
                کاهش تدریجی و هوشمند متناسب با ریتم روزانه شما
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                تعداد سیگار روزانه فعلی
              </label>
              <input
                type="number"
                value={initialCigs}
                onChange={(e) => setInitialCigs(e.target.value)}
                className="m3-field w-full p-3.5 text-lg font-black text-center m3-num"
                dir="ltr"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                ساعات بیداری در روز (ساعت)
              </label>
              <input
                type="number"
                value={awakeHours}
                onChange={(e) => setAwakeHours(e.target.value)}
                className="m3-field w-full p-3.5 text-lg font-black text-center m3-num"
                dir="ltr"
                required
              />
            </div>

            <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full">
              شروع برنامه
            </ExpressiveButton>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20 text-right">
      {/* نوار بالا */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {onBack && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={M3_SPRINGS.fastSpatial}
              onClick={onBack}
              aria-label="بازگشت"
              className="w-10 h-10 rounded-full bg-m3-surface-high text-m3-on-surface flex items-center justify-center cursor-pointer"
            >
              <ArrowRight size={19} />
            </motion.button>
          )}
          <ExpressiveButton
            variant="tonal"
            size="xs"
            onClick={() => setShowGuide(true)}
          >
            <HelpCircle size={14} />
            <span>راهنمای برنامه</span>
          </ExpressiveButton>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-m3-tertiary-container/70 text-m3-on-tertiary-container text-[11px] font-extrabold m3-num">
          <Calendar size={13} />
          <span>تخمین ترک: ~{remainingDaysEstimate.toLocaleString('fa-IR')} روز</span>
        </div>
      </div>

      {/* کارت‌های خلاصه امروز */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-m3-surface-container p-3.5 rounded-[24px] text-center border border-m3-outline-variant/30">
          <p className="text-[11px] font-bold text-m3-on-surface-variant">سقف امروز</p>
          <span className="text-2xl font-black m3-num text-m3-on-surface block mt-1">
            {currentDailyAllowed.toLocaleString('fa-IR')}
          </span>
        </div>
        <div className="bg-m3-tertiary-container/75 text-m3-on-tertiary-container p-3.5 rounded-[24px] text-center">
          <p className="text-[11px] font-bold opacity-85">کشیده‌شده</p>
          <span className="text-2xl font-black m3-num block mt-1">
            {smokedTodayCount.toLocaleString('fa-IR')}
          </span>
        </div>
        <div className="bg-m3-secondary-container/75 text-m3-on-secondary-container p-3.5 rounded-[24px] text-center">
          <p className="text-[11px] font-bold opacity-85">باقی‌مانده</p>
          <span className="text-2xl font-black m3-num block mt-1">
            {remainingToday.toLocaleString('fa-IR')}
          </span>
        </div>
      </div>

      {/* کارت تایمر دایره‌ای Material 3 Expressive */}
      <div
        className={`rounded-[34px] p-6 text-center space-y-5 shadow-[var(--md-sys-shadow-sm)] border border-m3-outline-variant/30 transition-colors ${
          isOverdue
            ? 'bg-m3-secondary-container/40'
            : 'm3-hero-surface'
        }`}
      >
        <div className="flex justify-between items-center text-xs">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={() => setShowPhaseDrawer(true)}
            className="flex items-center gap-1.5 bg-m3-primary-container text-m3-on-primary-container px-3.5 py-1.5 rounded-full font-extrabold text-[11px] cursor-pointer"
          >
            <Layers size={13} />
            <span>فاز {config.currentPhase.toLocaleString('fa-IR')}</span>
            <ChevronLeft size={12} />
          </motion.button>

          <span className="flex items-center gap-1.5 bg-m3-tertiary-container text-m3-on-tertiary-container px-3 py-1.5 rounded-full font-extrabold text-[11px] m3-num">
            <Clock size={12} /> هر {getIntervalMinutes().toLocaleString('fa-IR')} دقیقه
          </span>
        </div>

        {/* تایمر حلقه‌ای ضخیم */}
        <div className="flex justify-center py-2">
          <div className="relative w-44 h-44">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 176 176">
              <circle
                cx="88"
                cy="88"
                r={radius}
                stroke="var(--md-sys-color-surface-container-highest)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="88"
                cy="88"
                r={radius}
                stroke={circleColor}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={
                  circumference - (circumference * timePercentage) / 100
                }
                className="transition-all duration-300 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`text-3xl m3-display m3-num ${
                  isOverdue ? 'text-m3-secondary' : 'text-m3-on-surface'
                }`}
                dir="ltr"
              >
                {timeText || '00:00'}
              </span>
              <span className="text-[11px] font-bold text-m3-on-surface-variant mt-1">
                {isOverdue ? 'زمان خویشتن‌داری' : 'تا نوبت بعدی'}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-1">
          {isOverdue ? (
            <ExpressiveButton
              variant="secondaryFilled"
              size="lg"
              onClick={() => handleSmoke(false)}
              className="w-full"
            >
              <Flame size={17} />
              <span>ثبت کشیدن سیگار</span>
            </ExpressiveButton>
          ) : (
            <ExpressiveButton
              variant="error"
              size="lg"
              onClick={() => handleSmoke(true)}
              className="w-full"
            >
              <AlertTriangle size={16} />
              <span>نتونستم خودداری کنم (ثبت و ریست)</span>
            </ExpressiveButton>
          )}
        </div>
      </div>

      {/* لیست سیگارهای امروز */}
      <div className="bg-m3-surface-container rounded-[30px] p-5 space-y-4 border border-m3-outline-variant/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={17} className="text-m3-tertiary" />
            <h4 className="text-xs font-extrabold text-m3-on-surface">
              سیگارهای ثبت‌شده امروز
            </h4>
          </div>
          <span className="text-[11px] bg-m3-surface-high text-m3-on-surface px-3 py-1 rounded-full font-extrabold m3-num">
            {todayLogs.length.toLocaleString('fa-IR')} نخ
          </span>
        </div>

        {todayLogs.length === 0 ? (
          <div className="text-center py-7 bg-m3-surface-low rounded-[22px] text-xs font-bold text-m3-on-surface-variant">
            هنوز سیگاری ثبت نشده. عالی ادامه بده!
          </div>
        ) : (
          <div className="m3-list-group">
            {todayLogs.map((log, index) => {
              const originalIndex = smokedTodayCount - index;
              const timeString = new Date(log.timestamp).toLocaleTimeString('fa-IR', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={index}
                  className="m3-list-item bg-m3-surface-high px-4 py-3 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-m3-surface-container text-m3-on-surface-variant flex items-center justify-center text-[11px] font-extrabold m3-num">
                      {originalIndex.toLocaleString('fa-IR')}
                    </span>
                    <span className="text-m3-on-surface font-bold">ساعت {timeString}</span>
                  </div>

                  {log.wasEarly ? (
                    <span className="text-[10px] bg-m3-error-container text-m3-on-error-container px-2.5 py-1 rounded-full font-extrabold">
                      زودتر از موعد
                    </span>
                  ) : (
                    <span className="text-[10px] bg-m3-secondary-container text-m3-on-secondary-container px-2.5 py-1 rounded-full font-extrabold">
                      طبق برنامه
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* شیت نقشه راه فازها */}
      <ExpressiveSheet
        isOpen={showPhaseDrawer}
        onClose={() => setShowPhaseDrawer(false)}
        title="نقشه راه فازها"
        subtitle="کاهش ۱۵ درصدی در هر هفته"
        centerOnDesktop={false}
      >
        <div className="space-y-4">
          <div className="m3-list-group max-h-[50vh] overflow-y-auto custom-scrollbar">
            {Array.from({ length: totalPhases }).map((_, idx) => {
              const phaseNum = idx + 1;
              const dailyCigs = getDailyAllowedForPhase(phaseNum, config);
              const isCompleted = phaseNum < config.currentPhase;
              const isCurrent = phaseNum === config.currentPhase;

              return (
                <div
                  key={phaseNum}
                  className={`m3-list-item px-4 py-3.5 flex items-center justify-between text-xs ${
                    isCurrent
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : isCompleted
                      ? 'bg-m3-secondary-container/50 text-m3-on-secondary-container'
                      : 'bg-m3-surface-container text-m3-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black m3-num ${
                        isCurrent
                          ? 'bg-m3-primary text-m3-on-primary'
                          : isCompleted
                          ? 'bg-m3-secondary text-m3-on-secondary'
                          : 'bg-m3-surface-highest text-m3-on-surface'
                      }`}
                    >
                      {phaseNum.toLocaleString('fa-IR')}
                    </span>
                    <span className="font-extrabold">
                      فاز {phaseNum.toLocaleString('fa-IR')} (هفته{' '}
                      {phaseNum.toLocaleString('fa-IR')})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 m3-num font-extrabold">
                    <span>{dailyCigs.toLocaleString('fa-IR')} نخ/روز</span>
                    {isCurrent && (
                      <span className="text-[10px] bg-m3-primary text-m3-on-primary px-2 py-0.5 rounded-full">
                        فعلی
                      </span>
                    )}
                    {isCompleted && <CheckCircle2 size={15} />}
                  </div>
                </div>
              );
            })}
          </div>

          <ExpressiveButton
            variant="tonal"
            size="md"
            onClick={() => setShowPhaseDrawer(false)}
            className="w-full"
          >
            بستن
          </ExpressiveButton>
        </div>
      </ExpressiveSheet>

      {/* شیت راهنما */}
      <ExpressiveSheet
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        title="نحوه کارکرد سیستم Alive"
      >
        <div className="space-y-4">
          <div className="m3-list-group text-xs leading-relaxed">
            <div className="m3-list-item bg-m3-surface-container p-4">
              <strong className="text-m3-primary block mb-1">کاهش تدریجی</strong>
              <span className="text-m3-on-surface-variant">
                هر هفته ۱۵٪ از سقف مجاز سیگار روزانه شما کم می‌شود.
              </span>
            </div>
            <div className="m3-list-item bg-m3-surface-container p-4">
              <strong className="text-m3-tertiary block mb-1">فواصل هوشمند</strong>
              <span className="text-m3-on-surface-variant">
                فاصله بین نوبت‌ها دقیقاً بر اساس ساعات بیداری تنظیم می‌شود.
              </span>
            </div>
            <div className="m3-list-item bg-m3-surface-container p-4">
              <strong className="text-m3-secondary block mb-1">تایمر خویشتن‌داری</strong>
              <span className="text-m3-on-surface-variant">
                زمان اضافه مقاومت شما پس از پایان شمارش با علامت «+» ثبت می‌شود.
              </span>
            </div>
          </div>

          <ExpressiveButton
            variant="filled"
            size="md"
            onClick={() => setShowGuide(false)}
            className="w-full"
          >
            متوجه شدم
          </ExpressiveButton>
        </div>
      </ExpressiveSheet>

      {/* دکمه ریست تنظیمات */}
      <div className="flex justify-center pt-1">
        <ExpressiveButton
          variant="text"
          size="xs"
          onClick={() => {
            if (confirm('آیا از ریست کامل برنامه اطمینان دارید؟')) {
              localStorage.removeItem('alive_config');
              localStorage.removeItem('alive_next_smoke_target');
              setConfig(null);
            }
          }}
        >
          <RefreshCw size={13} />
          <span>راه‌اندازی مجدد تنظیمات</span>
        </ExpressiveButton>
      </div>
    </div>
  );
}