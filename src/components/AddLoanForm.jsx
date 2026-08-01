import React from 'react';
import { Plus, X } from 'lucide-react';

export default function AddLoanForm({ 
  isOpen, 
  onClose, 
  title, setTitle, 
  totalAmount, setTotalAmount, 
  installments, setInstallments, 
  payDay, setPayDay, 
  note, setNote, 
  handleAddLoan 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center p-0">
      <div className="bg-[#111726] border-t border-[#1d283d] rounded-t-[32px] w-full max-w-md p-6 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto">
        
        {/* دستگیره بالای شیت */}
        <div className="w-12 h-1 bg-[#27354e] rounded-full mx-auto -mt-2 mb-2" />

        {/* هدر فرم */}
        <div className="flex items-center justify-between pb-2">
          <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2">
            افزودن وام جدید
          </h3>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full bg-[#182338] border border-[#2a3c5e] flex items-center justify-center text-blue-400"
          >
            <Plus size={18} className="rotate-45" />
          </button>
        </div>

        <form onSubmit={handleAddLoan} className="space-y-4">
          
          {/* 1. نام وام / صندوق */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              نام وام / صندوق
            </label>
            <input 
              type="text" 
              placeholder="مثلاً: وام خانوادگی، بانک ملی" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white outline-none transition" 
              required 
            />
          </div>

          {/* 2. مبلغ کل (تومان) */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              مبلغ کل (تومان)
            </label>
            <input 
              type="number" 
              placeholder="۵۰,۰۰۰,۰۰۰" 
              value={totalAmount} 
              onChange={e => setTotalAmount(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white text-left font-mono outline-none transition" 
              dir="ltr" 
              required 
            />
          </div>

          {/* 3. تعداد اقساط (ماه) */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              تعداد اقساط (ماه)
            </label>
            <input 
              type="number" 
              placeholder="۱۰" 
              value={installments} 
              onChange={e => setInstallments(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white text-left font-mono outline-none transition" 
              dir="ltr" 
              required 
            />
          </div>

          {/* 4. روز سررسید قسط در ماه */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              روز سررسید قسط در ماه
            </label>
            <input 
              type="text" 
              placeholder="۵ هر ماه" 
              value={payDay} 
              onChange={e => setPayDay(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white outline-none transition" 
            />
          </div>

          {/* 5. یادداشت / توضیحات */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              یادداشت / توضیحات (اختیاری)
            </label>
            <input 
              type="text" 
              placeholder="شماره حساب، ضامن و..." 
              value={note} 
              onChange={e => setNote(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3.5 rounded-2xl text-xs text-white outline-none transition" 
            />
          </div>

          {/* دکمه ثبت وام */}
          <div className="pt-2">
            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl text-sm transition active:scale-[0.98] shadow-lg shadow-blue-600/30"
            >
              ثبت وام
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}