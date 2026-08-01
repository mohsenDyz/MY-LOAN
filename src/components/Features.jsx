import React, { useState } from 'react';
import { PiggyBank, Users, Calculator, ArrowLeft, ChevronRight, Plus } from 'lucide-react';

export default function Features({ setActiveTab }) {
  const [activeSubTab, setActiveSubTab] = useState('main'); // main | calculator | savings

  // استیت‌های مربوط به محاسبه‌گر وام
  const [calcAmount, setCalcAmount] = useState('100000000');
  const [calcMonths, setCalcMonths] = useState('12');
  const [calcInterest, setCalcInterest] = useState('23');

  // محاسبات آنلاین محاسبه‌گر
  const principal = Number(calcAmount) || 0;
  const months = Number(calcMonths) || 1;
  const interestRate = Number(calcInterest) || 0;

  // فرمول محاسبه قسط ماهانه و سود وام
  const monthlyInterestRate = interestRate / 100 / 12;
  const monthlyPayment = monthlyInterestRate > 0
    ? Math.round((principal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, months)) / (Math.pow(1 + monthlyInterestRate, months) - 1))
    : Math.round(principal / months);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - principal;

  // ۱. نمایش صفحه محاسبه‌گر وام
  if (activeSubTab === 'calculator') {
    return (
      <div className="space-y-5 pb-24 animate-in fade-in duration-200">
        <div className="flex items-center gap-2 border-b border-[#1d283d] pb-3">
          <button onClick={() => setActiveSubTab('main')} className="p-1.5 rounded-xl bg-[#182338] text-slate-300">
            <ChevronRight size={20} />
          </button>
          <h3 className="font-bold text-base text-slate-100">محاسبه‌گر اقساط و سود وام</h3>
        </div>

        <div className="bg-[#111726] border border-[#1d283d] p-4 rounded-3xl space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">مبلغ وام (تومان)</label>
            <input 
              type="number" 
              value={calcAmount} 
              onChange={e => setCalcAmount(e.target.value)} 
              className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3 rounded-2xl text-xs text-white dir-ltr font-mono outline-none" 
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">تعداد بازپرداخت (ماه)</label>
              <input 
                type="number" 
                value={calcMonths} 
                onChange={e => setCalcMonths(e.target.value)} 
                className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3 rounded-2xl text-xs text-white dir-ltr font-mono outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">درصد سود سالانه (%)</label>
              <input 
                type="number" 
                value={calcInterest} 
                onChange={e => setCalcInterest(e.target.value)} 
                className="w-full bg-[#0a0f1d] border border-[#1d283d] focus:border-blue-500 p-3 rounded-2xl text-xs text-white dir-ltr font-mono outline-none" 
              />
            </div>
          </div>
        </div>

        {/* نتیجه محاسبات */}
        <div className="bg-[#111726] border border-[#1d283d] p-4 rounded-3xl space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">مبلغ قسط ماهانه:</span>
            <span className="font-bold text-emerald-400 text-sm dir-ltr">{monthlyPayment.toLocaleString('fa-IR')} تومان</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">کل سود وام:</span>
            <span className="font-bold text-amber-400 dir-ltr">{Math.max(0, totalInterest).toLocaleString('fa-IR')} تومان</span>
          </div>
          <div className="flex justify-between items-center text-xs pt-2 border-t border-[#1d283d]">
            <span className="text-slate-400">مبلغ بازپرداخت کل:</span>
            <span className="font-bold text-blue-400 dir-ltr">{totalPayment.toLocaleString('fa-IR')} تومان</span>
          </div>
        </div>
      </div>
    );
  }

  // ۲. صفحه اصلی بخش امکانات (Hub)
  const featuresList = [
    {
      id: 'calculator',
      title: 'محاسبه‌گر وام و تسهیلات',
      desc: 'محاسبه دقیق اقساط، سود و مبلغ بازپرداخت کل',
      icon: Calculator,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      action: () => setActiveSubTab('calculator')
    },
    {
      id: 'savings',
      title: 'صندوق‌های پس‌انداز',
      desc: 'هدف‌گذاری و ذخیره پول برای خریدهای آینده',
      icon: PiggyBank,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      action: () => alert('بخش صندوق پس‌انداز آماده فراخوانی است')
    },
    {
      id: 'family',
      title: 'مدیریت مالی خانواده',
      desc: 'اشتراک‌گذاری حساب‌ها و مدیریت اعضای خانواده',
      icon: Users,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      action: () => setActiveTab('profile')
    }
  ];

  return (
    <div className="space-y-4 pb-24 animate-in fade-in duration-200">
      <h3 className="text-base font-bold text-slate-100 mb-4">امکانات و ابزارها</h3>
      
      <div className="grid gap-3">
        {featuresList.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={item.action}
              className="bg-[#111726] border border-[#1d283d] p-4 rounded-3xl flex items-center justify-between text-right hover:border-slate-700 transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-100">{item.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
              <ArrowLeft size={18} className="text-slate-500" />
            </button>
          );
        })}
      </div>
    </div>
  );
}