import React, { useState, useEffect } from 'react';
import { getLoans, toggleInstallmentStatus } from '../utils/storage';

export default function Dashboard({ onSelectLoan }) {
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    setLoans(getLoans());
  }, []);

  // محاسبه خلاصه آمارها
  let totalRemainingAmount = 0;
  let currentMonthPendingCount = 0;
  const allPendingInstallments = [];

  loans.forEach((loan) => {
    loan.installments.forEach((inst) => {
      if (inst.status === 'PENDING') {
        totalRemainingAmount += inst.amount;
        allPendingInstallments.push({ ...inst, loanTitle: loan.title, loanId: loan.id });
      }
    });
  });

  // مرتب‌سازی اقساط بر اساس نزدیک‌ترین تاریخ سررسید
  allPendingInstallments.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const handleToggle = (loanId, instId) => {
    const updated = toggleInstallmentStatus(loanId, instId);
    setLoans(updated);
  };

  return (
    <div className="max-w-md mx-auto p-4 dir-rtl text-right space-y-5">
      {/* کارت خلاصه کل */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-5 rounded-2xl shadow-lg">
        <p className="text-indigo-100 text-xs font-medium mb-1">مجموع اقساط باقی‌مانده</p>
        <h1 className="text-2xl font-extrabold mb-3">
          {totalRemainingAmount.toLocaleString('fa-IR')} <span className="text-sm font-normal">تومان</span>
        </h1>
        <div className="flex justify-between items-center text-xs bg-white/10 p-2.5 rounded-xl backdrop-blur-sm">
          <span>وام‌های فعال: {loans.length} مورد</span>
          <span>اقساط معوق/در انتظار: {allPendingInstallments.length} قسط</span>
        </div>
      </div>

      {/* اقساط پیش‌رو (نزدیک‌ترین سررسیدها) */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">اقساط پیش‌رو (سررسیدهای نزدیک)</h3>
        {allPendingInstallments.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-200 p-6 rounded-2xl text-center text-gray-400 text-sm">
            هیچ قسط پرداختی پیش‌رویی ندارید! 🎉
          </div>
        ) : (
          <div className="space-y-2.5">
            {allPendingInstallments.slice(0, 4).map((inst) => (
              <div key={inst.id} className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">{inst.loanTitle}</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    قسط {inst.installmentNumber} • سررسید: {inst.dueDate}
                  </p>
                  <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                    {inst.amount.toLocaleString('fa-IR')} تومان
                  </p>
                </div>
                <button
                  onClick={() => handleToggle(inst.loanId, inst.id)}
                  className="bg-indigo-50 text-indigo-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-indigo-600 hover:text-white transition"
                >
                  ثبت پرداخت
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* لیست وام‌های فعال */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">لیست وام‌ها</h3>
        <div className="space-y-3">
          {loans.map((loan) => {
            const paidCount = loan.installments.filter((i) => i.status === 'PAID').length;
            const progressPercent = Math.round((paidCount / loan.totalCount) * 100);

            return (
              <div
                key={loan.id}
                onClick={() => onSelectLoan(loan)}
                className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm cursor-pointer hover:border-indigo-200 transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-gray-800">{loan.title}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">
                      هر قسط: {loan.installmentAmount.toLocaleString('fa-IR')} تومان
                    </p>
                  </div>
                  <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                    {paidCount} از {loan.totalCount}
                  </span>
                </div>

                {/* نوار پیشرفت */}
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden mt-3">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}