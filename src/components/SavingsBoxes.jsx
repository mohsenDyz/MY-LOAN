import React, { useState } from 'react';
import { PiggyBank, Plus, ArrowUpRight, ArrowDownLeft, Trash2 } from 'lucide-react';
import { numberToPersianWords } from '../utils/numberToWords';

export default function SavingsBoxes({ boxes, balance, handleAddBox, handleTransferBox, handleDeleteBox }) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  
  // modal transfer
  const [activeBox, setActiveBox] = useState(null);
  const [transferType, setTransferType] = useState('deposit'); // deposit or withdraw
  const [amount, setAmount] = useState('');

  const submitNewBox = (e) => {
    e.preventDefault();
    if (!title || !goal) return;
    handleAddBox(title, Number(goal));
    setTitle('');
    setGoal('');
  };

  const submitTransfer = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0 || !activeBox) return;
    handleTransferBox(activeBox.id, transferType, Number(amount));
    setActiveBox(null);
    setAmount('');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* فرم افزودن صندوق */}
      <section className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-md">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-100">
          <PiggyBank className="text-purple-400" size={22} />
          ایجاد صندوق پس‌انداز جدید (طرح بلوبانک)
        </h3>
        <form onSubmit={submitNewBox} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input 
            type="text" 
            placeholder="عنوان صندوق (مثلاً: خرید گوشی، سفر)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            required
          />
          <div>
            <input 
              type="number" 
              placeholder="مبلغ هدف (تومان)"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 text-left"
              dir="ltr"
              required
            />
            {goal && <p className="text-[11px] text-purple-400 mt-1">{numberToPersianWords(Number(goal))}</p>}
          </div>
          <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-medium p-2.5 rounded-lg text-sm flex items-center justify-center gap-2">
            <Plus size={18} /> ساخت صندوق
          </button>
        </form>
      </section>

      {/* لیست صندوق‌ها */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {boxes.map((box) => {
          const progress = Math.min(Math.round(((box.current || 0) / (box.goal || 1)) * 100), 100);
          return (
            <div key={box.id} className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4 relative">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-lg text-slate-100">{box.title}</h4>
                  <p className="text-xs text-slate-400">هدف: {box.goal?.toLocaleString()} تومان</p>
                </div>
                <button onClick={() => handleDeleteBox(box)} className="text-slate-500 hover:text-red-400 p-1">
                  <Trash2 size={16} />
                </button>
              </div>

              {/* نوار پیشرفت */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>موجودی صندوق: <strong className="text-purple-400">{box.current?.toLocaleString()} تومان</strong></span>
                  <span>{progress}٪</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-700">
                  <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
              </div>

              {/* دکمه‌های واریز/برداشت */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => { setActiveBox(box); setTransferType('deposit'); }}
                  className="w-full bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 text-xs py-2 rounded-lg flex items-center justify-center gap-1 transition"
                >
                  <ArrowDownLeft size={14} /> واریز به صندوق
                </button>
                <button
                  onClick={() => { setActiveBox(box); setTransferType('withdraw'); }}
                  className="w-full bg-amber-600/20 hover:bg-amber-600 text-amber-400 hover:text-white border border-amber-500/30 text-xs py-2 rounded-lg flex items-center justify-center gap-1 transition"
                >
                  <ArrowUpRight size={14} /> برداشت از صندوق
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* مدال جابه‌جایی پول */}
      {activeBox && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 p-6 rounded-2xl max-w-sm w-full border border-slate-700 space-y-4">
            <h4 className="font-bold text-lg text-slate-100">
              {transferType === 'deposit' ? `واریز به ${activeBox.title}` : `برداشت از ${activeBox.title}`}
            </h4>
            <p className="text-xs text-slate-400">
              موجودی قابل استفاده شما: {balance.toLocaleString()} تومان
            </p>
            <form onSubmit={submitTransfer} className="space-y-3">
              <div>
                <input 
                  type="number" 
                  placeholder="مبلغ (تومان)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 text-left"
                  dir="ltr"
                  required
                />
                {amount && <p className="text-[11px] text-purple-400 mt-1">{numberToPersianWords(Number(amount))}</p>}
              </div>
              <div className="flex gap-2">
                <button type="submit" className="w-full bg-blue-600 text-white text-xs py-2.5 rounded-lg font-bold">
                  تایید و انتقال
                </button>
                <button type="button" onClick={() => setActiveBox(null)} className="w-full bg-slate-700 text-slate-300 text-xs py-2.5 rounded-lg">
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}