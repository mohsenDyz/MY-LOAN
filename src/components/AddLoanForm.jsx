import React from 'react';
import { CalendarDays } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';
import {
  PERSIAN_MONTHS,
  addJalaliMonths,
  formatJalaliDate,
  getJalaliMonthLength,
  getTodayJalali,
} from '../utils/jalali';
import { ExpressiveButton, ExpressiveSheet } from './m3/ExpressiveUI';

export default function AddLoanForm({
  isOpen,
  onClose,
  title,
  setTitle,
  principalAmount,
  setPrincipalAmount,
  monthlyAmount,
  setMonthlyAmount,
  installments,
  setInstallments,
  payDay,
  setPayDay,
  firstPayDate,
  setFirstPayDate,
  note,
  setNote,
  handleAddLoan,
}) {
  const todayJ = getTodayJalali();
  const currentYear = todayJ.year;
  const yearOptions = Array.from({ length: 8 }, (_, i) => currentYear - 3 + i);

  const selectedYear = firstPayDate?.year || currentYear;
  const selectedMonth = firstPayDate?.month || todayJ.month;
  const maxDayInMonth = getJalaliMonthLength(selectedYear, selectedMonth);
  const selectedDay = Math.min(
    Number(firstPayDate?.day || payDay || todayJ.day),
    maxDayInMonth
  );

  const previewFirst = {
    year: selectedYear,
    month: selectedMonth,
    day: selectedDay,
  };
  const previewSecond = addJalaliMonths(
    previewFirst,
    1,
    Number(payDay || selectedDay)
  );

  const handlePayDayChange = (val) => {
    setPayDay(val);
    const num = Number(val);
    if (num >= 1 && num <= 31 && setFirstPayDate) {
      setFirstPayDate((prev) => ({
        year: prev?.year || currentYear,
        month: prev?.month || todayJ.month,
        day: Math.min(num, getJalaliMonthLength(prev?.year || currentYear, prev?.month || todayJ.month)),
      }));
    }
  };

  return (
    <ExpressiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="ثبت وام جدید"
      subtitle="مشخصات وام و تاریخ اولین پرداخت را وارد کنید"
    >
      <form onSubmit={handleAddLoan} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            عنوان وام
          </label>
          <input
            type="text"
            placeholder="مثلاً: وام بانک ملی، وام ازدواج"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="m3-field w-full p-3.5 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            اصل مبلغ دریافتی (تومان)
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="مثلاً: ۱۰۰,۰۰۰,۰۰۰"
            value={principalAmount}
            onChange={(e) =>
              setPrincipalAmount(e.target.value.replace(/[^0-9]/g, ''))
            }
            className="m3-field w-full p-3.5 text-sm text-left m3-num font-bold"
            dir="ltr"
            required
          />
          {principalAmount && (
            <p className="text-[11px] font-bold text-m3-primary mt-1.5 pr-1">
              {numberToPersianWords(Number(principalAmount))} تومان
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            مبلغ دقیق هر قسط (تومان)
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="مثلاً: ۴,۲۰۰,۰۰۰"
            value={monthlyAmount}
            onChange={(e) =>
              setMonthlyAmount(e.target.value.replace(/[^0-9]/g, ''))
            }
            className="m3-field w-full p-3.5 text-sm text-left m3-num font-bold"
            dir="ltr"
            required
          />
          {monthlyAmount && (
            <div className="mt-2 px-3.5 py-2 rounded-[16px] bg-m3-primary-container/55 text-m3-on-primary-container text-[11px] font-bold">
              {numberToPersianWords(Number(monthlyAmount))} تومان
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              تعداد اقساط (ماه)
            </label>
            <input
              type="number"
              placeholder="۳۶"
              value={installments}
              onChange={(e) => setInstallments(e.target.value)}
              className="m3-field w-full p-3.5 text-sm text-center m3-num font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              روز سررسید هر ماه
            </label>
            <input
              type="number"
              min="1"
              max="31"
              placeholder="مثلاً ۵ یا ۱۵"
              value={payDay}
              onChange={(e) => handlePayDayChange(e.target.value)}
              className="m3-field w-full p-3.5 text-sm text-center m3-num font-bold"
              required
            />
          </div>
        </div>

        {/* تاریخ اولین پرداخت (شمسی) */}
        <div className="bg-m3-surface-container rounded-[24px] p-4 space-y-3 border border-m3-outline-variant/30">
          <div className="flex items-center gap-2 text-xs font-extrabold text-m3-on-surface">
            <CalendarDays size={16} className="text-m3-primary" />
            <span>اولین تاریخ پرداخت کی بوده / هست؟</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-m3-on-surface-variant mb-1 pr-1">
                روز
              </label>
              <select
                value={selectedDay}
                onChange={(e) =>
                  setFirstPayDate &&
                  setFirstPayDate({
                    year: selectedYear,
                    month: selectedMonth,
                    day: Number(e.target.value),
                  })
                }
                className="m3-field w-full py-2.5 px-2 text-xs font-bold text-center m3-num cursor-pointer"
              >
                {Array.from({ length: maxDayInMonth }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d.toLocaleString('fa-IR')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-m3-on-surface-variant mb-1 pr-1">
                ماه
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  const nextMonth = Number(e.target.value);
                  const nextMax = getJalaliMonthLength(selectedYear, nextMonth);
                  setFirstPayDate &&
                    setFirstPayDate({
                      year: selectedYear,
                      month: nextMonth,
                      day: Math.min(selectedDay, nextMax),
                    });
                }}
                className="m3-field w-full py-2.5 px-2 text-xs font-bold text-center cursor-pointer"
              >
                {PERSIAN_MONTHS.map((mName, idx) => (
                  <option key={mName} value={idx + 1}>
                    {mName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-m3-on-surface-variant mb-1 pr-1">
                سال
              </label>
              <select
                value={selectedYear}
                onChange={(e) => {
                  const nextYear = Number(e.target.value);
                  const nextMax = getJalaliMonthLength(nextYear, selectedMonth);
                  setFirstPayDate &&
                    setFirstPayDate({
                      year: nextYear,
                      month: selectedMonth,
                      day: Math.min(selectedDay, nextMax),
                    });
                }}
                className="m3-field w-full py-2.5 px-2 text-xs font-bold text-center m3-num cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y.toLocaleString('fa-IR', { useGrouping: false })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-m3-primary-container/55 text-m3-on-primary-container rounded-[16px] px-3 py-2 text-[11px] font-bold space-y-0.5">
            <p>اولین قسط: {formatJalaliDate(previewFirst)}</p>
            {Number(installments || 2) > 1 && previewSecond && (
              <p className="opacity-85">قسط بعدی: {formatJalaliDate(previewSecond)}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            توضیحات / یادداشت (اختیاری)
          </label>
          <input
            type="text"
            placeholder="مثلاً: ضامن علی..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="m3-field w-full p-3.5 text-sm"
          />
        </div>

        <div className="pt-2">
          <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full">
            ذخیره وام
          </ExpressiveButton>
        </div>
      </form>
    </ExpressiveSheet>
  );
}