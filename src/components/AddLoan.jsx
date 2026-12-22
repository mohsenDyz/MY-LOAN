import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CreditCard } from 'lucide-react';
import { saveLoan } from '../utils/storage';
import { ExpressiveButton, ExpressiveShapeBadge } from './m3/ExpressiveUI';

export default function AddLoan({ onLoanAdded }) {
  const [showMore, setShowMore] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    totalAmount: '',
    installmentAmount: '',
    totalCount: '',
    startDate: new Date().toISOString().split('T')[0],
    loanCode: '',
    note: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.installmentAmount || !formData.totalCount) {
      alert('لطفاً فیلدهای ضروری را پر کنید.');
      return;
    }

    saveLoan({
      title: formData.title,
      totalAmount:
        Number(formData.totalAmount) ||
        Number(formData.installmentAmount) * Number(formData.totalCount),
      installmentAmount: Number(formData.installmentAmount),
      totalCount: Number(formData.totalCount),
      startDate: formData.startDate,
      loanCode: formData.loanCode,
      note: formData.note,
    });

    alert('وام با موفقیت ثبت شد!');
    if (onLoanAdded) onLoanAdded();
  };

  return (
    <div className="max-w-md mx-auto p-4 text-right space-y-4" dir="rtl">
      <div className="flex items-center gap-3">
        <ExpressiveShapeBadge shape="clover" tone="primary" size={44}>
          <CreditCard size={20} />
        </ExpressiveShapeBadge>
        <div>
          <h2 className="text-lg font-extrabold text-m3-on-surface">
            ثبت وام یا خرید قسطی جدید
          </h2>
          <p className="text-xs text-m3-on-surface-variant">
            ساخت خودکار جدول اقساط
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-m3-surface-container p-5 rounded-[30px] border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]"
      >
        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            عنوان (مثلاً: وام مسکن)*
          </label>
          <input
            type="text"
            required
            className="m3-field w-full p-3.5 text-sm"
            placeholder="نام وام یا خرید"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
            مبلغ هر قسط (تومان)*
          </label>
          <input
            type="number"
            required
            className="m3-field w-full p-3.5 text-sm font-bold text-left m3-num"
            dir="ltr"
            placeholder="۲,۵۰۰,۰۰۰"
            value={formData.installmentAmount}
            onChange={(e) =>
              setFormData({ ...formData, installmentAmount: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              تعداد کل اقساط*
            </label>
            <input
              type="number"
              required
              className="m3-field w-full p-3.5 text-sm font-bold text-center m3-num"
              placeholder="۱۲"
              value={formData.totalCount}
              onChange={(e) =>
                setFormData({ ...formData, totalCount: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              تاریخ اولین قسط*
            </label>
            <input
              type="date"
              required
              className="m3-field w-full p-3.5 text-xs font-bold"
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
            />
          </div>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowMore(!showMore)}
            className="text-xs text-m3-primary font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            {showMore ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            <span>
              {showMore
                ? 'بستن اطلاعات تکمیلی'
                : 'اطلاعات تکمیلی و کد تسهیلات (اختیاری)'}
            </span>
          </button>

          {showMore && (
            <div className="mt-3 space-y-3 pt-3 border-t border-m3-outline-variant/40">
              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  شماره تسهیلات / کد پرداخت بانک
                </label>
                <input
                  type="text"
                  className="m3-field w-full p-3 text-xs text-left font-mono"
                  dir="ltr"
                  placeholder="123456789"
                  value={formData.loanCode}
                  onChange={(e) =>
                    setFormData({ ...formData, loanCode: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  مبلغ کل وام (تومان)
                </label>
                <input
                  type="number"
                  className="m3-field w-full p-3 text-xs text-left m3-num"
                  dir="ltr"
                  placeholder="خودکار از ضرب تعداد در قسط محاسبه می‌شود"
                  value={formData.totalAmount}
                  onChange={(e) =>
                    setFormData({ ...formData, totalAmount: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  یادداشت
                </label>
                <textarea
                  className="m3-field w-full p-3 text-xs"
                  rows="2"
                  placeholder="مثلاً: شماره کارت بانک ملی"
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                />
              </div>
            </div>
          )}
        </div>

        <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full">
          ذخیره و ساخت اقساط
        </ExpressiveButton>
      </form>
    </div>
  );
}