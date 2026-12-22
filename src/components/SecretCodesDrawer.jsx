import React from 'react';
import { Copy, Sparkles } from 'lucide-react';
import { ExpressiveButton, ExpressiveSheet } from './m3/ExpressiveUI';

export default function SecretCodesDrawer({ isOpen, onClose }) {
  const secretCodes = [
    {
      code: 'fat burning',
      name: 'کالری‌شمار هوشمند',
      desc: 'مدیریت وعده‌ها، دیتابیس خوراکی‌ها و گزارش کالری روزانه/هفتگی/ماهانه',
    },
    {
      code: 'alive',
      name: 'ترک سیگار و عادت‌ها',
      desc: 'کاهش تدریجی هوشمند، تایمر خویشتن‌داری و نقشه راه فازها',
    },
  ];

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    alert(`کد «${code}» کپی شد!`);
  };

  return (
    <ExpressiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="کدهای مخفی برنامه"
      subtitle="کد را کپی کرده و در بخش امکانات وارد کنید"
      centerOnDesktop={false}
    >
      <div className="m3-list-group">
        {secretCodes.map((item) => (
          <div
            key={item.code}
            className="m3-list-item bg-m3-surface-container p-4 space-y-2.5 text-right"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold bg-m3-tertiary-container text-m3-on-tertiary-container px-3 py-1 rounded-full">
                <Sparkles size={12} />
                {item.code}
              </span>
              <ExpressiveButton
                variant="tonal"
                size="xs"
                onClick={() => handleCopy(item.code)}
              >
                <Copy size={13} />
                <span>کپی</span>
              </ExpressiveButton>
            </div>
            <h4 className="text-xs font-extrabold text-m3-on-surface">{item.name}</h4>
            <p className="text-[11px] text-m3-on-surface-variant leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </ExpressiveSheet>
  );
}