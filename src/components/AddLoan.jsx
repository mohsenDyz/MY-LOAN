import React, { useState } from 'react';
import { saveLoan } from '../utils/storage';

export default function AddLoan({ onLoanAdded }) {
  const [showMore, setShowMore] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    totalAmount: '',
    installmentAmount: '',
    totalCount: '',
    startDate: new Date().toISOString().split('T')[0],
    loanCode: '',
    note: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.installmentAmount || !formData.totalCount) {
      alert('لطفاً فیلدهای ضروری را پر کنید.');
      return;
    }

    saveLoan({
      title: formData.title,
      totalAmount: Number(formData.totalAmount) || (Number(formData.installmentAmount) * Number(formData.totalCount)),
      installmentAmount: Number(formData.installmentAmount),
      totalCount: Number(formData.totalCount),
      startDate: formData.startDate,
      loanCode: formData.loanCode,
      note: formData.note
    });

    alert('وام با موفقیت ثبت شد!');
    onLoanAdded(); // بازگشت به داشبورد
  };

  return (
    <div className="max-w-md mx-auto p-4 dir-rtl text-right">
      <h2 className="text-xl font-bold mb-4 text-gray-800">ثبت وام یا خرید قسطی جدید</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        {/* عنوان وام */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">عنوان (مثلاً: وام مسکن)*</label>
          <input
            type="text"
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="نام وام یا خرید"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        {/* مبلغ هر قسط */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ هر قسط (تومان)*</label>
          <input
            type="number"
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="۲,۵۰۰,۰۰۰"
            value={formData.installmentAmount}
            onChange={(e) => setFormData({ ...formData, installmentAmount: e.target.value })}
          />
        </div>

        {/* تعداد اقساط و تاریخ شروع */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">تعداد کل اقساط*</label>
            <input
              type="number"
              required
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="۱۲"
              value={formData.totalCount}
              onChange={(e) => setFormData({ ...formData, totalCount: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ اولین قسط*</label>
            <input
              type="date"
              required
              className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
          </div>
        </div>

        {/* بخش اطلاعات اختیاری (آکاردئون) */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowMore(!showMore)}
            className="text-sm text-indigo-600 font-medium flex items-center gap-1 focus:outline-none"
          >
            {showMore ? '▲ بستن اطلاعات تکمیلی' : '▼ اطلاعات تکمیلی و کد تسهیلات (اختیاری)'}
          </button>

          {showMore && (
            <div className="mt-3 space-y-3 pt-3 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">شماره تسهیلات / کد پرداخت بانک</label>
                <input
                  type="text"
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-left dir-ltr focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="123456789"
                  value={formData.loanCode}
                  onChange={(e) => setFormData({ ...formData, loanCode: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">مبلغ کل وام (تومان)</label>
                <input
                  type="number"
                  className="w-full p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="خودکار از ضرب تعداد در قسط محاسبه می‌شود"
                  value={formData.totalAmount}
                  onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">یادداشت</label>
                <textarea
                  className="w-full p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  rows="2"
                  placeholder="مثلاً: شماره کارت بانک ملی"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>

        {/* دکمه ثبت */}
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
        >
          ذخیره و ساخت اقساط
        </button>
      </form>
    </div>
  );
}