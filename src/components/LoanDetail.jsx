import React, { useState } from 'react';
import { ArrowRight, Check, Copy, CheckCircle2 } from 'lucide-react';
import { toggleInstallmentStatus } from '../utils/storage';
import {
  ExpressiveButton,
  ExpressiveProgressBar,
} from './m3/ExpressiveUI';

export default function LoanDetail({ loan, onBack, onUpdate }) {
  const [currentLoan, setCurrentLoan] = useState(loan);
  const [copied, setCopied] = useState(false);

  const handleToggle = (instId) => {
    const updatedLoans = toggleInstallmentStatus(currentLoan.id, instId);
    const updated = updatedLoans.find((l) => l.id === currentLoan.id);
    setCurrentLoan(updated);
    if (onUpdate) onUpdate();
  };

  const handleCopyCode = () => {
    if (currentLoan.loanCode) {
      navigator.clipboard.writeText(currentLoan.loanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const paidCount = currentLoan.installments.filter((i) => i.status === 'PAID').length;
  const progressPercent = Math.round((paidCount / currentLoan.totalCount) * 100);

  return (
    <div className="max-w-md mx-auto p-4 text-right space-y-5 pb-24" dir="rtl">
      <ExpressiveButton variant="surface" size="xs" onClick={onBack}>
        <ArrowRight size={14} />
        <span>بازگشت به داشبورد</span>
      </ExpressiveButton>

      <div className="bg-m3-surface-container p-5 rounded-[30px] border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)] space-y-4">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-m3-on-surface">
              {currentLoan.title}
            </h2>
            <p className="text-xs text-m3-on-surface-variant mt-1 m3-num">
              مبلغ هر قسط: {currentLoan.installmentAmount.toLocaleString('fa-IR')} تومان
            </p>
          </div>
          <span className="text-xs font-extrabold bg-m3-primary-container text-m3-on-primary-container px-3 py-1 rounded-full m3-num shrink-0">
            {progressPercent.toLocaleString('fa-IR')}٪ تسویه
          </span>
        </div>

        <ExpressiveProgressBar value={progressPercent} tone="secondary" height={12} />

        {currentLoan.loanCode && (
          <div className="bg-m3-surface-low p-3.5 rounded-[20px] flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-m3-on-surface-variant block">
                شماره تسهیلات / کد پرداخت:
              </span>
              <span className="font-mono font-extrabold text-sm text-m3-primary" dir="ltr">
                {currentLoan.loanCode}
              </span>
            </div>
            <ExpressiveButton
              variant={copied ? 'secondary' : 'tonal'}
              size="xs"
              onClick={handleCopyCode}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'کپی شد' : 'کپی کد'}</span>
            </ExpressiveButton>
          </div>
        )}

        {currentLoan.note && (
          <p className="text-xs bg-m3-tertiary-container/60 text-m3-on-tertiary-container p-3.5 rounded-[20px]">
            {currentLoan.note}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="font-extrabold text-m3-on-surface text-sm px-1 m3-num">
          جدول اقساط ({paidCount.toLocaleString('fa-IR')} از{' '}
          {currentLoan.totalCount.toLocaleString('fa-IR')})
        </h3>

        <div className="m3-list-group">
          {currentLoan.installments.map((inst) => {
            const isPaid = inst.status === 'PAID';
            return (
              <div
                key={inst.id}
                className={`m3-list-item p-4 flex items-center justify-between gap-2 ${
                  isPaid
                    ? 'bg-m3-secondary-container/55 text-m3-on-secondary-container'
                    : 'bg-m3-surface-container text-m3-on-surface'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black m3-num ${
                      isPaid
                        ? 'bg-m3-secondary text-m3-on-secondary'
                        : 'bg-m3-surface-high text-m3-on-surface-variant'
                    }`}
                  >
                    {inst.installmentNumber.toLocaleString('fa-IR')}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-extrabold m3-num ${
                        isPaid ? 'line-through opacity-75' : ''
                      }`}
                    >
                      {inst.amount.toLocaleString('fa-IR')} تومان
                    </p>
                    <p className="text-[11px] opacity-75">سررسید: {inst.dueDate}</p>
                  </div>
                </div>

                <ExpressiveButton
                  variant={isPaid ? 'secondary' : 'filled'}
                  size="xs"
                  onClick={() => handleToggle(inst.id)}
                >
                  {isPaid && <CheckCircle2 size={13} />}
                  <span>{isPaid ? 'پرداخت شده' : 'ثبت پرداخت'}</span>
                </ExpressiveButton>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}