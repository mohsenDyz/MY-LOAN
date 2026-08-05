import React, { useEffect, useState } from 'react';
import OneSignal from 'react-onesignal';
import { Bell, BellOff, Cigarette } from 'lucide-react';

export default function NotificationManager() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [smokeInterval, setSmokeInterval] = useState(120);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initOneSignal = async () => {
      try {
        // بررسی برای جلوگیری از Double Initialization
        if (!OneSignal.initialized) {
          await OneSignal.init({
            appId: "1672c35c-4a55-44eb-9770-1497022c4de3", // کد واقعی OneSignal شما
            allowLocalhostAsSecureOrigin: true,
          });
        }

        if (OneSignal.User && OneSignal.User.PushSubscription) {
          setIsSubscribed(OneSignal.User.PushSubscription.optedIn || false);
        }
      } catch (error) {
        // اگر قبلاً Initialized شده باشد، خطا را نادیده می‌گیرد
        if (!error?.message?.includes('already initialized')) {
          console.error("خطا در اجرا یا لود OneSignal:", error);
        }
      }
    };

    initOneSignal();
  }, []);

  const handleEnableNotifications = async () => {
    try {
      if (!OneSignal) return;
      await OneSignal.Notifications.requestPermission();
      setIsSubscribed(true);
      alert('نوتیفیکیشن‌ها با موفقیت فعال شدند!');
    } catch (error) {
      console.error('خطا در دریافت مجوز نوتیفیکیشن:', error);
    }
  };

  const scheduleSmokeReminder = () => {
    if (typeof window === 'undefined' || !("Notification" in window)) {
      alert('مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند.');
      return;
    }

    if (Notification.permission !== 'granted') {
      alert('لطفاً ابتدا روی دکمه «فعال‌سازی نوتیف» کلیک کنید و مجوز را تایید کنید.');
      return;
    }

    alert(`یادآوری سیگار هر ${smokeInterval} دقیقه یک‌بار فعال شد.`);

    setInterval(() => {
      new Notification("زمان سیگار کشیدن! 🚬", {
        body: "الان وقت سیگار کشیدنه! اگر داری برنامه ترک سیگار رو دنبال می‌کنی، سعی کن یکم دیگه به تعویق بندازیش 💪",
        icon: "/pwa-192x192.png"
      });
    }, smokeInterval * 60 * 1000);
  };

  return (
    <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4 text-white my-4">
      <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
        <div className="flex items-center gap-2">
          <Bell className="text-amber-400" size={20} />
          <h3 className="text-sm font-bold">تنظیمات نوتیفیکیشن و یادآوری‌ها</h3>
        </div>
        <button
          onClick={handleEnableNotifications}
          className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition ${
            isSubscribed 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
          }`}
        >
          {isSubscribed ? <Bell size={14} /> : <BellOff size={14} />}
          <span>{isSubscribed ? 'فعال شد' : 'فعال‌سازی نوتیف'}</span>
        </button>
      </div>

      <div className="bg-[#182032] border border-[#232f48] p-4 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Cigarette size={18} className="text-rose-400" />
          <span>یادآوری نوبت سیگار</span>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400 shrink-0">فاصله زمانی (دقیقه):</label>
          <input 
            type="number" 
            value={smokeInterval} 
            onChange={(e) => setSmokeInterval(Number(e.target.value))}
            className="w-20 bg-[#101728] border border-[#232f48] p-2 rounded-xl text-xs font-mono text-center text-white outline-none focus:border-blue-500"
          />
          <button
            onClick={scheduleSmokeReminder}
            className="flex-1 bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white text-xs py-2 rounded-xl font-bold transition shadow-md shadow-rose-600/20"
          >
            تنظیم هشدار سیگار
          </button>
        </div>
      </div>
    </div>
  );
}