import React, { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';

export default function LoanCalculator({ onBack }) {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('23');
  const [months, setMonths] = useState('12');

  const calculateMonthly = () => {
    const P = Number(amount);
    const r = (Number(rate) / 100) / 12;
    const n = Number(months);
    if (!P || !r || !n) return 0;
    const monthly = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return Math.round(monthly);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-[#1f293d] pb-3">
        <button onClick={onBack} className="p-1.5 bg-[#182032] text-slate-300 rounded-xl">
          <ArrowRight size={18} />
        </button>
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Calculator size={18} className="text-blue-400" />
          محاسبه‌گر وام و اقساط
        </h3>
      </div>

      <div className="bg-[#131927] border border-[#1f293d] p-4 rounded-2xl space-y-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">مبلغ وام (تومان)</label>
          <input 
            type="number" 
            value={amount} 
            onChange={e => setAmount(e.target.value)}
            placeholder="مثلا 100000000"
            className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white font-mono outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">نرخ سود (درصد)</label>
            <input 
              type="number" 
              value={rate} 
              onChange={e => setRate(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white font-mono outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">مدت بازپرداخت (ماه)</label>
            <input 
              type="number" 
              value={months} 
              onChange={e => setMonths(e.target.value)}
              className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-xl text-xs text-white font-mono outline-none"
            />
          </div>
        </div>

        {amount > 0 && (
          <div className="mt-4 p-3 bg-blue-600/10 border border-blue-500/30 rounded-xl text-center space-y-1">
            <p className="text-[11px] text-slate-400">قسط ماهانه تقریبی:</p>
            <p className="text-lg font-black text-blue-400 font-mono">
              {calculateMonthly().toLocaleString('fa-IR')} تومان
            </p>
          </div>
        )}
      </div>
    </div>
  );
}