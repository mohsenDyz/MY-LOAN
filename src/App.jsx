import React, { useState, useEffect } from 'react';
import {
  getLoans,
  saveLoan,
  toggleInstallmentStatus,
  getTransactions,
  saveTransaction,
  deleteTransaction,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loans, setLoans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showMore, setShowMore] = useState(false);
  const [copied, setCopied] = useState(false);

  // فرم افزودن وام
  const [loanForm, setLoanForm] = useState({
    title: '',
    totalAmount: '',
    installmentAmount: '',
    totalCount: '',
    startDate: new Date().toISOString().split('T')[0],
    loanCode: '',
    note: '',
  });

  // فرم افزودن تراکنش (درآمد / هزینه)
  const [txForm, setTxForm] = useState({
    title: '',
    amount: '',
    type: 'EXPENSE',
    category: 'عمومی',
    date: new Date().toISOString().split('T')[0],
  });

  const refreshData = () => {
    setLoans(getLoans());
    setTransactions(getTransactions());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // ثبت وام
  const handleLoanSubmit = (e) => {
    e.preventDefault();
    if (!loanForm.title || !loanForm.installmentAmount || !loanForm.totalCount) {
      alert('لطفاً فیلدهای ضروری را پر کنید.');
      return;
    }

    saveLoan({
      title: loanForm.title,
      totalAmount:
        Number(loanForm.totalAmount) ||
        Number(loanForm.installmentAmount) * Number(loanForm.totalCount),
      installmentAmount: Number(loanForm.installmentAmount),
      totalCount: Number(loanForm.totalCount),
      startDate: loanForm.startDate,
      loanCode: loanForm.loanCode,
      note: loanForm.note,
    });

    alert('وام با موفقیت ثبت شد!');
    setLoanForm({
      title: '',
      totalAmount: '',
      installmentAmount: '',
      totalCount: '',
      startDate: new Date().toISOString().split('T')[0],
      loanCode: '',
      note: '',
    });
    refreshData();
    setActiveTab('dashboard');
  };

  // ثبت درآمد یا هزینه
  const handleTxSubmit = (e) => {
    e.preventDefault();
    if (!txForm.title || !txForm.amount) {
      alert('عنوان و مبلغ را وارد کنید.');
      return;
    }

    saveTransaction(txForm);
    setTxForm({
      title: '',
      amount: '',
      type: 'EXPENSE',
      category: 'عمومی',
      date: new Date().toISOString().split('T')[0],
    });
    refreshData();
  };

  const handleDeleteTx = (id) => {
    if (confirm('آیا از حذف این مورد اطمینان دارید؟')) {
      const updated = deleteTransaction(id);
      setTransactions(updated);
    }
  };

  const handleToggle = (loanId, instId) => {
    const updated = toggleInstallmentStatus(loanId, instId);
    setLoans(updated);
    if (selectedLoan) {
      const updatedLoan = updated.find((l) => l.id === selectedLoan.id);
      setSelectedLoan(updatedLoan);
    }
  };

  const handleCopyCode = (code) => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // محاسبات آمارها
  let totalRemainingAmount = 0;
  const allPendingInstallments = [];
  loans.forEach((loan) => {
    loan.installments.forEach((inst) => {
      if (inst.status === 'PENDING') {
        totalRemainingAmount += inst.amount;
        allPendingInstallments.push({ ...inst, loanTitle: loan.title, loanId: loan.id });
      }
    });
  });
  allPendingInstallments.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const totalIncome = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 dir-rtl text-right font-sans">
      {/* هدر */}
      <header className="bg-indigo-600 text-white p-4 text-center font-bold shadow-md">
        مدیریت اقساط و دخل‌وخرج
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        {selectedLoan ? (
          /* جزئیات وام */
          <div className="space-y-4">
            <button
              onClick={() => setSelectedLoan(null)}
              className="text-sm font-bold text-indigo-600 flex items-center gap-1 hover:underline"
            >
              ➔ بازگشت به داشبورد
            </button>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selectedLoan.title}</h2>
                  <p className="text-xs text-gray-400 mt-1">
                    مبلغ هر قسط: {selectedLoan.installmentAmount.toLocaleString('fa-IR')} تومان
                  </p>
                </div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  {Math.round(
                    (selectedLoan.installments.filter((i) => i.status === 'PAID').length /
                      selectedLoan.totalCount) *
                      100
                  )}
                  ٪ تسویه
                </span>
              </div>

              {selectedLoan.loanCode && (
                <div className="bg-gray-50 p-3 rounded-xl flex items-center justify-between border border-gray-100">
                  <div>
                    <span className="text-xs text-gray-400 block">شماره تسهیلات / کد پرداخت:</span>
                    <span className="font-mono font-bold text-sm text-gray-700">
                      {selectedLoan.loanCode}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(selectedLoan.loanCode)}
                    className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100"
                  >
                    {copied ? 'کپی شد! ✓' : 'کپی کد'}
                  </button>
                </div>
              )}

              {selectedLoan.note && (
                <p className="text-xs text-gray-500 bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                  💡 {selectedLoan.note}
                </p>
              )}
            </div>

            <h3 className="font-bold text-gray-800 text-sm">جدول اقساط</h3>
            <div className="space-y-2">
              {selectedLoan.installments.map((inst) => {
                const isPaid = inst.status === 'PAID';
                return (
                  <div
                    key={inst.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                      isPaid ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          isPaid ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {inst.installmentNumber}
                      </span>
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isPaid ? 'text-gray-400 line-through' : 'text-gray-800'
                          }`}
                        >
                          {inst.amount.toLocaleString('fa-IR')} تومان
                        </p>
                        <p className="text-xs text-gray-400">سررسید: {inst.dueDate}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggle(selectedLoan.id, inst.id)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {isPaid ? 'پرداخت شده ✓' : 'ثبت پرداخت'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'dashboard' ? (
          /* تب اقساط (داشبورد اصلى) */
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-5 rounded-2xl shadow-lg">
              <p className="text-indigo-100 text-xs font-medium mb-1">مجموع اقساط باقی‌مانده</p>
              <h1 className="text-2xl font-extrabold mb-3">
                {totalRemainingAmount.toLocaleString('fa-IR')} <span className="text-sm font-normal">تومان</span>
              </h1>
              <div className="flex justify-between items-center text-xs bg-white/10 p-2.5 rounded-xl backdrop-blur-sm">
                <span>وام‌های فعال: {loans.length}</span>
                <span>اقساط در انتظار: {allPendingInstallments.length}</span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-800 mb-3 text-sm">اقساط پیش‌رو</h3>
              {allPendingInstallments.length === 0 ? (
                <div className="bg-white border border-dashed border-gray-200 p-6 rounded-2xl text-center text-gray-400 text-sm">
                  هیچ قسط پرداختی پیش‌رویی ندارید! 🎉
                </div>
              ) : (
                <div className="space-y-2.5">
                  {allPendingInstallments.slice(0, 4).map((inst) => (
                    <div
                      key={inst.id}
                      className="bg-white p-3.5 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm">{inst.loanTitle}</h4>
                        <p className="text-xs text-gray-500 mt-1">
                          قسط {inst.installmentNumber} • سررسید: {inst.dueDate}
                        </p>
                        <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                          {inst.amount.toLocaleString('fa-IR')} تومان
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle(inst.loanId, inst.id)}
                        className="bg-indigo-50 text-indigo-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-indigo-600 hover:text-white transition"
                      >
                        ثبت پرداخت
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-bold text-gray-800 mb-3 text-sm">لیست وام‌ها</h3>
              {loans.length === 0 ? (
                <div className="bg-white p-5 rounded-2xl text-center text-gray-400 text-sm border border-gray-100">
                  هنوز وامی ثبت نکرده‌اید.
                </div>
              ) : (
                <div className="space-y-3">
                  {loans.map((loan) => {
                    const paidCount = loan.installments.filter((i) => i.status === 'PAID').length;
                    const progressPercent = Math.round((paidCount / loan.totalCount) * 100);

                    return (
                      <div
                        key={loan.id}
                        onClick={() => setSelectedLoan(loan)}
                        className="bg-white p-4 rounded-xl border border-gray-100 cursor-pointer hover:border-indigo-200 transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold text-gray-800">{loan.title}</h4>
                            <p className="text-xs text-gray-400 mt-0.5">
                              هر قسط: {loan.installmentAmount.toLocaleString('fa-IR')} تومان
                            </p>
                          </div>
                          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                            {paidCount} از {loan.totalCount}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden mt-3">
                          <div
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'finance' ? (
          /* تب دخل و خرج (درآمد و هزینه) */
          <div className="space-y-5">
            {/* کارت کارت بالانس */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <span className="text-xs text-gray-500">بالانس کلی (درآمد - هزینه)</span>
                <span
                  className={`text-lg font-extrabold ${
                    netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {netBalance.toLocaleString('fa-IR')} تومان
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                  <span className="text-xs text-emerald-600 block mb-1">کل درآمدها</span>
                  <span className="font-bold text-emerald-700 text-sm">
                    {totalIncome.toLocaleString('fa-IR')}
                  </span>
                </div>
                <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
                  <span className="text-xs text-rose-600 block mb-1">کل هزینه‌ها</span>
                  <span className="font-bold text-rose-700 text-sm">
                    {totalExpenses.toLocaleString('fa-IR')}
                  </span>
                </div>
              </div>
            </div>

            {/* فرم جدید ثبت تراکنش */}
            <form
              onSubmit={handleTxSubmit}
              className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3"
            >
              <h3 className="font-bold text-gray-800 text-sm">ثبت درآمد / هزینه جدید</h3>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTxForm({ ...txForm, type: 'EXPENSE' })}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
                    txForm.type === 'EXPENSE'
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  ➖ هزینه
                </button>
                <button
                  type="button"
                  onClick={() => setTxForm({ ...txForm, type: 'INCOME' })}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
                    txForm.type === 'INCOME'
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  ➕ درآمد
                </button>
              </div>

              <input
                type="text"
                placeholder="عنوان (مثلاً: حقوق / خرید سوپرمارکت)"
                required
                className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                value={txForm.title}
                onChange={(e) => setTxForm({ ...txForm, title: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="مبلغ (تومان)"
                  required
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                />
                <input
                  type="date"
                  required
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-sm outline-none"
                  value={txForm.date}
                  onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs hover:bg-indigo-700 transition"
              >
                ثبت تراکنش
              </button>
            </form>

            {/* لیست تراکنش‌های اخیر */}
            <div>
              <h3 className="font-bold text-gray-800 mb-3 text-sm">تاریخچه تراکنش‌ها</h3>
              {transactions.length === 0 ? (
                <div className="bg-white p-5 rounded-2xl text-center text-gray-400 text-sm border border-gray-100">
                  تراکنشی ثبت نشده است.
                </div>
              ) : (
                <div className="space-y-2">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="bg-white p-3 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            tx.type === 'INCOME' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        <div>
                          <h4 className="font-bold text-gray-800 text-xs">{tx.title}</h4>
                          <p className="text-[10px] text-gray-400">{tx.date}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`font-bold text-xs ${
                            tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tx.type === 'INCOME' ? '+' : '-'} {tx.amount.toLocaleString('fa-IR')}
                        </span>
                        <button
                          onClick={() => handleDeleteTx(tx.id)}
                          className="text-gray-300 hover:text-rose-500 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* فرم افزودن وام */
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">ثبت وام یا خرید قسطی جدید</h2>
            <form
              onSubmit={handleLoanSubmit}
              className="space-y-4 bg-white p-5 rounded-2xl border border-gray-100"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان (مثلاً: وام مسکن)*
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="نام وام یا خرید"
                  value={loanForm.title}
                  onChange={(e) => setLoanForm({ ...loanForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مبلغ هر قسط (تومان)*
                </label>
                <input
                  type="number"
                  required
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="۲۵۰۰۰۰۰"
                  value={loanForm.installmentAmount}
                  onChange={(e) =>
                    setLoanForm({ ...loanForm, installmentAmount: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تعداد کل اقساط*
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="۱۲"
                    value={loanForm.totalCount}
                    onChange={(e) => setLoanForm({ ...loanForm, totalCount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تاریخ اولین قسط*
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    value={loanForm.startDate}
                    onChange={(e) => setLoanForm({ ...loanForm, startDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowMore(!showMore)}
                  className="text-sm text-indigo-600 font-medium flex items-center gap-1 focus:outline-none"
                >
                  {showMore ? '▲ بستن اطلاعات تکمیلی' : '▼ اطلاعات تکمیلی و کد تسهیلات'}
                </button>

                {showMore && (
                  <div className="mt-3 space-y-3 pt-3 border-t border-gray-100">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        شماره تسهیلات / کد پرداخت
                      </label>
                      <input
                        type="text"
                        className="w-full p-2.5 border border-gray-200 rounded-xl text-left dir-ltr focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="123456789"
                        value={loanForm.loanCode}
                        onChange={(e) => setLoanForm({ ...loanForm, loanCode: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        مبلغ کل وام (تومان)
                      </label>
                      <input
                        type="number"
                        className="w-full p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="محاسبه خودکار"
                        value={loanForm.totalAmount}
                        onChange={(e) => setLoanForm({ ...loanForm, totalAmount: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">یادداشت</label>
                      <textarea
                        className="w-full p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        rows="2"
                        placeholder="مثلاً: کارت بانک ملی"
                        value={loanForm.note}
                        onChange={(e) => setLoanForm({ ...loanForm, note: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
              >
                ذخیره و ساخت اقساط
              </button>
            </form>
          </div>
        )}
      </main>

      {/* منوی ناوبری پایین */}
      {!selectedLoan && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg max-w-md mx-auto z-50">
          <div className="flex justify-around items-center h-14">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex flex-col items-center text-xs font-bold transition ${
                activeTab === 'dashboard' ? 'text-indigo-600' : 'text-gray-400'
              }`}
            >
              <span className="text-base">📊</span>
              <span>اقساط</span>
            </button>

            <button
              onClick={() => setActiveTab('finance')}
              className={`flex flex-col items-center text-xs font-bold transition ${
                activeTab === 'finance' ? 'text-indigo-600' : 'text-gray-400'
              }`}
            >
              <span className="text-base">💳</span>
              <span>دخل و خرج</span>
            </button>

            <button
              onClick={() => setActiveTab('add')}
              className={`flex flex-col items-center text-xs font-bold transition ${
                activeTab === 'add' ? 'text-indigo-600' : 'text-gray-400'
              }`}
            >
              <span className="text-base">➕</span>
              <span>افزودن وام</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}