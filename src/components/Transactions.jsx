import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Plus,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  Tag,
  PieChart,
  Trash2,
  FolderPlus,
  ShoppingBag,
  Eye,
  Download,
  ListPlus,
  Sparkles,
} from 'lucide-react';
import {
  ExpressiveButton,
  ExpressiveProgressBar,
  ExpressiveSegmentedTabs,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'خوراکی و سوپرمارکت', type: 'expense', color: '#f59e0b' },
  { id: 'cat-2', name: 'اجاره و مسکن', type: 'expense', color: '#ef4444' },
  { id: 'cat-3', name: 'حمل و نقل', type: 'expense', color: '#3b82f6' },
  { id: 'cat-4', name: 'حقوق و درآمد', type: 'income', color: '#10b981' },
];

export default function Transactions({ onBack }) {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('list');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [selectedMultiTx, setSelectedMultiTx] = useState(null);

  const [isMultiItem, setIsMultiItem] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [items, setItems] = useState([{ id: 1, name: '', amount: '' }]);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [newCatColor, setNewCatColor] = useState('#0b5bd3');

  useEffect(() => {
    const savedTx = JSON.parse(localStorage.getItem('alive_transactions') || '[]');
    const savedCats = JSON.parse(localStorage.getItem('alive_categories'));

    setTransactions(savedTx);
    if (savedCats && savedCats.length > 0) {
      setCategories(savedCats);
    } else {
      setCategories(DEFAULT_CATEGORIES);
      localStorage.setItem('alive_categories', JSON.stringify(DEFAULT_CATEGORIES));
    }
  }, []);

  const handleAddItemRow = () => {
    setItems([...items, { id: Date.now(), name: '', amount: '' }]);
  };

  const handleRemoveItemRow = (id) => {
    if (items.length === 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const handleItemChange = (id, field, value) => {
    setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const calculateTotalMultiAmount = () => {
    return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();

    let newTx = null;
    const selectedCat = categories.find((c) => c.id === categoryId);

    if (isMultiItem) {
      const validItems = items.filter((i) => i.name.trim() !== '' && Number(i.amount) > 0);
      if (validItems.length === 0) return;

      const totalCalculated = calculateTotalMultiAmount();

      newTx = {
        id: 'tx-' + Date.now(),
        title: storeName.trim() ? `خرید از ${storeName}` : 'خرید چندمحصولی',
        storeName: storeName.trim() || 'فروشگاه نامشخص',
        amount: totalCalculated,
        type: 'expense',
        categoryId: categoryId || 'cat-1',
        categoryName: selectedCat ? selectedCat.name : 'خوراکی و سوپرمارکت',
        categoryColor: selectedCat ? selectedCat.color : '#f59e0b',
        isMultiItem: true,
        items: validItems.map((i) => ({ name: i.name, amount: Number(i.amount) })),
        createdAt: Date.now(),
      };
    } else {
      if (!title || !amount || !categoryId) return;

      newTx = {
        id: 'tx-' + Date.now(),
        title,
        amount: Number(amount),
        type,
        categoryId,
        categoryName: selectedCat ? selectedCat.name : 'متفرقه',
        categoryColor: selectedCat ? selectedCat.color : '#64748b',
        isMultiItem: false,
        createdAt: Date.now(),
      };
    }

    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));

    setTitle('');
    setAmount('');
    setStoreName('');
    setItems([{ id: 1, name: '', amount: '' }]);
    setIsMultiItem(false);
    setShowAddTxModal(false);
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName) return;

    const newCat = {
      id: 'cat-' + Date.now(),
      name: newCatName,
      type: newCatType,
      color: newCatColor,
    };

    const updated = [...categories, newCat];
    setCategories(updated);
    localStorage.setItem('alive_categories', JSON.stringify(updated));

    setNewCatName('');
    setShowAddCatModal(false);
  };

  const handleDeleteTx = (id) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));
  };

  const exportToExcel = () => {
    if (transactions.length === 0) return;

    let csvContent = '\uFEFFعنوان,مبلغ (تومان),نوع,دسته‌بندی,نوع خرید,اقلام فاکتور,تاریخ\n';

    transactions.forEach((tx) => {
      const typeStr = tx.type === 'income' ? 'درآمد' : 'هزینه';
      const multiStr = tx.isMultiItem ? 'چندمحصولی' : 'تک‌محصولی';
      const itemsDetail =
        tx.isMultiItem && tx.items
          ? tx.items.map((i) => `${i.name} (${i.amount})`).join(' - ')
          : '-';
      const dateStr = new Date(tx.createdAt).toLocaleDateString('fa-IR');

      csvContent += `"${tx.title}",${tx.amount},"${typeStr}","${tx.categoryName}","${multiStr}","${itemsDetail}","${dateStr}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const categoryStats = categories
    .filter((c) => c.type === 'expense')
    .map((cat) => {
      const catTotal = transactions
        .filter((t) => t.categoryId === cat.id)
        .reduce((sum, t) => sum + t.amount, 0);
      const percentage = totalExpense > 0 ? Math.round((catTotal / totalExpense) * 100) : 0;
      return { ...cat, total: catTotal, percentage };
    })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const filteredTransactions = transactions.filter((t) => {
    if (selectedCategoryFilter === 'all') return true;
    return t.categoryId === selectedCategoryFilter;
  });

  return (
    <div className="space-y-5 text-right pb-20">
      {/* هدر صفحه */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={M3_SPRINGS.fastSpatial}
            onClick={onBack}
            aria-label="بازگشت"
            className="w-10 h-10 rounded-full bg-m3-surface-high hover:bg-m3-surface-highest text-m3-on-surface flex items-center justify-center transition cursor-pointer"
          >
            <ArrowRight size={19} />
          </motion.button>
          <div className="flex items-center gap-2">
            <ExpressiveShapeBadge shape="scallop" tone="secondary" size={40}>
              <Wallet size={18} />
            </ExpressiveShapeBadge>
            <h2 className="text-base font-extrabold text-m3-on-surface">
              مدیریت تراکنش‌ها
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ExpressiveButton
            variant="secondary"
            size="xs"
            onClick={exportToExcel}
            title="دانلود خروجی اکسل"
          >
            <Download size={13} />
            <span>اکسل</span>
          </ExpressiveButton>

          <ExpressiveButton
            variant="tonal"
            size="xs"
            onClick={() => setShowAddCatModal(true)}
          >
            <FolderPlus size={13} />
            <span>دسته</span>
          </ExpressiveButton>
        </div>
      </div>

      {/* کارت‌های خلاصه درآمد و هزینه */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-m3-secondary-container/75 text-m3-on-secondary-container p-4 rounded-[26px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold opacity-85">مجموع درآمد</p>
            <p className="text-base font-black m3-num mt-1" dir="ltr">
              {totalIncome.toLocaleString('fa-IR')}
            </p>
          </div>
          <ArrowUpCircle size={26} className="opacity-70" />
        </div>

        <div className="bg-m3-error-container/75 text-m3-on-error-container p-4 rounded-[26px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold opacity-85">مجموع هزینه</p>
            <p className="text-base font-black m3-num mt-1" dir="ltr">
              {totalExpense.toLocaleString('fa-IR')}
            </p>
          </div>
          <ArrowDownCircle size={26} className="opacity-70" />
        </div>
      </div>

      {/* تب‌های M3 Expressive */}
      <ExpressiveSegmentedTabs
        layoutId="tx-page-tabs"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: 'list', label: 'لیست تراکنش‌ها' },
          { value: 'stats', label: 'آمار دسته‌بندی‌ها', icon: PieChart },
        ]}
      />

      {/* تب آمار */}
      {activeTab === 'stats' && (
        <div className="bg-m3-surface-container rounded-[30px] p-5 space-y-4 border border-m3-outline-variant/30">
          <h4 className="text-xs font-extrabold text-m3-on-surface">
            سهم هر دسته‌بندی از هزینه‌ها
          </h4>

          {categoryStats.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <ExpressiveShapeBadge shape="burst" tone="primary" size={48} className="mx-auto">
                <PieChart size={20} />
              </ExpressiveShapeBadge>
              <p className="text-xs font-bold text-m3-on-surface-variant">
                هنوز هیچ هزینه‌ای ثبت نشده است.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {categoryStats.map((stat) => (
                <div key={stat.id} className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="flex items-center gap-2 text-m3-on-surface font-bold">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: stat.color }}
                      />
                      {stat.name}
                    </span>
                    <div className="flex items-center gap-2 m3-num">
                      <span className="text-m3-on-surface-variant font-bold">
                        {stat.percentage.toLocaleString('fa-IR')}٪
                      </span>
                      <span className="text-m3-on-surface font-extrabold">
                        {stat.total.toLocaleString('fa-IR')} تومان
                      </span>
                    </div>
                  </div>
                  <ExpressiveProgressBar
                    value={stat.percentage}
                    customColor={stat.color}
                    height={10}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* تب لیست */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="m3-field px-4 py-3 text-xs font-bold flex-1 cursor-pointer"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <ExpressiveButton
              variant="filled"
              size="sm"
              onClick={() => {
                setType('expense');
                setCategoryId(categories.find((c) => c.type === 'expense')?.id || '');
                setShowAddTxModal(true);
              }}
            >
              <Plus size={16} />
              <span>ثبت تراکنش</span>
            </ExpressiveButton>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="bg-m3-surface-container rounded-[28px] p-10 text-center space-y-3 border border-m3-outline-variant/30">
              <ExpressiveShapeBadge shape="scallop" tone="primary" size={52} className="mx-auto">
                <Sparkles size={22} />
              </ExpressiveShapeBadge>
              <p className="text-xs font-bold text-m3-on-surface-variant">
                هیچ تراکنشی در این فیلتر یافت نشد.
              </p>
            </div>
          ) : (
            <div className="m3-list-group">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="m3-list-item m3-list-item-interactive bg-m3-surface-container px-4 py-3.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ExpressiveShapeBadge
                      shape={tx.isMultiItem ? 'scallop' : 'clover'}
                      customColor={tx.categoryColor}
                      size={40}
                    >
                      {tx.isMultiItem ? <ShoppingBag size={17} /> : <Tag size={17} />}
                    </ExpressiveShapeBadge>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-m3-on-surface font-extrabold truncate">
                          {tx.title}
                        </p>
                        {tx.isMultiItem && (
                          <span className="bg-m3-tertiary-container text-m3-on-tertiary-container text-[9px] px-2 py-0.5 rounded-full font-extrabold shrink-0">
                            فاکتور ({tx.items?.length || 0})
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-m3-on-surface-variant block mt-0.5">
                        {tx.categoryName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {tx.isMultiItem && (
                      <button
                        type="button"
                        onClick={() => setSelectedMultiTx(tx)}
                        className="w-8 h-8 rounded-full bg-m3-tertiary-container text-m3-on-tertiary-container flex items-center justify-center transition cursor-pointer"
                        title="مشاهده فاکتور"
                      >
                        <Eye size={14} />
                      </button>
                    )}
                    <span
                      className={`m3-num font-extrabold text-xs px-2.5 py-1 rounded-full ${
                        tx.type === 'income'
                          ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                          : 'bg-m3-surface-high text-m3-on-surface'
                      }`}
                      dir="ltr"
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {tx.amount.toLocaleString('fa-IR')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteTx(tx.id)}
                      aria-label="حذف تراکنش"
                      className="w-8 h-8 rounded-full bg-m3-surface-high hover:bg-m3-error-container text-m3-on-surface-variant hover:text-m3-on-error-container flex items-center justify-center transition cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* شیت افزودن تراکنش */}
      <ExpressiveSheet
        isOpen={showAddTxModal}
        onClose={() => setShowAddTxModal(false)}
        title="ثبت تراکنش جدید"
        subtitle="ثبت ساده یا فاکتور چندمحصولی"
      >
        <form onSubmit={handleAddTransaction} className="space-y-4">
          <ExpressiveSegmentedTabs
            layoutId="tx-modal-mode"
            value={isMultiItem ? 'multi' : 'single'}
            onChange={(val) => {
              const multi = val === 'multi';
              setIsMultiItem(multi);
              if (multi) setType('expense');
            }}
            options={[
              { value: 'single', label: 'تراکنش معمولی', icon: Tag },
              { value: 'multi', label: 'خرید چندمحصولی', icon: ListPlus, tone: 'tertiary' },
            ]}
          />

          {isMultiItem ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  نام فروشگاه / مکان خرید
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="مثلاً سوپرمارکت محله، کوروش..."
                  className="m3-field w-full p-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  دسته‌بندی اصلی فاکتور
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="m3-field w-full p-3 text-xs font-bold"
                >
                  {categories
                    .filter((c) => c.type === 'expense')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-m3-outline-variant/40">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-m3-tertiary">اقلام خرید</span>
                  <ExpressiveButton
                    variant="tertiary"
                    size="xs"
                    onClick={handleAddItemRow}
                  >
                    <Plus size={12} />
                    <span>افزودن کالا</span>
                  </ExpressiveButton>
                </div>

                {items.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-m3-surface-high text-m3-on-surface-variant flex items-center justify-center text-[10px] font-extrabold m3-num shrink-0">
                      {(index + 1).toLocaleString('fa-IR')}
                    </span>
                    <input
                      type="text"
                      placeholder="نام کالا"
                      value={item.name}
                      onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                      className="m3-field flex-1 p-2.5 text-xs"
                      required
                    />
                    <input
                      type="number"
                      placeholder="مبلغ"
                      value={item.amount}
                      onChange={(e) => handleItemChange(item.id, 'amount', e.target.value)}
                      className="m3-field w-28 p-2.5 text-xs text-center m3-num font-bold"
                      dir="ltr"
                      required
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(item.id)}
                        className="w-8 h-8 rounded-full bg-m3-surface-high hover:bg-m3-error-container text-m3-on-surface-variant hover:text-m3-on-error-container flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}

                <div className="bg-m3-tertiary-container/65 text-m3-on-tertiary-container p-3.5 rounded-[20px] flex justify-between items-center text-xs mt-2">
                  <span className="font-bold">جمع کل فاکتور:</span>
                  <span className="m3-num font-black text-sm">
                    {calculateTotalMultiAmount().toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <ExpressiveSegmentedTabs
                layoutId="tx-single-type"
                value={type}
                onChange={(val) => {
                  setType(val);
                  setCategoryId(categories.find((c) => c.type === val)?.id || '');
                }}
                options={[
                  { value: 'expense', label: 'هزینه (برداشت)', tone: 'error' },
                  { value: 'income', label: 'درآمد (واریز)', tone: 'secondary' },
                ]}
              />

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  عنوان تراکنش
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً خرید نان، کرایه تاکسی..."
                  className="m3-field w-full p-3 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  مبلغ (تومان)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="۰"
                  className="m3-field w-full p-3 text-sm text-left m3-num font-extrabold"
                  dir="ltr"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  دسته‌بندی
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="m3-field w-full p-3 text-xs font-bold"
                  required
                >
                  {categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          )}

          <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full mt-2">
            ثبت نهایی تراکنش
          </ExpressiveButton>
        </form>
      </ExpressiveSheet>

      {/* شیت جزئیات فاکتور */}
      <ExpressiveSheet
        isOpen={Boolean(selectedMultiTx)}
        onClose={() => setSelectedMultiTx(null)}
        title={selectedMultiTx?.title || 'جزئیات فاکتور'}
        subtitle={
          selectedMultiTx ? `فروشگاه: ${selectedMultiTx.storeName}` : undefined
        }
      >
        {selectedMultiTx && (
          <div className="space-y-4">
            <div className="m3-list-group max-h-60 overflow-y-auto custom-scrollbar">
              {selectedMultiTx.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="m3-list-item bg-m3-surface-container px-4 py-3 flex justify-between items-center text-xs"
                >
                  <span className="font-bold text-m3-on-surface">{item.name}</span>
                  <span className="text-m3-tertiary m3-num font-extrabold">
                    {item.amount.toLocaleString('fa-IR')} تومان
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-m3-error-container text-m3-on-error-container p-4 rounded-[22px] flex justify-between items-center text-xs font-extrabold">
              <span>مجموع فاکتور</span>
              <span className="m3-num text-base font-black">
                {selectedMultiTx.amount.toLocaleString('fa-IR')} تومان
              </span>
            </div>
          </div>
        )}
      </ExpressiveSheet>

      {/* شیت ساخت دسته‌بندی */}
      <ExpressiveSheet
        isOpen={showAddCatModal}
        onClose={() => setShowAddCatModal(false)}
        title="ایجاد دسته‌بندی جدید"
        subtitle="دسته‌بندی شخصی خود را اضافه کنید"
      >
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              نام دسته‌بندی
            </label>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="مثلاً پوشاک، باشگاه..."
              className="m3-field w-full p-3.5 text-sm"
              required
            />
          </div>

          <ExpressiveSegmentedTabs
            layoutId="new-cat-type"
            value={newCatType}
            onChange={setNewCatType}
            options={[
              { value: 'expense', label: 'هزینه', tone: 'error' },
              { value: 'income', label: 'درآمد', tone: 'secondary' },
            ]}
          />

          <div className="flex items-center justify-between bg-m3-surface-container p-3.5 rounded-[20px]">
            <span className="text-xs font-bold text-m3-on-surface">رنگ نشانگر</span>
            <div className="flex items-center gap-2.5">
              <span className="text-xs text-m3-on-surface-variant font-mono" dir="ltr">
                {newCatColor}
              </span>
              <input
                type="color"
                value={newCatColor}
                onChange={(e) => setNewCatColor(e.target.value)}
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-m3-outline-variant cursor-pointer bg-transparent"
              />
            </div>
          </div>

          <ExpressiveButton type="submit" variant="filled" size="lg" className="w-full">
            ایجاد دسته‌بندی
          </ExpressiveButton>
        </form>
      </ExpressiveSheet>
    </div>
  );
}