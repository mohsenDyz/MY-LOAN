import React from 'react';
import { ShoppingCart, TrendingUp, Plus, ChevronDown, ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function Dashboard({ 
  balance = 0, 
  totalAssets = 0, 
  transactions = [], 
  onOpenAddModal 
}) {
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans -m-4 pb-24 flex flex-col justify-between select-none">
      
      {/* 1. Header & Balance Section */}
      <div className="pt-8 pb-4 px-6 text-center space-y-3">
        <p className="text-[13px] text-[#3b82f6] font-medium tracking-wide">
          موجودی قابل خرج اصلی
        </p>

        {/* Display Amount (کامپیوتی از پروپس) */}
        <div className="flex items-center justify-center gap-2" dir="ltr">
          <span className={`text-4xl font-extrabold tracking-tight ${balance < 0 ? 'text-rose-400' : 'text-white'}`}>
            {balance.toLocaleString('fa-IR')}
          </span>
          <span className="text-sm text-slate-400 font-normal">تومان</span>
        </div>

        {/* Total Assets Subtitle */}
        <div className="pt-2">
          <p className="text-[12px] text-slate-400">
            کل دارایی (موجودی + صندوق‌ها):{' '}
            <span className={`font-medium dir-ltr inline-block mr-1 ${totalAssets < 0 ? 'text-rose-400' : 'text-[#10b981]'}`}>
              {totalAssets.toLocaleString('fa-IR')} تومان
            </span>
          </p>
        </div>
      </div>

      {/* 2. Double Action Button (+ دخل و خرج | v) */}
      <div className="px-5 my-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={onOpenAddModal}
            className="flex-1 bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] text-[#60a5fa] py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition active:scale-[0.98]"
          >
            <Plus size={20} className="text-[#3b82f6]" />
            <span>دخل و خرج</span>
          </button>
          
          <button 
            onClick={onOpenAddModal}
            className="bg-[#101728] hover:bg-[#162038] border border-[#1e2d4d] p-3.5 rounded-2xl text-[#60a5fa] transition active:scale-[0.98]"
          >
            <ChevronDown size={20} />
          </button>
        </div>
      </div>

      {/* 3. Bottom Sheet Transactions Container */}
      <div className="bg-[#131927] border-t border-[#1f293d] rounded-t-[32px] p-5 pt-3 space-y-4 flex-1 mt-2 shadow-2xl">
        
        {/* Sheet Pill Handle */}
        <div className="w-12 h-1 bg-[#27354e] rounded-full mx-auto mb-5" />

        <h3 className="text-sm font-bold text-slate-200 text-right pr-1 mb-3">
          تراکنش‌های اخیر
        </h3>

        {/* Transactions List */}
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
                      {isExpense ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-200 block text-right">
                        {tx.title || (isExpense ? 'هزینه' : 'درآمد')}
                      </span>
                      {tx.category && (
                        <span className="text-[10px] text-slate-400 block text-right">
                          {tx.category}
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
            /* پیام در صورت خالی بودن لیست تراکنش‌ها */
            <div className="text-center py-8 border border-dashed border-[#1f293d] rounded-2xl">
              <p className="text-xs text-slate-400">هنوز هیچ تراکنشی ثبت نشده است</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}