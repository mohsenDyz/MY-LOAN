import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, CreditCard, PiggyBank, Sparkles, User } from 'lucide-react';
import { M3_SPRINGS } from './m3/ExpressiveUI';

const FEATURE_SUB_TABS = new Set([
  'features',
  'quit_smoking',
  'calorie_tracker',
  'loan_calculator',
  'transactions',
]);

export default function BottomNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'خانه', icon: LayoutDashboard },
    { id: 'loans', label: 'وام‌ها', icon: CreditCard },
    { id: 'savings', label: 'صندوق‌ها', icon: PiggyBank },
    { id: 'features', label: 'امکانات', icon: Sparkles },
    { id: 'profile', label: 'پروفایل', icon: User },
  ];

  const resolvedActive = FEATURE_SUB_TABS.has(activeTab) ? 'features' : activeTab;

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed bottom-3 left-0 right-0 z-40 px-3 pointer-events-none"
    >
      <div className="max-w-md mx-auto pointer-events-auto bg-m3-surface-high/92 backdrop-blur-2xl rounded-full p-1.5 shadow-[var(--md-sys-shadow-lg)] border border-m3-outline-variant/40">
        <div className="grid grid-cols-5 items-center gap-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = resolvedActive === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-full cursor-pointer select-none focus:outline-none"
              >
                {isActive && (
                  <motion.span
                    layoutId="m3-bottom-nav-pill"
                    transition={M3_SPRINGS.fastSpatial}
                    className="absolute inset-0 rounded-full bg-m3-primary-container"
                  />
                )}
                <motion.span
                  animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.06 : 1 }}
                  transition={M3_SPRINGS.fastSpatial}
                  className={`relative z-10 flex items-center justify-center ${
                    isActive
                      ? 'text-m3-on-primary-container'
                      : 'text-m3-on-surface-variant'
                  }`}
                >
                  <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
                </motion.span>
                <span
                  className={`relative z-10 text-[10px] mt-0.5 transition-colors ${
                    isActive
                      ? 'text-m3-on-primary-container font-extrabold'
                      : 'text-m3-on-surface-variant font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}