import React, { useState } from 'react';
import { Wallet, CheckCircle2, Calendar } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';
import {
  ExpressiveButton,
  ExpressiveShapeBadge,
  ExpressiveSheet,
} from './m3/ExpressiveUI';

export default function SalaryPromptModal({ isOpen, onClose, onConfirmSalary }) {
  const [salaryAmount, setSalaryAmount] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!salaryAmount || Number(salaryAmount) <= 0) return;
    onConfirmSalary(Number(salaryAmount));
    onClose();
  };

  return (
    <ExpressiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="امروز اول ماه است!"
      subtitle="ثبت سریع حقوق یا درآمد ماهانه"
    >
      <div className="space-y-5 text-center">
        <ExpressiveShapeBadge
          shape="scallop"
          tone="secondary"
          size={62}
          className="mx-auto"
        >
          <Wallet size={28} />
        </ExpressiveShapeBadge>

        <p className="text-xs text-m3-on-surface-variant leading-relaxed flex items-center justify-center gap-1.5">
          <Calendar size={14} className="text-m3-primary shrink-0" />
          <span>
            آیا حقوق این ماه واریز شده است؟ می‌توانید مستقیم به موجودی اضافه کنید.
          </span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          <div>
            <label className="text-xs font-bold text-m3-on-surface-variant block mb-1.5 pr-1">
              مبلغ حقوق واریزی (تومان)
            </label>
            <input
              type="number"
              placeholder="مثلاً: ۱۵۰۰۰۰۰۰"
              value={salaryAmount}
              onChange={(e) => setSalaryAmount(e.target.value)}
              className="m3-field w-full p-3.5 text-lg font-black text-left m3-num"
              dir="ltr"
              autoFocus
              required
            />
            {salaryAmount && (
              <div className="mt-2 px-3.5 py-2 rounded-[16px] bg-m3-secondary-container/60 text-m3-on-secondary-container text-[11px] font-bold">
                {numberToPersianWords(Number(salaryAmount))} تومان
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <ExpressiveButton type="button" variant="surface" size="md" onClick={onClose}>
              بعداً
            </ExpressiveButton>
            <ExpressiveButton type="submit" variant="secondaryFilled" size="md">
              <CheckCircle2 size={15} />
              <span>ثبت در موجودی</span>
            </ExpressiveButton>
          </div>
        </form>
      </div>
    </ExpressiveSheet>
  );
}