import React, { useEffect, useState, useRef } from 'react';
import OneSignal from 'react-onesignal';
import { Bell, BellOff, Cigarette } from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveShapeBadge,
  ExpressiveSwitch,
} from './m3/ExpressiveUI';

export default function NotificationManager() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isReminderActive, setIsReminderActive] = useState(false);
  const [calculatedInterval, setCalculatedInterval] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  const timerRef = useRef(null);

  const syncSmokingInterval = () => {
    const savedQuitData =
      localStorage.getItem('quit_smoking_data') ||
      localStorage.getItem('quitSmokingData');

    if (savedQuitData) {
      try {
        const parsed = JSON.parse(savedQuitData);
        const interval =
          parsed.intervalMinutes || parsed.interval || parsed.minutesBetweenCigarettes;
        if (interval && Number(interval) > 0) {
          setCalculatedInterval(Number(interval));
          return Number(interval);
        }
      } catch (e) {
        console.error('خطا در خواندن داده‌های ترک سیگار', e);
      }
    }

    setCalculatedInterval(40);
    return 40;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = window.navigator.userAgent;
    const iosDevice = !!ua.match(/iPad|iPhone|iPod/i);
    const standaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone;

    setIsIOS(iosDevice);
    setIsStandalone(!!standaloneMode);

    syncSmokingInterval();

    const savedReminderStatus = localStorage.getItem('smoke_reminder_active');
    if (savedReminderStatus === 'true') {
      setIsReminderActive(true);
    }

    const initOneSignal = async () => {
      try {
        if (!OneSignal.initialized) {
          await OneSignal.init({
            appId: '1672c35c-4a55-44eb-9770-1497022c4de3',
            allowLocalhostAsSecureOrigin: true,
          });
        }

        if (OneSignal.User && OneSignal.User.PushSubscription) {
          setIsSubscribed(OneSignal.User.PushSubscription.optedIn || false);
        }
      } catch (error) {
        if (!error?.message?.includes('already initialized')) {
          console.error('خطا در اجرا یا لود OneSignal:', error);
        }
      }
    };

    initOneSignal();
  }, []);

  useEffect(() => {
    if (isReminderActive) {
      const activeInterval = syncSmokingInterval();

      timerRef.current = setInterval(() => {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('زمان سیگار کشیدن! 🚬', {
            body: 'نوبت بعدی سیگار شما طبق برنامه رسید. اگر می‌تونی چند دقیقه دیگه هم به تعویق بندازش! 💪',
            icon: '/pwa-192x192.png',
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

  const handleEnableNotifications = async () => {
    try {
      if (typeof window === 'undefined') return;

      if (isIOS && !isStandalone) {
        alert(
          'در آیفون/سافاری، ابتدا برنامه را از منوی Share به صفحه اصلی (Add to Home Screen) اضافه کنید و از آنجا باز کنید.'
        );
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

  const toggleSmokeReminder = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند.');
      return;
    }

    if (!isReminderActive && Notification.permission !== 'granted') {
      alert(
        'لطفاً ابتدا روی دکمه «فعال‌سازی نوتیف» کلیک کنید و مجوز را تایید کنید.'
      );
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
    <div className="bg-m3-surface-container border border-m3-outline-variant/30 p-5 rounded-[30px] space-y-4 text-right">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-m3-outline-variant/40">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="scallop" tone="tertiary" size={40}>
            <Bell size={18} />
          </ExpressiveShapeBadge>
          <div>
            <h3 className="text-sm font-extrabold text-m3-on-surface">
              تنظیمات اعلان‌ها
            </h3>
            <p className="text-[11px] text-m3-on-surface-variant">
              یادآوری اقساط و برنامه‌ها
            </p>
          </div>
        </div>

        <ExpressiveButton
          variant={isSubscribed ? 'secondary' : 'tertiary'}
          size="xs"
          onClick={handleEnableNotifications}
        >
          {isSubscribed ? <Bell size={13} /> : <BellOff size={13} />}
          <span>{isSubscribed ? 'فعال است' : 'فعال‌سازی'}</span>
        </ExpressiveButton>
      </div>

      {isIOS && !isStandalone && (
        <div className="bg-m3-tertiary-container/70 text-m3-on-tertiary-container p-3.5 rounded-[20px] text-[11px] leading-relaxed">
          <b>کاربر آیفون:</b> برای دریافت نوتیفیکیشن، ابتدا از دکمه Share مرورگر گزینه{' '}
          <b>Add to Home Screen</b> را بزنید.
        </div>
      )}

      <div className="bg-m3-surface-high p-4 rounded-[22px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <ExpressiveShapeBadge shape="squircle" tone="error" size={38}>
            <Cigarette size={17} />
          </ExpressiveShapeBadge>
          <div className="min-w-0">
            <span className="text-xs font-extrabold text-m3-on-surface block">
              یادآوری نوبت سیگار
            </span>
            <p className="text-[11px] text-m3-on-surface-variant mt-0.5 leading-snug">
              ارسال خودکار طبق برنامه ترک سیگار
              {calculatedInterval
                ? ` (هر ${calculatedInterval.toLocaleString('fa-IR')} دقیقه)`
                : ''}
            </p>
          </div>
        </div>

        <ExpressiveSwitch
          checked={isReminderActive}
          onChange={toggleSmokeReminder}
          label="یادآوری نوبت سیگار"
        />
      </div>
    </div>
  );
}