import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { ExpressiveButton, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export function InstallmentCard({ installment, onTogglePaid }) {
  if (!installment) return null;

  const amount = Number(installment.amount || 0);

  return (
    <div
      className="p-4 bg-m3-surface-container rounded-[26px] border border-m3-outline-variant/30 flex justify-between items-center gap-3 text-xs shadow-[var(--md-sys-shadow-sm)]"
      dir="rtl"
    >
      <div className="flex items-center gap-3 min-w-0">
        <ExpressiveShapeBadge
          shape={installment.isPaid ? 'scallop' : 'clover'}
          tone={installment.isPaid ? 'secondary' : 'primary'}
          size={42}
        >
          {installment.isPaid ? <CheckCircle2 size={18} /> : <Clock size={18} />}
        </ExpressiveShapeBadge>
        <div className="min-w-0">
          <p className="font-extrabold text-m3-on-surface truncate">
            {installment.loanTitle}
          </p>
          <p className="text-[11px] text-m3-on-surface-variant mt-0.5 m3-num">
            قسط {(installment.installmentIndex || 1).toLocaleString('fa-IR')} •{' '}
            {amount.toLocaleString('fa-IR')} تومان
          </p>
        </div>
      </div>

      <ExpressiveButton
        variant={installment.isPaid ? 'secondary' : 'filled'}
        size="xs"
        onClick={() => onTogglePaid && onTogglePaid(installment.id)}
        className="shrink-0"
      >
        {installment.isPaid ? 'پرداخت شده' : 'پرداخت قسط'}
      </ExpressiveButton>
    </div>
  );
}