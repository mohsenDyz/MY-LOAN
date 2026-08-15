import React from 'react';
import { Copy, X, Flame, ShieldAlert, Sparkles } from 'lucide-react';

export default function SecretCodesDrawer({ isOpen, onClose }) {
  if (!isOpen) return null;

  const secretCodes = [
    { code: 'fat burning', name: 'کالری‌شمار هوشمند', desc: 'مدیریت وعده‌ها، دیتابیس خوراکی‌ها و گزارش کالری روزانه/هفتگی/ماهانه' },
    { code: 'quit smoke', name: 'ترک سیگار و عادت‌ها', desc: 'محاسبه روزهای پاکی و پول ذخیره‌شده' },
  ];

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    alert(`کد "${code}" کپی شد!`);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex justify-end z-50 animate-in fade-in duration-200">
      <div className="bg-[#131927] border-l border-[#1f293d] w-full max-w-sm h-full p-6 space-y-6 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1f293d] pb-4">
          <div className="flex items-center gap-2 text-amber-400">
            <Sparkles size={20} />
            <h3 className="font-bold text-sm text-white">کدهای مخفی برنامه</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          {secretCodes.map((item) => (
            <div key={item.code} className="bg-[#182032] border border-[#232f48] p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                  {item.code}
                </span>
                <button
                  onClick={() => handleCopy(item.code)}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] bg-[#131927] px-2.5 py-1 rounded-lg border border-[#232f48]"
                >
                  <Copy size={13} />
                  <span>کپی</span>
                </button>
              </div>
              <h4 className="text-xs font-bold text-white pt-1">{item.name}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}