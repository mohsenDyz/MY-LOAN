import React, { useState, useRef, useEffect } from 'react';
import { Plus, ChevronDown, ArrowDownRight, ArrowUpRight, ShoppingBag, Receipt, Tag } from 'lucide-react';

export default function Dashboard({ 
  balance = 0, 
  totalAssets = 0, 
  transactions = [], 
  onOpenAddModal // تابعی که نوع تراکنش را دریافت می‌کند: onOpenAddModal('single') یا onOpenAddModal('multi')
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // بستن دراپ‌داون با کلیک بیرون از آن
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectOption = (type) => {
    setIsDropdownOpen(false);
    if (onOpenAddModal) {
      onOpenAddModal(type); // 'single' یا 'multi'
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans -m-4 pb-24 flex flex-col justify-between select-none text-right">
      
      {/* 1. Header & Balance Section */}
      <div className="pt-8 pb-4 px-6 text-center space-y-3">
        <p className="text-[13px] text-[#3b82f6] font-medium tracking-wide">
          موجودی قابل خرج اصلی
        </p>

        <div className="flex items-center justify-center gap-2" dir="ltr">
          <span className={`text-4xl font-extrabold tracking-tight ${balance < 0 ? 'text-rose-400' : 'text-white'}`}>
            {balance.toLocaleString('fa-IR')}
          </span>
          <span className="text-sm text-slate-400 font-normal">تومان</span>
        </div>

        <div className="pt-2">
          <p className="text-[12px] text-slate-400">
            کل دارایی (موجودی + صندوق‌ها):{' '}
            <span className={`font-medium dir-ltr inline-block mr-1 ${totalAssets < 0 ? 'text-rose-400' : 'text-[#10b981]'}`}>
              {totalAssets.toLocaleString('fa-IR')} تومان
            </span>
          </p>
        </div>
      </div>

      {/* 2. Double Action Button with Dropdown */}
      <div className="px-5 my-4 relative" ref={dropdownRef}>
        <div className="flex items-center gap-2">
          {/* دکمه اصلی: باز کردن ثبت سریع */}
          <button 
            onClick={() => handleSelectOption('single')}
            className="flex-1 bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] text-[#60a5fa] py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition active:scale-[0.98]"
          >
            <Plus size={20} className="text-[#3b82f6]" />
            <span>دخل و خرج</span>
          </button>
          
          {/* دکمه فلش: باز کردن دراپ‌داون انتخاب نوع خرید */}
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] p-3.5 rounded-2xl text-[#60a5fa] transition active:scale-[0.98] ${
              isDropdownOpen ? 'bg-[#162038] border-[#3b82f6]' : ''
            }`}
          >
            <ChevronDown size={20} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* منوی دراپ‌داون */}
        {isDropdownOpen && (
          <div className="absolute left-5 top-full mt-2 w-52 bg-[#131927] border border-[#232f48] rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <button
              onClick={() => handleSelectOption('single')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#182032] text-xs font-bold text-slate-200 transition text-right"
            >
              <Tag size={16} className="text-blue-400" />
              <span>ثبت تک خرید (معمولی)</span>
            </button>

            <button
              onClick={() => handleSelectOption('multi')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#182032] text-xs font-bold text-amber-400 transition text-right"
            >
              <Receipt size={16} className="text-amber-400" />
              <span>ثبت فاکتور (چندمحصولی)</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Recent Transactions */}
      <div className="bg-[#131927] border-t border-[#1f293d] rounded-t-[32px] p-5 pt-3 space-y-4 flex-1 mt-2 shadow-2xl">
        <div className="w-12 h-1 bg-[#27354e] rounded-full mx-auto mb-5" />

        <h3 className="text-sm font-bold text-slate-200 text-right pr-1 mb-3">
          تراکنش‌های اخیر
        </h3>

        <div className="space-y-3">
          {transactions && transactions.length > 0 ? (
            transactions.map((tx, idx) => {
              const isExpense = tx.type === 'expense' || (tx.amount && Number(tx.amount) < 0);
              const amountValue = Math.abs(Number(tx.amount) || 0);

              return (
                <div key={tx.id || idx} className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isExpense 
                        ? 'bg-[#2b1724] border border-[#4a1d2e] text-[#f87171]' 
                        : 'bg-[#122c27] border border-[#18473c] text-[#34d399]'
                    }`}>
                      {tx.isMultiItem ? <ShoppingBag size={18} className="text-amber-400" /> : (isExpense ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-200 block text-right">
                          {tx.title || (isExpense ? 'هزینه' : 'درآمد')}
                        </span>
                        {tx.isMultiItem && (
                          <span className="bg-amber-500/10 text-amber-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                            فاکتور
                          </span>
                        )}
                      </div>
                      {tx.categoryName && (
                        <span className="text-[10px] text-slate-400 block text-right">
                          {tx.categoryName}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className={isExpense ? "bg-[#3b1825] border border-[#5c2032] px-3 py-1.5 rounded-xl" : "bg-[#0e352b] border border-[#145242] px-3 py-1.5 rounded-xl"}>
                    <span className={`text-xs font-bold ${isExpense ? 'text-[#f87171]' : 'text-[#34d399]'}`} dir="ltr">
                      {isExpense ? '-' : '+'}{amountValue.toLocaleString('fa-IR')} تومان
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 border border-dashed border-[#1f293d] rounded-2xl">
              <p className="text-xs text-slate-400">هنوز هیچ تراکنشی ثبت نشده است</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}