import React, { useState } from 'react';
import { Wallet } from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveShapeBadge,
  ExpressiveSheet,
} from './m3/ExpressiveUI';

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

  return (
    <ExpressiveSheet
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="ثبت حقوق ماهانه"
      subtitle="افزودن خودکار به موجودی اصلی"
    >
      <div className="space-y-4 text-right">
        <div className="flex items-center gap-3">
          <ExpressiveShapeBadge shape="clover" tone="secondary" size={44}>
            <Wallet size={20} />
          </ExpressiveShapeBadge>
          <p className="text-xs text-m3-on-surface-variant leading-relaxed">
            مبلغ حقوق این ماه را وارد کنید تا به‌صورت خودکار به موجودی اضافه شود.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="number"
            placeholder="مبلغ حقوق (تومان)"
            required
            className="m3-field w-full p-3.5 text-sm font-bold text-left m3-num"
            dir="ltr"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />

          <ExpressiveButton
            type="submit"
            variant="filled"
            size="md"
            className="w-full"
          >
            تأیید و افزودن به موجودی
          </ExpressiveButton>
        </form>
      </div>
    </ExpressiveSheet>
  );
}