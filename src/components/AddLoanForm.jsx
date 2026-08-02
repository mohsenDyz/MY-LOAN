import React from 'react';
import { numberToPersianWords } from '../utils/numberToWords';
import { X, Calendar, DollarSign, FileText, Bookmark } from 'lucide-react';

export default function AddLoanForm({
  isOpen,
  onClose,
  title,
  setTitle,
  totalAmount,
  setTotalAmount,
  installments,
  setInstallments,
  payDay,
  setPayDay,
  note,
  setNote,
  handleAddLoan
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-[#131927] border border-[#1f293d] p-6 rounded-t-[32px] sm:rounded-3xl max-w-md w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* هدر مدال */}
        <div className="flex items-center justify-between border-b border-[#1f293d] pb-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
            <span>افزودن وام جدید</span>
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#182032] text-slate-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleAddLoan} className="space-y-4">
          
          {/* عنوان وام */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">عنوان وام / قسط</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="مثلاً: وام بانک ملی، قسط ماشین..." 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 pr-10 rounded-2xl text-sm text-white transition outline-none" 
                required 
              />
              <Bookmark size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

         {/* مبلغ کل وام */}
<div>
  <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">مبلغ کل وام (تومان)</label>
  <div className="relative">
    <input 
      type="text" 
      inputMode="numeric"
      placeholder="۰" 
      value={totalAmount} 
      onChange={e => {
        const rawValue = e.target.value.replace(/[^0-9]/g, '');
        setTotalAmount(rawValue);
      }} 
      className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 pl-14 pr-10 rounded-2xl text-lg font-bold text-white text-left font-mono transition outline-none" 
      dir="ltr" 
      required 
    />
    <DollarSign size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium pointer-events-none">
      تومان
    </span>
  </div>

  {/* نمایش سه رقم سه رقم و به حروف */}
  {totalAmount && (
    <div className="mt-2 p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-1">
      <p className="text-xs text-blue-300 font-bold text-right dir-ltr">
        {Number(totalAmount).toLocaleString('fa-IR')} تومان
      </p>
      <p className="text-[11px] text-blue-400 font-medium text-right">
        {numberToPersianWords(Number(totalAmount))} تومان
      </p>
    </div>
  )}
</div>

          {/* تعداد اقساط و روز پرداخت */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">تعداد اقساط (ماه)</label>
              <input 
                type="number" 
                placeholder="مثلاً ۱۲" 
                value={installments} 
                onChange={e => setInstallments(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 rounded-2xl text-sm font-bold text-white text-center font-mono transition outline-none" 
                required 
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">روز سررسید (۱ تا ۳۱)</label>
              <div className="relative">
                <input 
                  type="number" 
                  min="1"
                  max="31"
                  placeholder="مثلاً ۲۵" 
                  value={payDay} 
                  onChange={e => setPayDay(e.target.value)} 
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 pr-9 rounded-2xl text-sm font-bold text-white text-center font-mono transition outline-none" 
                />
                <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          {/* محاسبه خودکار مبلغ قسط ماهانه */}
          {totalAmount && installments && Number(installments) > 0 && (
            <div className="p-3.5 bg-[#182032] border border-[#232f48] rounded-2xl flex items-center justify-between">
              <span className="text-xs text-slate-400">مبلغ هر قسط حدوداً:</span>
              <span className="text-sm font-bold text-emerald-400 font-mono" dir="ltr">
                {Math.round(Number(totalAmount) / Number(installments)).toLocaleString('fa-IR')} تومان
              </span>
            </div>
          )}

          {/* یادداشت */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">یادداشت (اختیاری)</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="توضیحات اضافی..." 
                value={note} 
                onChange={e => setNote(e.target.value)} 
                className="w-full bg-[#182032] border border-[#232f48] focus:border-blue-500 p-3.5 pr-10 rounded-2xl text-xs text-white transition outline-none" 
              />
              <FileText size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* دکمه ثبت */}
          <div className="pt-2">
            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white text-sm py-4 rounded-2xl font-bold transition shadow-lg shadow-blue-600/20"
            >
              ثبت وام جدید
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}