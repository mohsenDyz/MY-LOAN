import React from 'react';
import { numberToPersianWords } from '../utils/numberToWords';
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
  note,
  setNote,
  handleAddLoan,
}) {
  return (
    <ExpressiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="ثبت وام جدید"
      subtitle="مشخصات وام و اقساط را وارد کنید"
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
              placeholder="مثلاً ۱۵"
              value={payDay}
              onChange={(e) => setPayDay(e.target.value)}
              className="m3-field w-full p-3.5 text-sm text-center m3-num font-bold"
              required
            />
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