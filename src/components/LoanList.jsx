import React, { useState, useEffect } from 'react';
import { Info, Plus, ChevronLeft, CheckCircle2, Wallet } from 'lucide-react';

export default function LoanList({ loans = [], handleDeleteLoan, handleToggleInstallment, onOpenAddModal }) {
  const [filter, setFilter] = useState('active'); // all | active | completed
  const [selectedLoanForDetails, setSelectedLoanForDetails] = useState(null);

  // ============================================================
  // بخش جدید: درخواست مجوز و سیستم نوتیفیکیشن هوشمند
  // ============================================================
  useEffect(() => {
    // 1. درخواست مجوز نوتیفیکیشن از کاربر در اولین بار
    if ("Notification" in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // 2. بررسی و ارسال نوتیفیکیشن سررسید اقساط
    if (!loans || loans.length === 0) return;

    const today = new Date();
    const currentDay = today.getDate(); // روز فعلی ماه

    loans.forEach(loan => {
      const paid = loan.paidInstallments || 0;
      const total = loan.installments || 0;

      // اگر هنوز اقساطی باقی مانده باشد و روز سررسید (payDay) تعیین شده باشد
      if (paid < total && loan.payDay) {
        const daysLeft = loan.payDay - currentDay;

        // بررسی موعد (۳ روز قبل، ۱ روز قبل یا خود روز سررسید)
        if (daysLeft === 3 || daysLeft === 1 || daysLeft === 0) {
          // ایجاد یک کلید منحصربه‌فرد برای این وام، این ماه و این بازه زمانی
          const notificationKey = `loan_notif_${loan.id}_${today.getMonth()}_${daysLeft}`;
          const alreadyNotified = localStorage.getItem(notificationKey);

          if (!alreadyNotified && "Notification" in window && Notification.permission === 'granted') {
            let messageText = "";
            if (daysLeft === 0) {
              messageText = `امروز موعد پرداخت قسط ${loan.title} به مبلغ ${Number(loan.monthlyAmount).toLocaleString('fa-IR')} تومان است! 💳`;
            } else {
              messageText = `${daysLeft} روز تا سررسید قسط ${loan.title} باقی مانده است. ⏳`;
            }

            new Notification(`یادآوری قسط وام: ${loan.title}`, {
              body: messageText,
              icon: "/pwa-192x192.png" // مطمئن شوید این آیکون در پوشه public شما وجود دارد
            });

            // ثبت جلوگیری از ارسال مجدد در همان روز
            localStorage.setItem(notificationKey, 'true');
          }
        }
      }
    });
  }, [loans]);
  // ============================================================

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
          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white mb-5 px-5 py-3.5 rounded-full shadow-2xl border border-blue-400/30 flex items-center gap-2 font-bold text-sm active:scale-95 transition-all"
        >
          <Plus size={20} />
          <span>وام جدید</span>
        </button>
      </div>

      {/* 5. مدال لیست اقساط و جزئیات وام */}
{selectedLoanForDetails && (
  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="bg-[#111726] border border-[#1d283d] rounded-t-[32px] sm:rounded-3xl w-full max-w-md p-5 space-y-4 max-h-[85vh] overflow-y-auto">
      
      {/* هدر مدال */}
      <div className="flex justify-between items-center border-b border-[#1d283d] pb-3">
        <h3 className="font-bold text-base text-slate-100">جزئیات وام: {selectedLoanForDetails.title}</h3>
        <button 
          onClick={() => setSelectedLoanForDetails(null)} 
          className="text-slate-400 text-xs bg-[#182338] hover:bg-[#202f4c] px-2.5 py-1 rounded-lg transition"
        >
          بستن
        </button>
      </div>

      {/* خلاصه وضعیت مالی و محاسبات وام */}
      {(() => {
        const total = Number(selectedLoanForDetails.totalAmount) || 0;
        const paidCount = selectedLoanForDetails.paidInstallments || 0;
        const monthly = Number(selectedLoanForDetails.monthlyAmount) || 0;
        const paidAmount = paidCount * monthly;
        const remainingAmount = Math.max(0, total - paidAmount);
        const totalCount = Number(selectedLoanForDetails.installments) || 1;
        const progressPercent = Math.min(100, Math.round((paidCount / totalCount) * 100));

        return (
          <div className="bg-[#182338] border border-[#2a3c5e] rounded-2xl p-3.5 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-slate-400 block mb-1">مبلغ کل</span>
                <span className="font-bold text-slate-200">{total.toLocaleString('fa-IR')}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">پرداخت شده</span>
                <span className="font-bold text-emerald-400">{paidAmount.toLocaleString('fa-IR')}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">مانده</span>
                <span className="font-bold text-rose-400">{remainingAmount.toLocaleString('fa-IR')}</span>
              </div>
            </div>

            {/* نوار پیشرفت */}
            <div className="w-full bg-[#111726] rounded-full h-2 overflow-hidden border border-[#2a3c5e]">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>پیشرفت تسویه</span>
              <span>{progressPercent.toLocaleString('fa-IR')}٪</span>
            </div>
          </div>
        );
      })()}

      {/* نمایش یادداشت (در صورت وجود) */}
      {selectedLoanForDetails.note && (
        <div className="bg-[#182338]/50 border border-[#2a3c5e]/50 p-3 rounded-xl">
          <span className="text-[11px] font-semibold text-slate-400 block mb-1">📝 یادداشت:</span>
          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{selectedLoanForDetails.note}</p>
        </div>
      )}

      {/* لیست اقساط */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-400 mb-1">اقساط</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {Array.from({ length: selectedLoanForDetails.installments || 1 }).map((_, idx) => {
            const isPaid = idx < (selectedLoanForDetails.paidInstallments || 0);
            return (
              <div 
                key={idx} 
                className={`p-3 rounded-2xl border flex justify-between items-center text-xs ${
                  isPaid 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-[#182338] border-[#2a3c5e] text-slate-300'
                }`}
              >
                <div>
                  <span className="block font-medium">قسط شماره {idx + 1}</span>
                  {/* نمایش تاریخ پرداخت یا روز سررسید */}
                  <span className="text-[10px] opacity-75">
                    {isPaid 
                      ? `پرداخت شده` 
                      : (selectedLoanForDetails.payDay ? `سررسید: ${selectedLoanForDetails.payDay} هر ماه` : '')
                    }
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="font-bold">{(selectedLoanForDetails.monthlyAmount || 0).toLocaleString('fa-IR')} تومان</span>
                  <span className="text-[11px] opacity-90">{isPaid ? '✓' : ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* دکمه حذف کامل وام */}
<div className="pt-2 border-t border-[#1d283d] flex justify-between items-center">
  <button
    onClick={() => {
      if (window.confirm("آیا از حذف کامل این وام مطمئن هستید؟")) {
        handleDeleteLoan(selectedLoanForDetails.id);
        setSelectedLoanForDetails(null); // بستن مدال بعد از حذف
      }
    }}
    className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
  >
    🗑️ حذف کامل این وام
  </button>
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