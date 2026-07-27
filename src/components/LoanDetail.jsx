import React, { useState } from 'react';
import { toggleInstallmentStatus } from '../utils/storage';

export default function LoanDetail({ loan, onBack, onUpdate }) {
  const [currentLoan, setCurrentLoan] = useState(loan);
  const [copied, setCopied] = useState(false);

  // تغییر وضعیت پرداخت یک قسط
  const handleToggle = (instId) => {
    const updatedLoans = toggleInstallmentStatus(currentLoan.id, instId);
    const updated = updatedLoans.find((l) => l.id === currentLoan.id);
    setCurrentLoan(updated);
    if (onUpdate) onUpdate();
  };

  // کپی سریع کد یکتای تسهیلات
  const handleCopyCode = () => {
    if (currentLoan.loanCode) {
      navigator.clipboard.writeText(currentLoan.loanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const paidCount = currentLoan.installments.filter((i) => i.status === 'PAID').length;
  const progressPercent = Math.round((paidCount / currentLoan.totalCount) * 100);

  return (
    <div className="max-w-md mx-auto p-4 dir-rtl text-right space-y-4 pb-20">
      {/* دکمه بازگشت */}
      <button
        onClick={onBack}
        className="text-sm font-bold text-indigo-600 flex items-center gap-1 hover:underline"
      >
        ➔ بازگشت به داشبورد
      </button>

      {/* هدر جزئیات وام */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{currentLoan.title}</h2>
            <p className="text-xs text-gray-400 mt-1">
              مبلغ هر قسط: {currentLoan.installmentAmount.toLocaleString('fa-IR')} تومان
            </p>
          </div>
          <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
            {progressPercent}٪ تسویه شده
          </span>
        </div>

        {/* کد یکتای تسهیلات (با قابلیت کپی سریع) */}
        {currentLoan.loanCode && (
          <div className="bg-gray-50 p-3 rounded-xl flex items-center justify-between border border-gray-100">
            <div>
              <span className="text-xs text-gray-400 block">شماره تسهیلات / کد پرداخت:</span>
              <span className="font-mono font-bold text-sm text-gray-700">{currentLoan.loanCode}</span>
            </div>
            <button
              onClick={handleCopyCode}
              className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-gray-100"
            >
              {copied ? 'کپی شد! ✓' : 'کپی کد'}
            </button>
          </div>
        )}

        {/* یادداشت */}
        {currentLoan.note && (
          <p className="text-xs text-gray-500 bg-amber-50/60 p-2.5 rounded-lg border border-amber-100/50">
            💡 {currentLoan.note}
          </p>
        )}
      </div>

      {/* جدول/لیست تمام اقساط */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">جدول اقساط ({paidCount} از {currentLoan.totalCount})</h3>
        <div className="space-y-2">
          {currentLoan.installments.map((inst) => {
            const isPaid = inst.status === 'PAID';
            return (
              <div
                key={inst.id}
                className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                  isPaid ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-gray-100 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    isPaid ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {inst.installmentNumber}
                  </span>
                  <div>
                    <p className={`text-sm font-semibold ${isPaid ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {inst.amount.toLocaleString('fa-IR')} تومان
                    </p>
                    <p className="text-xs text-gray-400">سررسید: {inst.dueDate}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleToggle(inst.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
                  }`}
                >
                  {isPaid ? 'پرداخت شده ✓' : 'ثبت پرداخت'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}