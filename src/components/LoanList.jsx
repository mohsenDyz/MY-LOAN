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
  CalendarDays,
  History,
  Sparkles,
  Edit3,
} from 'lucide-react';
import {
  PERSIAN_MONTHS,
  formatJalaliDate,
  getInstallmentDueDate,
  getJalaliMonthLength,
  getNextPaymentDueDate,
  getTodayJalali,
  resolveLoanFirstJalali,
} from '../utils/jalali';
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
  handleUpdateLoanSchedule,
  onOpenAddModal,
}) {
  const [filter, setFilter] = useState('active');
  const [selectedLoanId, setSelectedLoanId] = useState(null);
  const [detailsTab, setDetailsTab] = useState('schedule'); // 'schedule' | 'history'
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [editFirstDate, setEditFirstDate] = useState(null);

  const selectedLoanForDetails =
    loans.find((l) => l.id === selectedLoanId) || null;

  const openLoanDetails = (loan) => {
    setSelectedLoanId(loan.id);
    setDetailsTab('schedule');
    setIsEditingSchedule(false);
    setEditFirstDate(resolveLoanFirstJalali(loan));
  };

  // سیستم نوتیفیکیشن هوشمند سررسید اقساط بر اساس تقویم شمسی
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    if (!loans || loans.length === 0) return;

    const todayJ = getTodayJalali();

    loans.forEach((loan) => {
      const nextDue = getNextPaymentDueDate(loan);
      if (!nextDue) return;

      if (nextDue.year === todayJ.year && nextDue.month === todayJ.month) {
        const daysLeft = nextDue.day - todayJ.day;

        if (daysLeft === 3 || daysLeft === 1 || daysLeft === 0) {
          const notificationKey = `loan_notif_${loan.id}_${todayJ.year}_${todayJ.month}_${daysLeft}`;
          const alreadyNotified = localStorage.getItem(notificationKey);

          if (
            !alreadyNotified &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            const messageText =
              daysLeft === 0
                ? `امروز (${formatJalaliDate(nextDue)}) موعد پرداخت قسط ${loan.title} به مبلغ ${Number(
                    loan.monthlyAmount
                  ).toLocaleString('fa-IR')} تومان است! 💳`
                : `${daysLeft} روز تا سررسید قسط ${loan.title} (${formatJalaliDate(nextDue)}) باقی مانده است. ⏳`;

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

  const todayJ = getTodayJalali();
  const editYearOptions = Array.from({ length: 8 }, (_, i) => todayJ.year - 3 + i);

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
            const nextDue = getNextPaymentDueDate(loan);
            const historyList = Array.isArray(loan.paymentHistory)
              ? loan.paymentHistory
              : [];
            const lastPayment =
              historyList.length > 0 ? historyList[historyList.length - 1] : null;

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
                        {Number(loan.installments || 0).toLocaleString('fa-IR')} قسطه{' '}
                        {loan.payDay
                          ? `• سررسید ${Number(loan.payDay).toLocaleString('fa-IR')} هر ماه`
                          : ''}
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

                {/* نشانگر تاریخ پرداخت بعدی و آخرین پرداخت */}
                {(nextDue || lastPayment) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {nextDue && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-m3-tertiary-container/80 text-m3-on-tertiary-container text-[11px] font-extrabold">
                        <CalendarDays size={13} />
                        <span>پرداخت بعدی: {formatJalaliDate(nextDue)}</span>
                      </span>
                    )}
                    {lastPayment?.paidJalali && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-m3-secondary-container/65 text-m3-on-secondary-container text-[10px] font-bold">
                        <History size={12} />
                        <span>آخرین پرداخت: {lastPayment.paidJalali}</span>
                      </span>
                    )}
                  </div>
                )}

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
                    onClick={() => openLoanDetails(loan)}
                    className="px-3.5"
                    title="جزئیات، تاریخ سررسید و هیستوری"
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

      {/* شیت جزئیات، برنامه پرداخت‌ها و هیستوری وام */}
      <ExpressiveSheet
        isOpen={Boolean(selectedLoanForDetails)}
        onClose={() => setSelectedLoanId(null)}
        title={selectedLoanForDetails ? selectedLoanForDetails.title : ''}
        subtitle={
          selectedLoanForDetails?.payDay
            ? `سررسید ${Number(selectedLoanForDetails.payDay).toLocaleString('fa-IR')} هر ماه`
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
            const nextDue = getNextPaymentDueDate(selectedLoanForDetails);
            const historyList = Array.isArray(selectedLoanForDetails.paymentHistory)
              ? [...selectedLoanForDetails.paymentHistory].reverse()
              : [];

            return (
              <div className="space-y-4">
                {/* خلاصه مالی */}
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

                {/* کارت تاریخ پرداخت بعدی + ویرایش تاریخ اولین قسط */}
                <div className="bg-m3-primary-container/55 text-m3-on-primary-container rounded-[22px] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <CalendarDays size={16} />
                      {nextDue ? (
                        <span>
                          پرداخت بعدی (قسط {(paidCount + 1).toLocaleString('fa-IR')}):{' '}
                          {formatJalaliDate(nextDue)}
                        </span>
                      ) : (
                        <span>تمام اقساط این وام تسویه شده است</span>
                      )}
                    </div>

                    {handleUpdateLoanSchedule && (
                      <button
                        type="button"
                        onClick={() => setIsEditingSchedule((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-m3-surface-low/80 text-m3-on-surface px-2.5 py-1 rounded-full cursor-pointer shrink-0"
                      >
                        <Edit3 size={11} />
                        <span>{isEditingSchedule ? 'بستن' : 'تنظیم تاریخ'}</span>
                      </button>
                    )}
                  </div>

                  {isEditingSchedule && editFirstDate && (
                    <div className="bg-m3-surface-low text-m3-on-surface rounded-[18px] p-3 space-y-2.5">
                      <p className="text-[11px] font-bold text-m3-on-surface-variant">
                        تاریخ اولین پرداخت (شمسی):
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={editFirstDate.day}
                          onChange={(e) =>
                            setEditFirstDate({
                              ...editFirstDate,
                              day: Number(e.target.value),
                            })
                          }
                          className="m3-field py-2 px-2 text-xs font-bold text-center m3-num"
                        >
                          {Array.from(
                            {
                              length: getJalaliMonthLength(
                                editFirstDate.year,
                                editFirstDate.month
                              ),
                            },
                            (_, i) => i + 1
                          ).map((d) => (
                            <option key={d} value={d}>
                              {d.toLocaleString('fa-IR')}
                            </option>
                          ))}
                        </select>

                        <select
                          value={editFirstDate.month}
                          onChange={(e) => {
                            const m = Number(e.target.value);
                            const maxD = getJalaliMonthLength(editFirstDate.year, m);
                            setEditFirstDate({
                              ...editFirstDate,
                              month: m,
                              day: Math.min(editFirstDate.day, maxD),
                            });
                          }}
                          className="m3-field py-2 px-2 text-xs font-bold text-center"
                        >
                          {PERSIAN_MONTHS.map((mName, idx) => (
                            <option key={mName} value={idx + 1}>
                              {mName}
                            </option>
                          ))}
                        </select>

                        <select
                          value={editFirstDate.year}
                          onChange={(e) => {
                            const y = Number(e.target.value);
                            const maxD = getJalaliMonthLength(y, editFirstDate.month);
                            setEditFirstDate({
                              ...editFirstDate,
                              year: y,
                              day: Math.min(editFirstDate.day, maxD),
                            });
                          }}
                          className="m3-field py-2 px-2 text-xs font-bold text-center m3-num"
                        >
                          {editYearOptions.map((y) => (
                            <option key={y} value={y}>
                              {y.toLocaleString('fa-IR', { useGrouping: false })}
                            </option>
                          ))}
                        </select>
                      </div>

                      <ExpressiveButton
                        variant="filled"
                        size="xs"
                        className="w-full"
                        onClick={async () => {
                          await handleUpdateLoanSchedule(
                            selectedLoanForDetails.id,
                            editFirstDate,
                            editFirstDate.day
                          );
                          setIsEditingSchedule(false);
                        }}
                      >
                        ذخیره تاریخ شروع اقساط
                      </ExpressiveButton>
                    </div>
                  )}
                </div>

                {selectedLoanForDetails.note && (
                  <div className="bg-m3-tertiary-container/50 text-m3-on-tertiary-container p-3.5 rounded-[20px]">
                    <span className="text-[11px] font-extrabold block mb-1">یادداشت</span>
                    <p className="text-xs leading-relaxed whitespace-pre-line opacity-90">
                      {selectedLoanForDetails.note}
                    </p>
                  </div>
                )}

                {/* تب‌بندی جدول اقساط و تاریخچه پرداخت‌ها */}
                <ExpressiveSegmentedTabs
                  layoutId="loan-details-tabs"
                  value={detailsTab}
                  onChange={setDetailsTab}
                  options={[
                    {
                      value: 'schedule',
                      label: `جدول اقساط (${totalCount.toLocaleString('fa-IR')})`,
                      icon: CalendarDays,
                    },
                    {
                      value: 'history',
                      label: `هیستوری (${historyList.length.toLocaleString('fa-IR')})`,
                      icon: History,
                    },
                  ]}
                />

                {detailsTab === 'schedule' ? (
                  <div className="m3-list-group max-h-56 overflow-y-auto custom-scrollbar pr-0.5">
                    {Array.from({ length: totalCount }).map((_, idx) => {
                      const instNum = idx + 1;
                      const isPaid = idx < paidCount;
                      const dueDate = getInstallmentDueDate(selectedLoanForDetails, idx);
                      const historyRecord = (
                        selectedLoanForDetails.paymentHistory || []
                      ).find((h) => Number(h.installmentNumber) === instNum);

                      return (
                        <div
                          key={idx}
                          className={`m3-list-item px-4 py-3 flex justify-between items-center text-xs ${
                            isPaid
                              ? 'bg-m3-secondary-container/65 text-m3-on-secondary-container'
                              : idx === paidCount
                              ? 'bg-m3-primary-container/55 text-m3-on-primary-container'
                              : 'bg-m3-surface-container text-m3-on-surface'
                          }`}
                        >
                          <div>
                            <span className="block font-extrabold">
                              قسط شماره {instNum.toLocaleString('fa-IR')}
                              {idx === paidCount && !isPaid && (
                                <span className="mr-1.5 text-[10px] bg-m3-primary text-m3-on-primary px-2 py-0.5 rounded-full">
                                  بعدی
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] opacity-80 block mt-0.5">
                              {isPaid
                                ? historyRecord?.paidJalali
                                  ? `پرداخت‌شده در ${historyRecord.paidJalali} (سررسید: ${formatJalaliDate(dueDate)})`
                                  : `پرداخت شده • سررسید: ${formatJalaliDate(dueDate)}`
                                : `سررسید: ${formatJalaliDate(dueDate)}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-extrabold m3-num">
                              {monthly.toLocaleString('fa-IR')} تومان
                            </span>
                            {isPaid && <CheckCircle2 size={15} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {historyList.length === 0 ? (
                      <div className="bg-m3-surface-container rounded-[22px] p-6 text-center text-xs text-m3-on-surface-variant">
                        هنوز پرداختی در تاریخچه ثبت نشده است. با زدن «پرداخت قسط» تاریخ پرداخت اینجا ثبت می‌شود.
                      </div>
                    ) : (
                      <div className="m3-list-group max-h-56 overflow-y-auto custom-scrollbar pr-0.5">
                        {historyList.map((item, idx) => {
                          const timeStr = item.paidAt
                            ? new Date(item.paidAt).toLocaleTimeString('fa-IR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '';

                          return (
                            <div
                              key={`${item.installmentNumber}-${idx}`}
                              className="m3-list-item bg-m3-surface-container px-4 py-3 flex justify-between items-center text-xs"
                            >
                              <div>
                                <span className="font-extrabold text-m3-on-surface block">
                                  پرداخت قسط شماره{' '}
                                  {Number(item.installmentNumber || 1).toLocaleString('fa-IR')}
                                </span>
                                <span className="text-[10px] text-m3-on-surface-variant block mt-0.5">
                                  تاریخ پرداخت: {item.paidJalali || '—'}
                                  {timeStr ? ` • ساعت ${timeStr}` : ''}
                                  {item.dueJalali ? ` • سررسید: ${item.dueJalali}` : ''}
                                </span>
                              </div>
                              <span className="font-extrabold text-m3-secondary m3-num shrink-0">
                                {Number(item.amount || monthly).toLocaleString('fa-IR')} تومان
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-m3-outline-variant/40">
                  <ExpressiveButton
                    variant="error"
                    size="md"
                    onClick={() => {
                      if (window.confirm('آیا از حذف کامل این وام مطمئن هستید؟')) {
                        handleDeleteLoan(selectedLoanForDetails.id);
                        setSelectedLoanId(null);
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