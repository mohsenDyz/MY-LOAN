import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, PlusCircle } from 'lucide-react';
import { M3_SPRINGS } from './m3/ExpressiveUI';

export default function Navbar({ activeTab, setActiveTab }) {
  const items = [
    { id: 'dashboard', label: 'اقساط من', icon: LayoutDashboard },
    { id: 'add', label: 'افزودن وام', icon: PlusCircle },
  ];

  return (
    <nav className="fixed bottom-3 left-0 right-0 z-50 px-4 pointer-events-none" dir="rtl">
      <div className="max-w-md mx-auto pointer-events-auto bg-m3-surface-high/92 backdrop-blur-2xl rounded-full p-1.5 shadow-[var(--md-sys-shadow-lg)] border border-m3-outline-variant/40">
        <div className="grid grid-cols-2 gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="relative flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-extrabold cursor-pointer"
              >
                {isActive && (
                  <motion.span
                    layoutId="m3-mini-navbar-pill"
                    transition={M3_SPRINGS.fastSpatial}
                    className="absolute inset-0 rounded-full bg-m3-primary-container"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-2 ${
                    isActive
                      ? 'text-m3-on-primary-container'
                      : 'text-m3-on-surface-variant'
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}