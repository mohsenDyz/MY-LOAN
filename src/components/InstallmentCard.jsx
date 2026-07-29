import React from 'react';

export function InstallmentCard({ installment, onTogglePaid }) {
  if (!installment) return null;

  const amount = Number(installment.amount || 0);

  return (
    <div className="p-3.5 bg-white dark:bg-[#1E1E20] rounded-[20px] border border-gray-200/80 dark:border-[#444746] flex justify-between items-center text-xs shadow-xs transition-colors dir-rtl">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl flex items-center justify-center ${
          installment.isPaid 
            ? 'bg-[#E6F4EA] dark:bg-[#0F3818] text-[#137333] dark:text-[#C4EDD0]' 
            : 'bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF]'
        }`}>
          <span className="material-symbols-outlined text-base">
            {installment.isPaid ? 'check_circle' : 'schedule'}
          </span>
        </div>
        <div>
          <p className="font-bold text-gray-800 dark:text-[#E3E2E6]">{installment.loanTitle}</p>
          <p className="text-[10px] text-gray-500 dark:text-[#C4C7C5] mt-0.5">
            قسط {installment.installmentIndex || 1} • {amount.toLocaleString('fa-IR')} تومان
          </p>
        </div>
      </div>

      <button
        onClick={() => onTogglePaid && onTogglePaid(installment.id)}
        className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-all ${
          installment.isPaid
            ? 'bg-[#E6F4EA] dark:bg-[#0F3818] text-[#137333] dark:text-[#C4EDD0]'
            : 'bg-[#0B57D0] dark:bg-[#A8C7FA] text-white dark:text-[#042EC0] shadow-xs active:scale-95'
        }`}
      >
        {installment.isPaid ? 'پرداخت شده' : 'پرداخت قسط'}
      </button>
    </div>
  );
}