import React, { useState, useEffect, useRef } from 'react';
import NotificationManager from './NotificationManager';
import { 
  Cigarette, Clock, AlertTriangle, RefreshCw, Flame, History, 
  CheckCircle2, HelpCircle, Layers, X, Info, Calendar, ChevronLeft 
} from 'lucide-react';

export default function QuitSmokingView() {
  const [config, setConfig] = useState(null);
  const [nextSmokeTime, setNextSmokeTime] = useState(null);
  const [timeText, setTimeText] = useState('');
  const [isOverdue, setIsOverdue] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showPhaseDrawer, setShowPhaseDrawer] = useState(false);

  // فرم تنظیمات اولیه
  const [initialCigs, setInitialCigs] = useState('20');
  const [awakeHours, setAwakeHours] = useState('16');

  // برای محاسبه درصد تایمر دایره‌ای
  const startTimeRef = useRef(null);
  const [timePercentage, setTimePercentage] = useState(0);

  useEffect(() => {
    const savedConfig = JSON.parse(localStorage.getItem('alive_config'));
    const savedTarget = localStorage.getItem('alive_next_smoke_target');
    
    if (savedConfig) setConfig(savedConfig);
    if (savedTarget) setNextSmokeTime(Number(savedTarget));
  }, []);

  // تایمر پویا + محاسبه درصد برای حلقه
  useEffect(() => {
    if (!nextSmokeTime) return;

    // ثبت زمان شروع برای محاسبه درصد
    if (!startTimeRef.current) {
      const intervalMinutes = getIntervalMinutes(config);
      startTimeRef.current = nextSmokeTime - (intervalMinutes * 60 * 1000);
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
        
        // محاسبه درصد باقی‌مانده برای حلقه
        const percentage = ((fullDiff - diff) / fullDiff) * 100;
        setTimePercentage(percentage > 100 ? 100 : percentage);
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
      logs: []
    };
    setConfig(newConfig);
    localStorage.setItem('alive_config', JSON.stringify(newConfig));
    
    const intervalMinutes = Math.round((newConfig.awakeHours * 60) / newConfig.initialCigs);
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
      wasEarly: wasEarly 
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

  const getDailyAllowedForPhase = (phase, cfg) => {
    const targetConfig = cfg || config;
    if (!targetConfig) return 20;
    const reduction = 1 - ((phase - 1) * 0.15);
    return Math.max(1, Math.round(targetConfig.initialCigs * reduction));
  };

  const currentDailyAllowed = config ? getDailyAllowedForPhase(config.currentPhase, config) : 20;

  const getIntervalMinutes = (cfg) => {
    const targetConfig = cfg || config;
    if (!targetConfig) return 45;
    return Math.round((targetConfig.awakeHours * 60) / currentDailyAllowed);
  };

  const todayLogs = (config?.logs || []).filter(log => {
    const logDate = new Date(log.timestamp).toDateString();
    const todayDate = new Date().toDateString();
    return logDate === todayDate;
  }).reverse();

  const smokedTodayCount = todayLogs.length;
  const remainingToday = Math.max(0, currentDailyAllowed - smokedTodayCount);

  const totalPhases = config ? Math.ceil(1 / 0.15) : 7;
  const remainingPhases = config ? Math.max(0, totalPhases - config.currentPhase + 1) : 0;
  const remainingDaysEstimate = remainingPhases * 7;

  // محاسبه درصد پیشرفت روزانه برای پروگرس بار
  const progressPercentage = Math.min((smokedTodayCount / currentDailyAllowed) * 100, 100);
  // تعیین رنگ دایره بر اساس درصد
  const circleColor = isOverdue ? '#34d399' : (timePercentage > 80 ? '#f87171' : timePercentage > 50 ? '#fbbf24' : '#3b82f6');

  if (!config) {
    return (
      <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 border-b border-[#1f293d] pb-3">
          <Cigarette className="text-amber-400" size={20} />
          <h3 className="text-sm font-bold text-white">راه‌اندازی برنامه ترک سیگار</h3>
        </div>

        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1 text-right">تعداد سیگار روزانه فعلی</label>
            <input 
              type="number" 
              value={initialCigs} 
              onChange={e => setInitialCigs(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-sm font-mono text-white text-center outline-none"
              required 
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1 text-right">ساعات بیداری در روز (ساعت)</label>
            <input 
              type="number" 
              value={awakeHours} 
              onChange={e => setAwakeHours(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-sm font-mono text-white text-center outline-none"
              required 
            />
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-3.5 rounded-xl transition">
            شروع برنامه
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* هدر بالای صفحه */}
      <div className="flex items-center justify-between px-1">
        <button 
          onClick={() => setShowGuide(true)}
          className="flex items-center gap-1.5 text-xs text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 px-3 py-1.5 rounded-xl transition"
        >
          <HelpCircle size={14} />
          <span>راهنمای برنامه</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <Calendar size={14} className="text-amber-400" />
          <span>تخمین ترک: ~{remainingDaysEstimate} روز دیگر</span>
        </div>
      </div>

      {/* کارت خلاصه وضعیت امروز */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl text-center">
          <p className="text-[10px] text-slate-400">سقف امروز</p>
          <span className="text-lg font-black font-mono text-white">{currentDailyAllowed}</span>
        </div>
        <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl text-center">
          <p className="text-[10px] text-slate-400">کشیده‌شده</p>
          <span className="text-lg font-black font-mono text-amber-400">{smokedTodayCount}</span>
        </div>
        <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl text-center">
          <p className="text-[10px] text-slate-400">باقی‌مانده</p>
          <span className="text-lg font-black font-mono text-emerald-400">{remainingToday}</span>
        </div>
      </div>

      {/* کارت اصلی تایمر با حلقه دایره‌ای زیبا */}
      <div className={`relative overflow-hidden bg-gradient-to-br ${
        isOverdue 
          ? 'from-[#0d1f1a] to-[#07120e] border-emerald-500/40' 
          : 'from-[#131a2d] to-[#0b101b] border-[#1f2a40]'
      } border p-5 rounded-3xl text-center space-y-5 shadow-2xl transition-all duration-500`}>
        
        {/* هدر کارت تایمر */}
        <div className="flex justify-between items-center text-[10px] text-slate-400">
          <button 
            onClick={() => setShowPhaseDrawer(true)}
            className="flex items-center gap-1 bg-[#182032]/80 hover:bg-[#232f48] px-2.5 py-1.5 rounded-full border border-[#232f48] transition active:scale-95"
          >
            <Layers size={12} className="text-blue-400" />
            <span className="font-medium text-slate-300">فاز {config.currentPhase}</span>
            <ChevronLeft size={11} className="text-slate-500 rotate-180" />
          </button>

          <span className="flex items-center gap-1 text-amber-400 font-medium bg-amber-500/10 px-2 py-1 rounded-full">
            <Clock size={12} /> هر {getIntervalMinutes()} دقیقه
          </span>
        </div>

        {/* تایمر دایره‌ای (Circular Timer) */}
        <div className="flex justify-center py-2 relative">
          <div className="relative w-40 h-40">
            {/* حلقه‌های SVG */}
            <svg className="w-full h-full transform -rotate-90">
              {/* حلقه پس‌زمینه */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#1f293d"
                strokeWidth="8"
                fill="none"
              />
              {/* حلقه پیشرفت */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke={circleColor}
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={440}
                strokeDashoffset={440 - (440 * timePercentage) / 100}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            
            {/* متن داخل دایره */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-black font-mono tracking-wider dir-ltr ${
                isOverdue ? 'text-emerald-400' : 'text-white'
              }`}>
                {timeText}
              </span>
              <span className="text-[9px] text-slate-500 mt-1">
                {isOverdue ? 'خویشتن‌داری' : 'باقی‌مانده'}
              </span>
            </div>
          </div>
        </div>

        {/* دکمه‌های عمل */}
        <div className="pt-1">
          {isOverdue ? (
            <button
              onClick={() => handleSmoke(false)}
              className="w-full py-3.5 rounded-2xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Flame size={15} />
              <span>ثبت کشیدن سیگار</span>
            </button>
          ) : (
            <button
              onClick={() => handleSmoke(true)}
              className="w-full py-3.5 rounded-2xl font-medium text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <AlertTriangle size={15} />
              <span>نتونستم خودداری کنم (ثبت و ریست)</span>
            </button>
          )}
        </div>
      </div>

      {/* ============ لیست سیگارهای امروز (بدون اسکرول، با ارتفاع پویا) ============ */}
      <div className="bg-[#131927] border border-[#1f293d] p-4 rounded-2xl space-y-3">
        <div className="flex items-center justify-between border-b border-[#1f293d] pb-2.5">
          <div className="flex items-center gap-2">
            <History size={16} className="text-amber-400" />
            <h4 className="text-xs font-bold text-white">سیگارهای ثبت‌شده امروز</h4>
          </div>
          <span className="text-[11px] bg-[#182032] text-slate-300 px-2.5 py-0.5 rounded-full font-mono font-bold">
            {todayLogs.length} نخ
          </span>
        </div>

        {/* لیست بدون اسکرول و بدون محدودیت ارتفاع، با فاصله‌ی خودکار */}
        <div className="space-y-2">
          {todayLogs.length === 0 ? (
            <p className="text-[11px] text-slate-500 text-center py-6 border border-dashed border-[#1f293d] rounded-xl">
              هنوز سیگاری ثبت نشده. ادامه بده! 🎉
            </p>
          ) : (
            todayLogs.map((log, index) => {
              const originalIndex = smokedTodayCount - index;
              const timeString = new Date(log.timestamp).toLocaleTimeString('fa-IR', { 
                hour: '2-digit', 
                minute: '2-digit' 
              });

              return (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3 bg-[#182032] border border-[#232f48] rounded-xl text-xs hover:border-blue-500/30 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-[10px] font-mono border border-slate-700">
                      {originalIndex}
                    </span>
                    <span className="text-slate-300 font-medium">ساعت {timeString}</span>
                  </div>

                  {log.wasEarly ? (
                    <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded-md font-medium border border-rose-500/20">
                      زودتر از موعد
                    </span>
                  ) : (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-md font-medium border border-emerald-500/20">
                      طبق برنامه
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== DRAWER جزییات فازها ==================== */}
      {showPhaseDrawer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center">
          <div className="absolute inset-0" onClick={() => setShowPhaseDrawer(false)} />
          <div className="bg-[#131927] border-t border-[#232f48] w-full max-w-md rounded-t-3xl p-5 space-y-4 shadow-2xl relative z-10 animate-in slide-in-from-bottom duration-300 max-h-[80vh] flex flex-col">
            <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto -mt-1 mb-1" />
            <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-blue-400" />
                <h3 className="text-sm font-bold text-white">نقشه راه فازها</h3>
              </div>
              <button onClick={() => setShowPhaseDrawer(false)} className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-[#182032]">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto pl-1 flex-1 py-1 custom-scrollbar">
              {Array.from({ length: totalPhases }).map((_, idx) => {
                const phaseNum = idx + 1;
                const dailyCigs = getDailyAllowedForPhase(phaseNum, config);
                const isCompleted = phaseNum < config.currentPhase;
                const isCurrent = phaseNum === config.currentPhase;

                return (
                  <div 
                    key={phaseNum}
                    className={`flex items-center justify-between p-3 rounded-2xl text-xs border transition ${
                      isCurrent 
                        ? 'bg-blue-600/10 border-blue-500/40 text-blue-300' 
                        : isCompleted 
                        ? 'bg-[#182032]/40 border-transparent text-slate-500' 
                        : 'bg-[#182032] border-[#232f48] text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        isCurrent ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {phaseNum}
                      </span>
                      <span className="font-medium">فاز {phaseNum} (هفته {phaseNum})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span>{dailyCigs} نخ/روز</span>
                      {isCurrent && <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-md font-sans font-bold">فعلی</span>}
                      {isCompleted && <CheckCircle2 size={14} className="text-emerald-400" />}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowPhaseDrawer(false)} className="w-full bg-[#182032] hover:bg-[#232f48] text-slate-200 font-bold py-3 rounded-xl text-xs transition">بستن</button>
          </div>
        </div>
      )}

      {/* مودال راهنما */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-sm w-full p-5 rounded-3xl space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setShowGuide(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
              <X size={16} />
            </button>
            <div className="flex items-center gap-2 text-blue-400 border-b border-[#1f293d] pb-3">
              <Info size={18} />
              <h3 className="text-sm font-bold text-white">نحوه کارکرد سیستم</h3>
            </div>
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed text-right">
              <p>• <strong>کاهش تدریجی:</strong> هر هفته ۱۵٪ از سقف سیگار کم می‌شود.</p>
              <p>• <strong>فواصل هوشمند:</strong> فاصله بر اساس ساعات بیداری تنظیم می‌شود.</p>
              <p>• <strong>تایمر خودداری:</strong> زمان اضافه مقاومت شما به صورت "+" نمایش داده می‌شود.</p>
            </div>
            <button onClick={() => setShowGuide(false)} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs transition">متوجه شدم</button>
          </div>
        </div>
      )}

      {/* دکمه ریست تنظیمات */}
      <button onClick={() => {
          if (confirm('آیا از ریست کامل برنامه اطمینان دارید؟')) {
            localStorage.removeItem('alive_config');
            localStorage.removeItem('alive_next_smoke_target');
            setConfig(null);
          }
        }} className="text-[11px] text-slate-500 flex items-center gap-1 mx-auto pt-1 hover:text-slate-300 transition">
        <RefreshCw size={12} /> راه‌اندازی مجدد تنظیمات
      </button>

    </div>
  );
}