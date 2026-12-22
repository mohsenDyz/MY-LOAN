import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, Sun, Moon } from 'lucide-react';
import { ExpressiveShapeBadge, M3_SPRINGS } from './m3/ExpressiveUI';

export default function Header({ userEmail, setActiveTab, theme = 'dark', toggleTheme }) {
  const avatarLetter = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-3 z-40 mb-4">
      <div className="bg-m3-surface-container/90 backdrop-blur-xl px-3.5 py-2.5 rounded-full shadow-[var(--md-sys-shadow-sm)] flex justify-between items-center border border-m3-outline-variant/35">
        {/* لوگو و نام برنامه */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 text-right cursor-pointer group"
        >
          <ExpressiveShapeBadge shape="clover" tone="primary" size={38}>
            <Wallet size={18} />
          </ExpressiveShapeBadge>
          <div>
            <h1 className="text-[14px] font-extrabold text-m3-on-surface tracking-tight leading-tight">
              مدیریت مالی خانواده
            </h1>
            <p className="text-[10px] font-medium text-m3-on-surface-variant">
              وام‌ها، پس‌انداز و بودجه
            </p>
          </div>
        </button>

        {/* اکشن‌ها: تغییر تم + پروفایل */}
        <div className="flex items-center gap-2">
          {toggleTheme && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9, rotate: 18 }}
              transition={M3_SPRINGS.fastSpatial}
              onClick={toggleTheme}
              title={theme === 'dark' ? 'حالت روشن' : 'حالت تیره'}
              aria-label={theme === 'dark' ? 'تغییر به تم روشن' : 'تغییر به تم تیره'}
              className="w-9 h-9 rounded-full bg-m3-surface-high hover:bg-m3-surface-highest text-m3-on-surface-variant hover:text-m3-primary flex items-center justify-center transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.94, borderRadius: 14 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 bg-m3-surface-high hover:bg-m3-surface-highest py-1 pr-1 pl-3 rounded-full transition cursor-pointer"
            title="مشاهده پروفایل و تنظیمات"
          >
            <div className="w-7 h-7 bg-m3-primary text-m3-on-primary rounded-full flex items-center justify-center text-xs font-black">
              {avatarLetter}
            </div>
            <span className="text-xs font-bold text-m3-on-surface">پروفایل</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}