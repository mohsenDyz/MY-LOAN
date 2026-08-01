import React, { useState } from 'react';
import { Info, Plus, ChevronLeft, CheckCircle2, Wallet } from 'lucide-react';

export default function LoanList({ loans = [], handleDeleteLoan, handleToggleInstallment, onOpenAddModal }) {
  const [filter, setFilter] = useState('all'); // all | active | completed
  const [selectedLoanForDetails, setSelectedLoanForDetails] = useState(null);

  // محاسبات کارت‌های آماری بالای صفحه
  const totalOriginal = loans.reduce((acc, l) => acc + (l.totalAmount || 0), 0);
  const totalRemaining = loans.reduce((acc, l) => {
    const paid = l.paidInstallments || 0;
    const remaining = Math.max(0, (l.totalAmount || 0) - (paid * (l.monthlyAmount || 0)));
    return acc + remaining;
  }, 0);
  const activeMonthly = loans.reduce((acc, l) => {
    const isCompleted = (l.paidInstallments || 0) >= (l.installments || 1);
    return isCompleted ? acc : acc + (l.monthlyAmount || 0);
  }, 0);

  const filteredLoans = loans.filter(l => {
    const isCompleted = (l.paidInstallments || 0) >= (l.installments || 1);
    if (filter === 'active') return !isCompleted;
    if (filter === 'completed') return isCompleted;
    return true;
  });

  return (
    <div className="space-y-5 pb-24 relative">
      
      {/* 1. کارت‌های خلاصه وضعیت بالای صفحه */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#111726] border border-[#1d283d] p-3.5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">مانده بدهی کل</span>
            <ActivityIcon size={16} className="text-amber-400" />
          </div>
          <p className="text-base font-extrabold text-amber-400 mt-2" dir="ltr">
            {totalRemaining.toLocaleString('fa-IR')} <span className="text-xs font-normal">تومان</span>
          </p>
        </div>

        <div className="bg-[#111726] border border-[#1d283d] p-3.5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">مجموع اصل وام‌ها</span>
            <Wallet size={16} className="text-blue-400" />
          </div>
          <p className="text-base font-extrabold text-blue-400 mt-2" dir="ltr">
            {totalOriginal.toLocaleString('fa-IR')} <span className="text-xs font-normal">تومان</span>
          </p>
        </div>

        <div className="bg-[#111726] border border-[#1d283d] p-3.5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">اقساط ماهانه فعال</span>
            <CheckCircle2 size={16} className="text-emerald-400" />
          </div>
          <p className="text-base font-extrabold text-emerald-400 mt-2" dir="ltr">
            {activeMonthly.toLocaleString('fa-IR')} <span className="text-xs font-normal">تومان</span>
          </p>
        </div>

        <div className="bg-[#111726] border border-[#1d283d] p-3.5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">وضعیت وام‌ها</span>
            <CheckCircle2 size={16} className="text-slate-300" />
          </div>
          <p className="text-xs font-bold text-slate-200 mt-2">
            {loans.filter(l => (l.paidInstallments||0) < (l.installments||1)).length} فعال / {loans.filter(l => (l.paidInstallments||0) >= (l.installments||1)).length} تسویه
          </p>
        </div>
      </div>

      {/* 2. عنوان و تب‌های فیلتر */}
      <div>
        <h3 className="text-base font-bold text-slate-100 mb-3">
          لیست وام‌های شما ({loans.length})
        </h3>

        <div className="flex bg-[#111726] p-1 rounded-2xl border border-[#1d283d] text-xs">
          <button 
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 rounded-xl transition font-medium ${filter === 'all' ? 'bg-blue-600 text-white shadow' : 'text-slate-400'}`}
          >
            همه ({loans.length})
          </button>
          <button 
            onClick={() => setFilter('active')}
            className={`flex-1 py-2 rounded-xl transition font-medium ${filter === 'active' ? 'bg-blue-600 text-white shadow' : 'text-slate-400'}`}
          >
            در حال پرداخت
          </button>
          <button 
            onClick={() => setFilter('completed')}
            className={`flex-1 py-2 rounded-xl transition font-medium ${filter === 'completed' ? 'bg-blue-600 text-white shadow' : 'text-slate-400'}`}
          >
            تسویه‌شده
          </button>
        </div>
      </div>

      {/* 3. کارت‌های وام‌ها */}
      <div className="space-y-4">
        {filteredLoans.map((loan) => {
          const paid = loan.paidInstallments || 0;
          const totalInst = loan.installments || 1;
          const progress = Math.min(100, Math.round((paid / totalInst) * 100));
          const remainingDebt = Math.max(0, (loan.totalAmount || 0) - (paid * (loan.monthlyAmount || 0)));

          return (
            <div key={loan.id} className="bg-[#111726] border border-[#1d283d] p-4 rounded-3xl space-y-3 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-base text-slate-100">{loan.title}</h4>
                  <p className="text-[11px] text-amber-400 mt-0.5">
                    {loan.installments} قسطه {loan.payDay ? `• سررسید: ${loan.payDay} هر ماه` : ''}
                  </p>
                </div>
              </div>

              {/* نوار پیشرفت */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span>پیشرفت پرداخت:</span>
                  <span dir="ltr">({progress}%) قسط {paid} از {totalInst}</span>
                </div>
                <div className="w-full bg-[#182338] h-2 rounded-full overflow-hidden" dir="ltr">
                  <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* جزئیات مبالغ */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#1d283d]/60 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">مبلغ کل</span>
                  <span className="text-xs font-bold text-slate-200" dir="ltr">{(loan.totalAmount || 0).toLocaleString('fa-IR')}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">قسط ماهانه</span>
                  <span className="text-xs font-bold text-emerald-400" dir="ltr">{(loan.monthlyAmount || 0).toLocaleString('fa-IR')}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">مانده بدهی</span>
                  <span className="text-xs font-bold text-amber-400" dir="ltr">{remainingDebt.toLocaleString('fa-IR')}</span>
                </div>
              </div>

              {/* اکشن‌ها: پرداخت قسط + کم کردن قسط + دکمه جزئیات/اطلاعات */}
              <div className="flex items-center gap-2 pt-2">
                <button 
                  onClick={() => handleToggleInstallment(loan.id, Math.min(totalInst, paid + 1))}
                  className="flex-1 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1 active:scale-95 transition"
                >
                  <Plus size={16} />
                  <span>پرداخت قسط</span>
                </button>

                <button 
                  onClick={() => handleToggleInstallment(loan.id, Math.max(0, paid - 1))}
                  className="bg-[#182338] hover:bg-[#202e4a] border border-[#2a3c5e] text-slate-300 px-3 py-2.5 rounded-2xl text-xs active:scale-95 transition"
                >
                  ۱-
                </button>

                {/* دکمه دایره‌ای اطلاعات (نمایش اقساط) */}
                <button 
                  onClick={() => setSelectedLoanForDetails(loan)}
                  className="bg-[#182338] hover:bg-[#202e4a] border border-[#2a3c5e] text-blue-400 p-2.5 rounded-2xl active:scale-95 transition"
                  title="جزئیات و لیست اقساط"
                >
                  <Info size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. دکمه شناور Floating Action Button (وام جدید +) */}
      <div className="fixed bottom-20 left-5 z-30">
        <button
          onClick={onOpenAddModal}
          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-5 py-3.5 rounded-full shadow-2xl border border-blue-400/30 flex items-center gap-2 font-bold text-sm active:scale-95 transition-all"
        >
          <Plus size={20} />
          <span>وام جدید</span>
        </button>
      </div>

      {/* 5. مدال لیست اقساط وام (وقتی دکمه Info زده شود) */}
      {selectedLoanForDetails && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#111726] border border-[#1d283d] rounded-t-[32px] sm:rounded-3xl w-full max-w-md p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#1d283d] pb-3">
              <h3 className="font-bold text-base text-slate-100">لیست اقساط: {selectedLoanForDetails.title}</h3>
              <button onClick={() => setSelectedLoanForDetails(null)} className="text-slate-400 text-xs bg-[#182338] px-2.5 py-1 rounded-lg">بستن</button>
            </div>

            <div className="space-y-2">
              {Array.from({ length: selectedLoanForDetails.installments || 1 }).map((_, idx) => {
                const isPaid = idx < (selectedLoanForDetails.paidInstallments || 0);
                return (
                  <div key={idx} className={`p-3 rounded-2xl border flex justify-between items-center text-xs ${isPaid ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-[#182338] border-[#2a3c5e] text-slate-300'}`}>
                    <span>قسط شماره {idx + 1}</span>
                    <span className="font-bold">{(selectedLoanForDetails.monthlyAmount || 0).toLocaleString('fa-IR')} تومان</span>
                    <span>{isPaid ? '✓ پرداخت شده' : 'پرداخت نشده'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function ActivityIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>
  );
}