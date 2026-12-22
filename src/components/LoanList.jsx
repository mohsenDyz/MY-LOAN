import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Info,
  Plus,
  Minus,
  CheckCircle2,
  Wallet,
  CreditCard,
  TrendingDown,
  Trash2,
  CalendarClock,
  Sparkles,
} from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveProgressBar,
  ExpressiveSegmentedTabs,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

export default function LoanList({
  loans = [],
  handleDeleteLoan,
  handleToggleInstallment,
  onOpenAddModal,
}) {
  const [filter, setFilter] = useState('active');
  const [selectedLoanForDetails, setSelectedLoanForDetails] = useState(null);

  // درخواست مجوز و سیستم نوتیفیکیشن سررسید اقساط
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    if (!loans || loans.length === 0) return;

    const today = new Date();
    const currentDay = today.getDate();

    loans.forEach((loan) => {
      const paid = loan.paidInstallments || 0;
      const total = loan.installments || 0;

      if (paid < total && loan.payDay) {
        const daysLeft = loan.payDay - currentDay;

        if (daysLeft === 3 || daysLeft === 1 || daysLeft === 0) {
          const notificationKey = `loan_notif_${loan.id}_${today.getMonth()}_${daysLeft}`;
          const alreadyNotified = localStorage.getItem(notificationKey);

          if (
            !alreadyNotified &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            const messageText =
              daysLeft === 0
                ? `امروز موعد پرداخت قسط ${loan.title} به مبلغ ${Number(
                    loan.monthlyAmount
                  ).toLocaleString('fa-IR')} تومان است! 💳`
                : `${daysLeft} روز تا سررسید قسط ${loan.title} باقی مانده است. ⏳`;

            new Notification(`یادآوری قسط وام: ${loan.title}`, {
              body: messageText,
              icon: '/pwa-192x192.png',
            });

            localStorage.setItem(notificationKey, 'true');
          }
        }
      }
    });
  }, [loans]);

  const totalOriginal = loans.reduce((acc, l) => acc + (l.totalAmount || 0), 0);
  const totalRemaining = loans.reduce((acc, l) => {
    const paid = l.paidInstallments || 0;
    const remaining = Math.max(0, (l.totalAmount || 0) - paid * (l.monthlyAmount || 0));
    return acc + remaining;
  }, 0);
  const activeMonthly = loans.reduce((acc, l) => {
    const isCompleted = (l.paidInstallments || 0) >= (l.installments || 1);
    return isCompleted ? acc : acc + (l.monthlyAmount || 0);
  }, 0);

  const activeCount = loans.filter(
    (l) => (l.paidInstallments || 0) < (l.installments || 1)
  ).length;
  const completedCount = loans.filter(
    (l) => (l.paidInstallments || 0) >= (l.installments || 1)
  ).length;

  const filteredLoans = loans.filter((l) => {
    const isCompleted = (l.paidInstallments || 0) >= (l.installments || 1);
    if (filter === 'active') return !isCompleted;
    if (filter === 'completed') return isCompleted;
    return true;
  });

  return (
    <div className="space-y-5 pb-20 relative">
      {/* کارت‌های آماری تونال Material 3 Expressive */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-m3-tertiary-container/75 text-m3-on-tertiary-container p-4 rounded-[26px] flex flex-col justify-between min-h-[104px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold opacity-85">مانده بدهی کل</span>
            <TrendingDown size={17} />
          </div>
          <p className="text-lg font-black m3-num mt-2" dir="ltr">
            {totalRemaining.toLocaleString('fa-IR')}{' '}
            <span className="text-[10px] font-semibold opacity-80">تومان</span>
          </p>
        </div>

        <div className="bg-m3-primary-container/75 text-m3-on-primary-container p-4 rounded-[26px] flex flex-col justify-between min-h-[104px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold opacity-85">مجموع کل وام‌ها</span>
            <Wallet size={17} />
          </div>
          <p className="text-lg font-black m3-num mt-2" dir="ltr">
            {totalOriginal.toLocaleString('fa-IR')}{' '}
            <span className="text-[10px] font-semibold opacity-80">تومان</span>
          </p>
        </div>

        <div className="bg-m3-secondary-container/75 text-m3-on-secondary-container p-4 rounded-[26px] flex flex-col justify-between min-h-[100px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold opacity-85">قسط ماهانه فعال</span>
            <CalendarClock size={17} />
          </div>
          <p className="text-lg font-black m3-num mt-2" dir="ltr">
            {activeMonthly.toLocaleString('fa-IR')}{' '}
            <span className="text-[10px] font-semibold opacity-80">تومان</span>
          </p>
        </div>

        <div className="bg-m3-surface-container p-4 rounded-[26px] flex flex-col justify-between min-h-[100px] border border-m3-outline-variant/30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-m3-on-surface-variant">
              وضعیت وام‌ها
            </span>
            <CheckCircle2 size={17} className="text-m3-primary" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-1 rounded-full bg-m3-primary-container text-m3-on-primary-container text-[11px] font-extrabold m3-num">
              {activeCount.toLocaleString('fa-IR')} فعال
            </span>
            <span className="px-2.5 py-1 rounded-full bg-m3-secondary-container text-m3-on-secondary-container text-[11px] font-extrabold m3-num">
              {completedCount.toLocaleString('fa-IR')} تسویه
            </span>
          </div>
        </div>
      </div>

      {/* عنوان و تب‌های فیلتر M3E */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-m3-on-surface">
            لیست وام‌های شما ({loans.length.toLocaleString('fa-IR')})
          </h2>
        </div>

        <ExpressiveSegmentedTabs
          layoutId="loan-filter-tabs"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'active', label: `در حال پرداخت (${activeCount.toLocaleString('fa-IR')})` },
            { value: 'completed', label: `تسویه‌شده (${completedCount.toLocaleString('fa-IR')})` },
          ]}
        />
      </div>

      {/* کارت‌های وام‌ها */}
      <div className="space-y-4">
        {filteredLoans.length === 0 ? (
          <div className="bg-m3-surface-container rounded-[30px] p-10 text-center space-y-3 border border-m3-outline-variant/30">
            <ExpressiveShapeBadge shape="scallop" tone="primary" size={56} className="mx-auto">
              <Sparkles size={24} />
            </ExpressiveShapeBadge>
            <p className="text-sm font-extrabold text-m3-on-surface">
              {filter === 'active'
                ? 'هیچ وام فعالی ثبت نشده است'
                : 'هنوز وام تسویه‌شده‌ای ندارید'}
            </p>
            <p className="text-xs text-m3-on-surface-variant">
              برای ثبت وام جدید روی دکمه «وام جدید» کلیک کنید.
            </p>
          </div>
        ) : (
          filteredLoans.map((loan) => {
            const paid = loan.paidInstallments || 0;
            const totalInst = loan.installments || 1;
            const progress = Math.min(100, Math.round((paid / totalInst) * 100));
            const remainingDebt = Math.max(
              0,
              (loan.totalAmount || 0) - paid * (loan.monthlyAmount || 0)
            );
            const isCompleted = paid >= totalInst;

            return (
              <motion.div
                key={loan.id}
                layout
                transition={M3_SPRINGS.defaultSpatial}
                className="bg-m3-surface-container p-5 rounded-[30px] space-y-4 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ExpressiveShapeBadge
                      shape={isCompleted ? 'scallop' : 'clover'}
                      tone={isCompleted ? 'secondary' : 'primary'}
                      size={44}
                    >
                      {isCompleted ? <CheckCircle2 size={20} /> : <CreditCard size={20} />}
                    </ExpressiveShapeBadge>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[15px] text-m3-on-surface truncate">
                        {loan.title}
                      </h4>
                      <p className="text-[11px] font-bold text-m3-tertiary mt-0.5">
                        {loan.installments} قسطه{' '}
                        {loan.payDay ? `• سررسید ${loan.payDay} هر ماه` : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold m3-num shrink-0 ${
                      isCompleted
                        ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                        : 'bg-m3-primary-container text-m3-on-primary-container'
                    }`}
                  >
                    {progress.toLocaleString('fa-IR')}٪
                  </span>
                </div>

                {/* نوار پیشرفت ضخیم M3 Expressive */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-medium text-m3-on-surface-variant">
                    <span>پیشرفت بازپرداخت</span>
                    <span className="font-bold text-m3-on-surface m3-num">
                      قسط {paid.toLocaleString('fa-IR')} از {totalInst.toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <ExpressiveProgressBar
                    value={progress}
                    tone={isCompleted ? 'secondary' : 'primary'}
                    height={12}
                  />
                </div>

                {/* جزئیات مبالغ در ردیف تونال */}
                <div className="grid grid-cols-3 gap-2 bg-m3-surface-high rounded-[22px] p-3 text-center">
                  <div>
                    <span className="text-[10px] text-m3-on-surface-variant block">
                      مبلغ کل
                    </span>
                    <span className="text-xs font-extrabold text-m3-on-surface m3-num" dir="ltr">
                      {(loan.totalAmount || 0).toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <div className="border-x border-m3-outline-variant/40 px-1">
                    <span className="text-[10px] text-m3-on-surface-variant block">
                      قسط ماهانه
                    </span>
                    <span className="text-xs font-extrabold text-m3-secondary m3-num" dir="ltr">
                      {(loan.monthlyAmount || 0).toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-m3-on-surface-variant block">
                      مانده بدهی
                    </span>
                    <span className="text-xs font-extrabold text-m3-tertiary m3-num" dir="ltr">
                      {remainingDebt.toLocaleString('fa-IR')}
                    </span>
                  </div>
                </div>

                {/* دکمه‌های عملیات M3 Expressive */}
                <div className="flex items-center gap-2 pt-1">
                  <ExpressiveButton
                    variant={isCompleted ? 'secondary' : 'filled'}
                    size="sm"
                    disabled={isCompleted}
                    onClick={() =>
                      handleToggleInstallment(loan.id, Math.min(totalInst, paid + 1))
                    }
                    className="flex-1"
                  >
                    <Plus size={16} />
                    <span>{isCompleted ? 'تسویه شد' : 'پرداخت قسط'}</span>
                  </ExpressiveButton>

                  <ExpressiveButton
                    variant="surface"
                    size="sm"
                    disabled={paid <= 0}
                    onClick={() => handleToggleInstallment(loan.id, Math.max(0, paid - 1))}
                    className="px-3.5"
                    title="کم کردن یک قسط"
                  >
                    <Minus size={15} />
                  </ExpressiveButton>

                  <ExpressiveButton
                    variant="tonal"
                    size="sm"
                    onClick={() => setSelectedLoanForDetails(loan)}
                    className="px-3.5"
                    title="جزئیات و لیست اقساط"
                  >
                    <Info size={16} />
                  </ExpressiveButton>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Extended FAB رسمی Material 3 Expressive */}
      <div className="fixed bottom-24 left-5 z-30">
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.94, borderRadius: 16 }}
          transition={M3_SPRINGS.fastSpatial}
          onClick={onOpenAddModal}
          className="h-14 px-5 rounded-[22px] bg-m3-primary text-m3-on-primary shadow-[var(--md-sys-shadow-lg)] flex items-center gap-2.5 font-extrabold text-sm cursor-pointer"
        >
          <Plus size={20} strokeWidth={2.6} />
          <span>وام جدید</span>
        </motion.button>
      </div>

      {/* شیت جزئیات و اقساط وام */}
      <ExpressiveSheet
        isOpen={Boolean(selectedLoanForDetails)}
        onClose={() => setSelectedLoanForDetails(null)}
        title={selectedLoanForDetails ? selectedLoanForDetails.title : ''}
        subtitle={
          selectedLoanForDetails?.payDay
            ? `سررسید ${selectedLoanForDetails.payDay} هر ماه`
            : 'جزئیات و جدول اقساط'
        }
      >
        {selectedLoanForDetails &&
          (() => {
            const total = Number(selectedLoanForDetails.totalAmount) || 0;
            const paidCount = selectedLoanForDetails.paidInstallments || 0;
            const monthly = Number(selectedLoanForDetails.monthlyAmount) || 0;
            const paidAmount = paidCount * monthly;
            const remainingAmount = Math.max(0, total - paidAmount);
            const totalCount = Number(selectedLoanForDetails.installments) || 1;
            const progressPercent = Math.min(
              100,
              Math.round((paidCount / totalCount) * 100)
            );

            return (
              <div className="space-y-5">
                <div className="bg-m3-surface-container rounded-[24px] p-4 space-y-3.5">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-[10px] text-m3-on-surface-variant block mb-1">
                        مبلغ کل
                      </span>
                      <span className="font-extrabold text-m3-on-surface m3-num">
                        {total.toLocaleString('fa-IR')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-m3-on-surface-variant block mb-1">
                        پرداخت‌شده
                      </span>
                      <span className="font-extrabold text-m3-secondary m3-num">
                        {paidAmount.toLocaleString('fa-IR')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-m3-on-surface-variant block mb-1">
                        مانده
                      </span>
                      <span className="font-extrabold text-m3-error m3-num">
                        {remainingAmount.toLocaleString('fa-IR')}
                      </span>
                    </div>
                  </div>

                  <ExpressiveProgressBar value={progressPercent} tone="secondary" height={12} />

                  <div className="flex justify-between text-[11px] font-bold text-m3-on-surface-variant">
                    <span>پیشرفت تسویه</span>
                    <span className="text-m3-secondary m3-num">
                      {progressPercent.toLocaleString('fa-IR')}٪
                    </span>
                  </div>
                </div>

                {selectedLoanForDetails.note && (
                  <div className="bg-m3-tertiary-container/50 text-m3-on-tertiary-container p-4 rounded-[22px]">
                    <span className="text-[11px] font-extrabold block mb-1">یادداشت</span>
                    <p className="text-xs leading-relaxed whitespace-pre-line opacity-90">
                      {selectedLoanForDetails.note}
                    </p>
                  </div>
                )}

                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold text-m3-on-surface-variant px-1">
                    جدول اقساط ({paidCount.toLocaleString('fa-IR')} از{' '}
                    {totalCount.toLocaleString('fa-IR')})
                  </h4>
                  <div className="m3-list-group max-h-56 overflow-y-auto custom-scrollbar pr-0.5">
                    {Array.from({ length: totalCount }).map((_, idx) => {
                      const isPaid = idx < paidCount;
                      return (
                        <div
                          key={idx}
                          className={`m3-list-item px-4 py-3 flex justify-between items-center text-xs ${
                            isPaid
                              ? 'bg-m3-secondary-container/65 text-m3-on-secondary-container'
                              : 'bg-m3-surface-container text-m3-on-surface'
                          }`}
                        >
                          <div>
                            <span className="block font-extrabold">
                              قسط شماره {(idx + 1).toLocaleString('fa-IR')}
                            </span>
                            <span className="text-[10px] opacity-75">
                              {isPaid
                                ? 'پرداخت شده'
                                : selectedLoanForDetails.payDay
                                ? `سررسید ${selectedLoanForDetails.payDay} هر ماه`
                                : 'در انتظار پرداخت'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-extrabold m3-num">
                              {monthly.toLocaleString('fa-IR')} تومان
                            </span>
                            {isPaid && <CheckCircle2 size={15} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-m3-outline-variant/40">
                  <ExpressiveButton
                    variant="error"
                    size="md"
                    onClick={() => {
                      if (window.confirm('آیا از حذف کامل این وام مطمئن هستید؟')) {
                        handleDeleteLoan(selectedLoanForDetails.id);
                        setSelectedLoanForDetails(null);
                      }
                    }}
                    className="w-full"
                  >
                    <Trash2 size={15} />
                    <span>حذف کامل این وام</span>
                  </ExpressiveButton>
                </div>
              </div>
            );
          })()}
      </ExpressiveSheet>
    </div>
  );
}