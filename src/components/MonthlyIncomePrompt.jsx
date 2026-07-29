import React, { useState } from 'react';

export function MonthlyIncomePrompt({ onConfirm }) {
  const [isOpen, setIsOpen] = useState(false);
  const [salary, setSalary] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!salary || Number(salary) <= 0) return;
    onConfirm(Number(salary));
    setIsOpen(false);
    setSalary('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 dir-rtl">
      <div className="bg-white dark:bg-[#1E1E20] p-6 rounded-[28px] max-w-sm w-full space-y-4 border border-gray-200 dark:border-[#444746] shadow-xl">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm text-gray-800 dark:text-[#E3E2E6]">ثبت حقوق ماهانه</h3>
          <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <p className="text-xs text-gray-500 dark:text-[#C4C7C5]">
          مبلغ حقوق این ماه را وارد کنید تا به‌صورت خودکار به موجودی اضافه شود.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="number"
            placeholder="مبلغ حقوق (تومان)"
            required
            className="w-full p-3 bg-gray-50 dark:bg-[#1E1E20] border border-gray-200 dark:border-[#444746] rounded-xl text-xs outline-none"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />

          <button
            type="submit"
            className="w-full bg-[#0B57D0] dark:bg-[#A8C7FA] text-white dark:text-[#042EC0] font-medium py-3 rounded-full text-xs transition shadow-xs"
          >
            تأیید و افزودن به موجودی
          </button>
        </form>
      </div>
    </div>
  );
}