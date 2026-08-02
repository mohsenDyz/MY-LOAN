import React from 'react';
import { LayoutDashboard, CreditCard, Activity, User } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
    { id: 'loans', label: 'وام‌ها', icon: CreditCard },
    { id: 'features', label: 'امکانات', icon: Activity },
    { id: 'profile', label: 'پروفایل', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#0d1322] border-t border-[#1f293d] px-4 py-2 z-40 pb-5">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
                isActive 
                  ? 'text-blue-500 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition ${isActive ? 'bg-blue-500/10' : ''}`}>
                <Icon size={20} className={isActive ? 'text-blue-500' : 'text-slate-400'} />
              </div>
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}