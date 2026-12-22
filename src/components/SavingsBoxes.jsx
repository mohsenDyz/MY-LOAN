import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PiggyBank,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  Sparkles,
  Target,
} from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';
import {
  ExpressiveButton,
  ExpressiveProgressBar,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

export default function SavingsBoxes({
  boxes = [],
  balance = 0,
  handleAddBox,
  handleTransferBox,
  handleDeleteBox,
}) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  const [activeBox, setActiveBox] = useState(null);
  const [transferType, setTransferType] = useState('deposit');
  const [amount, setAmount] = useState('');

  const totalSaved = boxes.reduce((acc, b) => acc + Number(b.current || 0), 0);
  const totalGoal = boxes.reduce((acc, b) => acc + Number(b.goal || 0), 0);
  const overallProgress =
    totalGoal > 0 ? Math.min(100, Math.round((totalSaved / totalGoal) * 100)) : 0;

  const submitNewBox = (e) => {
    e.preventDefault();
    if (!title || !goal) return;
    handleAddBox(title, Number(goal));
    setTitle('');
    setGoal('');
    setShowCreateSheet(false);
  };

  const submitTransfer = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0 || !activeBox) return;
    handleTransferBox(activeBox.id, transferType, Number(amount));
    setActiveBox(null);
    setAmount('');
  };

  return (
    <div className="space-y-5 pb-20">
      {/* کارت قهرمان مجموع صندوق‌های پس‌انداز */}
      <section className="m3-hero-surface rounded-[32px] p-6 space-y-4 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-secondary-container text-m3-on-secondary-container text-[11px] font-extrabold">
              <PiggyBank size={13} />
              صندوق‌های پس‌انداز
            </span>
            <div className="flex items-baseline gap-1.5 pt-2" dir="ltr">
              <span className="text-3xl m3-display m3-num text-m3-on-surface">
                {totalSaved.toLocaleString('fa-IR')}
              </span>
              <span className="text-xs font-bold text-m3-on-surface-variant">تومان</span>
            </div>
          </div>

          <ExpressiveShapeBadge shape="scallop" tone="secondary" size={54}>
            <Target size={24} />
          </ExpressiveShapeBadge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-bold text-m3-on-surface-variant">
            <span>پیشرفت کل اهداف ({boxes.length.toLocaleString('fa-IR')} صندوق)</span>
            <span className="text-m3-secondary m3-num">
              {overallProgress.toLocaleString('fa-IR')}٪
            </span>
          </div>
          <ExpressiveProgressBar value={overallProgress} tone="secondary" height={12} />
        </div>

        <ExpressiveButton
          variant="filled"
          size="md"
          onClick={() => setShowCreateSheet(true)}
          className="w-full"
        >
          <Plus size={18} />
          <span>ساخت صندوق پس‌انداز جدید</span>
        </ExpressiveButton>
      </section>

      {/* لیست صندوق‌ها */}
      {boxes.length === 0 ? (
        <div className="bg-m3-surface-container rounded-[30px] p-10 text-center space-y-3 border border-m3-outline-variant/30">
          <ExpressiveShapeBadge shape="burst" tone="secondary" size={56} className="mx-auto">
            <Sparkles size={24} />
          </ExpressiveShapeBadge>
          <p className="text-sm font-extrabold text-m3-on-surface">
            هنوز صندوقی نساخته‌اید
          </p>
          <p className="text-xs text-m3-on-surface-variant">
            برای اهدافی مثل سفر، خرید گوشی یا صندوق اضطراری پس‌انداز جداگانه بسازید.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {boxes.map((box) => {
            const current = Number(box.current || 0);
            const target = Number(box.goal || 1);
            const progress = Math.min(Math.round((current / target) * 100), 100);
            const isReached = progress >= 100;

            return (
              <motion.div
                key={box.id}
                layout
                transition={M3_SPRINGS.defaultSpatial}
                className="bg-m3-surface-container p-5 rounded-[30px] space-y-4 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ExpressiveShapeBadge
                      shape={isReached ? 'scallop' : 'clover'}
                      tone={isReached ? 'secondary' : 'primary'}
                      size={44}
                    >
                      <PiggyBank size={20} />
                    </ExpressiveShapeBadge>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[15px] text-m3-on-surface truncate">
                        {box.title}
                      </h4>
                      <p className="text-[11px] font-medium text-m3-on-surface-variant m3-num">
                        هدف: {Number(box.goal || 0).toLocaleString('fa-IR')} تومان
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteBox(box)}
                    aria-label="حذف صندوق"
                    className="w-9 h-9 rounded-full bg-m3-surface-high hover:bg-m3-error-container text-m3-on-surface-variant hover:text-m3-on-error-container flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-m3-on-surface-variant font-medium">
                      موجودی:{' '}
                      <strong className="text-m3-secondary font-extrabold m3-num">
                        {current.toLocaleString('fa-IR')} تومان
                      </strong>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-m3-secondary-container text-m3-on-secondary-container text-[11px] font-extrabold m3-num">
                      {progress.toLocaleString('fa-IR')}٪
                    </span>
                  </div>
                  <ExpressiveProgressBar value={progress} tone="secondary" height={12} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <ExpressiveButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setActiveBox(box);
                      setTransferType('deposit');
                    }}
                  >
                    <ArrowDownLeft size={15} />
                    <span>واریز به صندوق</span>
                  </ExpressiveButton>

                  <ExpressiveButton
                    variant="tertiary"
                    size="sm"
                    onClick={() => {
                      setActiveBox(box);
                      setTransferType('withdraw');
                    }}
                  >
                    <ArrowUpRight size={15} />
                    <span>برداشت</span>
                  </ExpressiveButton>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* شیت ایجاد صندوق جدید */}
      <ExpressiveSheet
        isOpen={showCreateSheet}
        onClose={() => setShowCreateSheet(false)}
        title="ایجاد صندوق پس‌انداز جدید"
        subtitle="هدف مالی خود را مشخص کنید"
      >
        <form onSubmit={submitNewBox} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              عنوان صندوق
            </label>
            <input
              type="text"
              placeholder="مثلاً: خرید گوشی، سفر شمال، اضطراری"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="m3-field w-full p-3.5 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              مبلغ هدف (تومان)
            </label>
            <input
              type="number"
              placeholder="مثلاً: ۲۰۰۰۰۰۰۰"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="m3-field w-full p-3.5 text-sm text-left m3-num font-bold"
              dir="ltr"
              required
            />
            {goal && (
              <div className="mt-2 px-3.5 py-2 rounded-[16px] bg-m3-secondary-container/60 text-m3-on-secondary-container text-[11px] font-bold">
                {numberToPersianWords(Number(goal))} تومان
              </div>
            )}
          </div>

          <ExpressiveButton
            type="submit"
            variant="secondaryFilled"
            size="lg"
            className="w-full mt-2"
          >
            <Plus size={18} />
            <span>ساخت صندوق</span>
          </ExpressiveButton>
        </form>
      </ExpressiveSheet>

      {/* شیت جابه‌جایی پول */}
      <ExpressiveSheet
        isOpen={Boolean(activeBox)}
        onClose={() => setActiveBox(null)}
        title={
          activeBox
            ? transferType === 'deposit'
              ? `واریز به ${activeBox.title}`
              : `برداشت از ${activeBox.title}`
            : ''
        }
        subtitle={`موجودی قابل خرج شما: ${balance.toLocaleString('fa-IR')} تومان`}
      >
        <form onSubmit={submitTransfer} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              مبلغ انتقال (تومان)
            </label>
            <input
              type="number"
              placeholder="۰"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="m3-field w-full p-3.5 text-lg text-left m3-num font-black"
              dir="ltr"
              required
            />
            {amount && (
              <div className="mt-2 px-3.5 py-2 rounded-[16px] bg-m3-primary-container/60 text-m3-on-primary-container text-[11px] font-bold">
                {numberToPersianWords(Number(amount))} تومان
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <ExpressiveButton
              type="button"
              variant="surface"
              size="md"
              onClick={() => setActiveBox(null)}
            >
              انصراف
            </ExpressiveButton>
            <ExpressiveButton
              type="submit"
              variant={transferType === 'deposit' ? 'secondaryFilled' : 'tertiaryFilled'}
              size="md"
            >
              تایید انتقال
            </ExpressiveButton>
          </div>
        </form>
      </ExpressiveSheet>
    </div>
  );
}