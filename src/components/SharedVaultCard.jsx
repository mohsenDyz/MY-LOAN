import React from 'react';

export function SharedVaultCard({ vault }) {
  if (!vault) return null;

  const current = Number(vault.currentAmount || 0);
  const target = Number(vault.targetAmount || 0);
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

  return (
    <div className="p-4 bg-white dark:bg-[#1E1E20] rounded-[20px] border border-gray-200/80 dark:border-[#444746] space-y-2.5 shadow-xs transition-colors dir-rtl">
      {/* Title & Amount Header */}
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-base text-blue-600 dark:text-[#A8C7FA]">
            {vault.icon || 'savings'}
          </span>
          <span className="font-bold text-gray-800 dark:text-[#E3E2E6]">{vault.title}</span>
        </div>
        
        <div className="text-left">
          <span className="font-bold text-gray-900 dark:text-white">
            {current.toLocaleString('fa-IR')}
          </span>
          <span className="text-[10px] text-gray-500 dark:text-gray-400 mr-1">تومان</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-100 dark:bg-[#282A2C] rounded-full h-2 overflow-hidden">
        <div 
          className="bg-[#0B57D0] dark:bg-[#A8C7FA] h-full rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${pct}%` }} 
        />
      </div>

      {/* Target & Percentage Footer */}
      {target > 0 && (
        <div className="flex justify-between items-center text-[10px] text-gray-500 dark:text-[#C4C7C5]">
          <span>هدف: {target.toLocaleString('fa-IR')} تومان</span>
          <span className="font-mono font-bold text-blue-600 dark:text-[#A8C7FA]">{pct}%</span>
        </div>
      )}
    </div>
  );
}