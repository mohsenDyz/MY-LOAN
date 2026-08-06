import React from 'react';
import { CreditCard, Calendar, DollarSign, Clock, FileText, X } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';

export default function AddLoanForm({
  isOpen,
  onClose,
  title, setTitle,
  principalAmount, setPrincipalAmount, // اصل وام دریافتی
  monthlyAmount, setMonthlyAmount,     // مبلغ دقیق هر قسط
  installments, setInstallments,       // تعداد اقساط
  payDay, setPayDay,                   // روز سررسید (مثلاً ۱۵ام)
  note, setNote,
  handleAddLoan
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-[#131927] border border-[#1f293d] p-6 rounded-t-[32px] sm:rounded-3xl max-w-md w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
          <h3 className="font-bold text-slate-100 text-sm">ثبت وام جدید</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleAddLoan} className="space-y-3.5">
          {/* عنوان وام */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1 text-right">عنوان وام</label>
            <input 
              type="text" 
              placeholder="مثلاً: وام بانک ملی، وام ازدواج" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white outline-none" 
              required 
            />
          </div>

          {/* اصل مبلغ دریافتی */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1 text-right">اصل مبلغ دریافتی (تومان)</label>
            <input 
              type="text" 
              inputMode="numeric"
              placeholder="مثلاً: ۱۰۰,۰۰۰,۰۰۰" 
              value={principalAmount} 
              onChange={e => setPrincipalAmount(e.target.value.replace(/[^0-9]/g, ''))} 
              className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white text-left font-mono outline-none" 
              dir="ltr"
              required 
            />
          </div>

          {/* مبلغ دقیق هر قسط */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1 text-right">مبلغ دقیق هر قسط (تومان)</label>
            <input 
              type="text" 
              inputMode="numeric"
              placeholder="مثلاً: ۴,۲۰۰,۰۰۰" 
              value={monthlyAmount} 
              onChange={e => setMonthlyAmount(e.target.value.replace(/[^0-9]/g, ''))} 
              className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white text-left font-mono outline-none" 
              dir="ltr"
              required 
            />
            {monthlyAmount && (
              <p className="text-[10px] text-blue-400 mt-1 text-right">
                {numberToPersianWords(Number(monthlyAmount))} تومان
              </p>
            )}
          </div>

          {/* تعداد اقساط + روز سررسید */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 text-right">تعداد اقساط (ماه)</label>
              <input 
                type="number" 
                placeholder="۳۶" 
                value={installments} 
                onChange={e => setInstallments(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white text-center font-mono outline-none" 
                required 
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 text-right">روز سررسید هر ماه</label>
              <input 
                type="number" 
                min="1" 
                max="31" 
                placeholder="مثلاً ۵ یا ۱۵" 
                value={payDay} 
                onChange={e => setPayDay(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white text-center font-mono outline-none" 
                required 
              />
            </div>
          </div>

          {/* یادداشت */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1 text-right">توضیحات / یادداشت (اختیاری)</label>
            <input 
              type="text" 
              placeholder="مثلاً: ضامن علی..." 
              value={note} 
              onChange={e => setNote(e.target.value)} 
              className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3 rounded-2xl text-xs text-white outline-none" 
            />
          </div>

          <div className="pt-2">
            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs py-3.5 rounded-2xl font-bold transition shadow-lg shadow-blue-600/20"
            >
              ذخیره وام
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}