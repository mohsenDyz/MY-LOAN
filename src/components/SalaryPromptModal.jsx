import React, { useState } from 'react';
import { Wallet, CheckCircle2, Calendar } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';

export default function SalaryPromptModal({ isOpen, onClose, onConfirmSalary }) {
  const [salaryAmount, setSalaryAmount] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!salaryAmount || Number(salaryAmount) <= 0) return;
    onConfirmSalary(Number(salaryAmount));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-slate-800 border border-blue-500/30 p-6 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl relative">
        
        {/* آیکون بالای مودال */}
        <div className="w-12 h-12 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center mx-auto border border-blue-500/30">
          <Wallet size={24} />
        </div>

        <div className="text-center space-y-1">
          <h3 className="font-bold text-base text-slate-100 flex items-center justify-center gap-1.5">
            <Calendar size={16} className="text-blue-400" />
            امروز اول ماه است!
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            آیا حقوق یا درآمد این ماه شما واریز شده است؟ می‌توانید مستقیم به موجودی اضافه کنید.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">مبلغ حقوق واریزی (تومان):</label>
            <input 
              type="number" 
              placeholder="مثلاً: ۱۵۰۰۰۰۰۰"
              value={salaryAmount}
              onChange={(e) => setSalaryAmount(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-slate-100 text-left font-mono focus:outline-none focus:border-blue-500"
              dir="ltr"
              autoFocus
              required
            />
            {salaryAmount && (
              <p className="text-[11px] text-blue-400 mt-1.5 text-right font-medium">
                {numberToPersianWords(Number(salaryAmount))}
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <button 
              type="submit" 
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 transition"
            >
              <CheckCircle2 size={15} /> ثبت در موجودی
            </button>
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs py-2.5 rounded-xl transition"
            >
              هنوز نه / بعداً
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}