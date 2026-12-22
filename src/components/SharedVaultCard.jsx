import React from 'react';
import { PiggyBank } from 'lucide-react';
import { ExpressiveProgressBar, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export function SharedVaultCard({ vault }) {
  if (!vault) return null;

  const current = Number(vault.currentAmount || 0);
  const target = Number(vault.targetAmount || 0);
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

  return (
    <div
      className="p-4 bg-m3-surface-container rounded-[28px] border border-m3-outline-variant/30 space-y-3 shadow-[var(--md-sys-shadow-sm)]"
      dir="rtl"
    >
      <div className="flex justify-between items-center text-xs gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <ExpressiveShapeBadge shape="clover" tone="primary" size={38}>
            <PiggyBank size={17} />
          </ExpressiveShapeBadge>
          <span className="font-extrabold text-m3-on-surface truncate">
            {vault.title}
          </span>
        </div>

        <div className="text-left shrink-0 m3-num">
          <span className="font-black text-m3-on-surface">
            {current.toLocaleString('fa-IR')}
          </span>
          <span className="text-[10px] text-m3-on-surface-variant mr-1">تومان</span>
        </div>
      </div>

      <ExpressiveProgressBar value={pct} tone="primary" height={10} />

      {target > 0 && (
        <div className="flex justify-between items-center text-[11px] text-m3-on-surface-variant m3-num">
          <span>هدف: {target.toLocaleString('fa-IR')} تومان</span>
          <span className="font-extrabold text-m3-primary">
            {pct.toLocaleString('fa-IR')}٪
          </span>
        </div>
      )}
    </div>
  );
}