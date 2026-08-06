import React, { useEffect, useState, useRef } from 'react';
import OneSignal from 'react-onesignal';
import { Bell, BellOff, Cigarette, Power } from 'lucide-react';

export default function NotificationManager() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isReminderActive, setIsReminderActive] = useState(false);
  const [calculatedInterval, setCalculatedInterval] = useState(null); // مقدار اولیه خالی تا زمان خواندن واقعی
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  const timerRef = useRef(null);

  // تابع همگام‌سازی زمان سیگار از داده‌های ثبت‌شده
  const syncSmokingInterval = () => {
    // ۱. بررسی کلیدهای مختلف احتمالی ذخیره‌سازی
    const savedQuitData = localStorage.getItem('quit_smoking_data') || localStorage.getItem('quitSmokingData');
    
    if (savedQuitData) {
      try {
        const parsed = JSON.parse(savedQuitData);
        // خواندن فاصله زمانی (به دقیقه) بر اساس ساختار داده ترک سیگار
        const interval = parsed.intervalMinutes || parsed.interval || parsed.minutesBetweenCigarettes;
        if (interval && Number(interval) > 0) {
          setCalculatedInterval(Number(interval));
          return Number(interval);
        }
      } catch (e) {
        console.error("خطا در خواندن داده‌های ترک سیگار", e);
      }
    }
    
    // اگر هیچ تایمی ست نشده بود، به عنوان fallback رو ۴۰ دقیقه قرار می‌گیرد
    setCalculatedInterval(40);
    return 40;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // بررسی iOS و PWA
    const ua = window.navigator.userAgent;
    const iosDevice = !!ua.match(/iPad|iPhone|iPod/i);
    const standaloneMode = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

    setIsIOS(iosDevice);
    setIsStandalone(!!standaloneMode);

    // همگام‌سازی زمان
    syncSmokingInterval();

    // وضعیت فعال/غیرفعال بودن یادآوری
    const savedReminderStatus = localStorage.getItem('smoke_reminder_active');
    if (savedReminderStatus === 'true') {
      setIsReminderActive(true);
    }

    // مقداردهی OneSignal
    const initOneSignal = async () => {
      try {
        if (!OneSignal.initialized) {
          await OneSignal.init({
            appId: "1672c35c-4a55-44eb-9770-1497022c4de3",
            allowLocalhostAsSecureOrigin: true,
          });
        }

        if (OneSignal.User && OneSignal.User.PushSubscription) {
          setIsSubscribed(OneSignal.User.PushSubscription.optedIn || false);
        }
      } catch (error) {
        if (!error?.message?.includes('already initialized')) {
          console.error("خطا در اجرا یا لود OneSignal:", error);
        }
      }
    };

    initOneSignal();
  }, []);

  // مدیریت تایمر ارسال نوتیفیکیشن بر اساس زمان واقعی برنامه ترک سیگار
  useEffect(() => {
    if (isReminderActive) {
      // دریافت دقیق‌ترین و آخرین زمان ثبت‌شده
      const activeInterval = syncSmokingInterval();

      timerRef.current = setInterval(() => {
        if ("Notification" in window && Notification.permission === 'granted') {
          new Notification("زمان سیگار کشیدن! 🚬", {
            body: "نوبت بعدی سیگار شما طبق برنامه رسید. اگر می‌تونی چند دقیقه دیگه هم به تعویق بندازش! 💪",
            icon: "/pwa-192x192.png"
          });
        }
      }, activeInterval * 60 * 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isReminderActive]);

  // درخواست دسترسی
  const handleEnableNotifications = async () => {
    try {
      if (typeof window === 'undefined') return;

      if (isIOS && !isStandalone) {
        alert('در آیفون/سافاری، ابتدا برنامه را از منوی Share به صفحه اصلی (Add to Home Screen) اضافه کنید و از آنجا باز کنید.');
        return;
      }

      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setIsSubscribed(true);
          if (OneSignal.Notifications) {
            await OneSignal.Notifications.requestPermission();
          }
          alert('دسترسی نوتیفیکیشن فعال شد!');
          return;
        }
      }

      if (OneSignal.Notifications) {
        await OneSignal.Notifications.requestPermission();
        setIsSubscribed(true);
        alert('نوتیفیکیشن‌ها فعال شدند!');
      }
    } catch (error) {
      console.error('خطا در دریافت مجوز:', error);
    }
  };

  // روشن / قطع کردن یادآوری
  const toggleSmokeReminder = () => {
    if (typeof window === 'undefined' || !("Notification" in window)) {
      alert('مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند.');
      return;
    }

    if (!isReminderActive && Notification.permission !== 'granted') {
      alert('لطفاً ابتدا روی دکمه «فعال‌سازی نوتیف» کلیک کنید و مجوز را تایید کنید.');
      return;
    }

    const nextState = !isReminderActive;
    setIsReminderActive(nextState);
    localStorage.setItem('smoke_reminder_active', String(nextState));

    if (nextState) {
      alert('یادآوری سیگار طبق برنامه زمان‌بندی شما فعال شد.');
    } else {
      alert('یادآوری سیگار خاموش شد.');
    }
  };

  return (
    <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4 text-white my-4">
      {/* هدر تنظیمات */}
      <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
        <div className="flex items-center gap-2">
          <Bell className="text-amber-400" size={20} />
          <h3 className="text-sm font-bold">تنظیمات نوتیفیکیشن</h3>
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
          <span>{isSubscribed ? 'مجوز تایید شد' : 'فعال‌سازی نوتیف'}</span>
        </button>
      </div>

      {/* بنر راهنمای iOS */}
      {isIOS && !isStandalone && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-[11px] text-amber-300 leading-relaxed">
          💡 <b>کاربر آیفون:</b> برای دریافت نوتیفیکیشن، ابتدا از دکمه Share مرورگر گزینه <b>Add to Home Screen</b> را بزنید.
        </div>
      )}

      {/* بخش سوئیچ هوشمند و کاملاً ساده برای کاربر */}
      <div className="bg-[#182032] border border-[#232f48] p-4 rounded-2xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <Cigarette size={18} className="text-rose-400" />
            <span>یادآوری نوبت سیگار</span>
          </div>
          <p className="text-[11px] text-slate-400">
            ارسال خودکار نوتیفیکیشن بر اساس برنامه ترک سیگار شما
          </p>
        </div>

        <button
          onClick={toggleSmokeReminder}
          className={`text-xs py-2.5 px-4 rounded-xl font-bold transition flex items-center gap-2 shadow-md shrink-0 ${
            isReminderActive 
              ? 'bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600/30' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
          }`}
        >
          <Power size={14} />
          <span>{isReminderActive ? 'قطع یادآوری' : 'روشن کردن'}</span>
        </button>
      </div>
    </div>
  );
}