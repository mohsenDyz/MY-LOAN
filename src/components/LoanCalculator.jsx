import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calculator, Sparkles } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';
import { ExpressiveShapeBadge, M3_SPRINGS } from './m3/ExpressiveUI';

const RATE_PRESETS = ['4', '18', '23'];
const MONTH_PRESETS = ['12', '24', '36', '60'];

export default function LoanCalculator({ onBack }) {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('23');
  const [months, setMonths] = useState('12');

  const calculateMonthly = () => {
    const P = Number(amount);
    const annualRate = Number(rate);
    const n = Number(months);
    if (!P || !n) return 0;
    if (!annualRate) return Math.round(P / n);
    const r = annualRate / 100 / 12;
    const monthly = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return Math.round(monthly);
  };

  const monthlyVal = calculateMonthly();
  const totalRepayment = monthlyVal * (Number(months) || 0);
  const totalInterest = Math.max(0, totalRepayment - (Number(amount) || 0));

  return (
    <div className="space-y-5 text-right">
      {/* هدر صفحه */}
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          transition={M3_SPRINGS.fastSpatial}
          onClick={onBack}
          aria-label="بازگشت"
          className="w-10 h-10 rounded-full bg-m3-surface-high hover:bg-m3-surface-highest text-m3-on-surface flex items-center justify-center transition cursor-pointer"
        >
          <ArrowRight size={19} />
        </motion.button>

        <div className="flex items-center gap-2.5">
          <ExpressiveShapeBadge shape="clover" tone="primary" size={42}>
            <Calculator size={19} />
          </ExpressiveShapeBadge>
          <div>
            <h2 className="text-base font-extrabold text-m3-on-surface">
              محاسبه‌گر وام و اقساط
            </h2>
            <p className="text-[11px] text-m3-on-surface-variant">
              محاسبه دقیق قسط ماهانه و مجموع سود
            </p>
          </div>
        </div>
      </div>

      {/* فرم ورودی‌ها */}
      <div className="bg-m3-surface-container rounded-[30px] p-5 space-y-5 border border-m3-outline-variant/30">
        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            مبلغ وام (تومان)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="مثلاً ۱۰۰۰۰۰۰۰۰"
            className="m3-field w-full p-4 text-lg font-black text-left m3-num"
            dir="ltr"
          />
          {Number(amount) > 0 && (
            <p className="text-[11px] font-bold text-m3-primary mt-1.5 pr-1">
              {numberToPersianWords(Number(amount))} تومان
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-m3-on-surface-variant pr-1">
              نرخ سود (درصد)
            </label>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="m3-field w-full p-3.5 text-sm font-extrabold text-center m3-num"
              dir="ltr"
            />
            <div className="flex gap-1.5">
              {RATE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRate(preset)}
                  className={`flex-1 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer m3-num ${
                    rate === preset
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : 'bg-m3-surface-high text-m3-on-surface-variant hover:bg-m3-surface-highest'
                  }`}
                >
                  {Number(preset).toLocaleString('fa-IR')}٪
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-m3-on-surface-variant pr-1">
              مدت بازپرداخت (ماه)
            </label>
            <input
              type="number"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className="m3-field w-full p-3.5 text-sm font-extrabold text-center m3-num"
              dir="ltr"
            />
            <div className="flex gap-1">
              {MONTH_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonths(preset)}
                  className={`flex-1 py-1.5 rounded-full text-[10px] font-extrabold transition cursor-pointer m3-num ${
                    months === preset
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : 'bg-m3-surface-high text-m3-on-surface-variant hover:bg-m3-surface-highest'
                  }`}
                >
                  {Number(preset).toLocaleString('fa-IR')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* کارت نتیجه محاسبه */}
      {Number(amount) > 0 && monthlyVal > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={M3_SPRINGS.defaultSpatial}
          className="m3-hero-surface rounded-[32px] p-6 space-y-5 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)] text-center"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-m3-primary-container text-m3-on-primary-container text-[11px] font-extrabold">
            <Sparkles size={13} />
            قسط ماهانه تقریبی
          </span>

          <div className="space-y-1">
            <p className="text-3xl m3-display m3-num text-m3-primary" dir="ltr">
              {monthlyVal.toLocaleString('fa-IR')}{' '}
              <span className="text-xs font-bold text-m3-on-surface-variant">تومان</span>
            </p>
            <p className="text-xs font-medium text-m3-on-surface-variant">
              {numberToPersianWords(monthlyVal)} تومان در ماه
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="bg-m3-surface-low/90 rounded-[22px] p-3.5">
              <span className="text-[10px] font-bold text-m3-on-surface-variant block">
                مجموع بازپرداخت
              </span>
              <span className="text-sm font-black text-m3-on-surface m3-num block mt-1" dir="ltr">
                {totalRepayment.toLocaleString('fa-IR')}
              </span>
            </div>
            <div className="bg-m3-tertiary-container/65 text-m3-on-tertiary-container rounded-[22px] p-3.5">
              <span className="text-[10px] font-bold opacity-85 block">کل سود وام</span>
              <span className="text-sm font-black m3-num block mt-1" dir="ltr">
                {totalInterest.toLocaleString('fa-IR')}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}