import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Plus, Wallet, ArrowUpCircle, ArrowDownCircle, 
  Tag, PieChart, Trash2, FolderPlus, X, ShoppingBag, Eye, Download, ListPlus
} from 'lucide-react';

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

  // مودال‌ها
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [selectedMultiTx, setSelectedMultiTx] = useState(null); // برای مشاهده جزئیات فاکتور

  // حالت ثبت چند محصولی
  const [isMultiItem, setIsMultiItem] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [items, setItems] = useState([{ id: 1, name: '', amount: '' }]);

  // فرم تراکنش ساده
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');

  // فرم دسته‌بندی جدید
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [newCatColor, setNewCatColor] = useState('#8b5cf6');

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

  // مدیریت آیتم‌های چندمحصولی
  const handleAddItemRow = () => {
    setItems([...items, { id: Date.now(), name: '', amount: '' }]);
  };

  const handleRemoveItemRow = (id) => {
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
  };

  const handleItemChange = (id, field, value) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const calculateTotalMultiAmount = () => {
    return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  };

  // ثبت تراکنش جدید
  const handleAddTransaction = (e) => {
    e.preventDefault();

    let newTx = null;
    const selectedCat = categories.find(c => c.id === categoryId);

    if (isMultiItem) {
      const validItems = items.filter(i => i.name.trim() !== '' && Number(i.amount) > 0);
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
        items: validItems.map(i => ({ name: i.name, amount: Number(i.amount) })),
        createdAt: Date.now()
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
        createdAt: Date.now()
      };
    }

    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));

    // ریست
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
      color: newCatColor
    };

    const updated = [...categories, newCat];
    setCategories(updated);
    localStorage.setItem('alive_categories', JSON.stringify(updated));

    setNewCatName('');
    setShowAddCatModal(false);
  };

  const handleDeleteTx = (id) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));
  };

  // دانلود خروجی اکسل (CSV)
  const exportToExcel = () => {
    if (transactions.length === 0) return;

    let csvContent = "\uFEFFعنوان,مبلغ (تومان),نوع,دسته‌بندی,نوع خرید,اقلام فاکتور,تاریخ\n";

    transactions.forEach(tx => {
      const typeStr = tx.type === 'income' ? 'درآمد' : 'هزینه';
      const multiStr = tx.isMultiItem ? 'چندمحصولی' : 'تک‌محصولی';
      const itemsDetail = tx.isMultiItem && tx.items 
        ? tx.items.map(i => `${i.name} (${i.amount})`).join(' - ')
        : '-';
      const dateStr = new Date(tx.createdAt).toLocaleDateString('fa-IR');

      csvContent += `"${tx.title}",${tx.amount},"${typeStr}","${tx.categoryName}","${multiStr}","${itemsDetail}","${dateStr}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const categoryStats = categories
    .filter(c => c.type === 'expense')
    .map(cat => {
      const catTotal = transactions
        .filter(t => t.categoryId === cat.id)
        .reduce((sum, t) => sum + t.amount, 0);
      const percentage = totalExpense > 0 ? Math.round((catTotal / totalExpense) * 100) : 0;
      return { ...cat, total: catTotal, percentage };
    })
    .filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const filteredTransactions = transactions.filter(t => {
    if (selectedCategoryFilter === 'all') return true;
    return t.categoryId === selectedCategoryFilter;
  });

  return (
    <div className="space-y-4 text-right">
      
      {/* هدر صفحه */}
      <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1.5 bg-[#182032] text-slate-300 rounded-xl hover:text-white transition">
            <ArrowRight size={18} />
          </button>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Wallet size={18} className="text-emerald-400" />
            مدیریت تراکنش‌ها
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={exportToExcel}
            className="flex items-center gap-1 text-xs bg-[#182032] hover:bg-[#232f48] text-emerald-400 px-2.5 py-1.5 rounded-xl border border-[#232f48] transition"
            title="دانلود خروجی اکسل"
          >
            <Download size={14} />
            <span>اکسل</span>
          </button>

          <button 
            onClick={() => setShowAddCatModal(true)}
            className="flex items-center gap-1 text-xs bg-[#182032] hover:bg-[#232f48] text-slate-300 px-2.5 py-1.5 rounded-xl border border-[#232f48] transition"
          >
            <FolderPlus size={14} className="text-blue-400" />
            <span>دسته</span>
          </button>
        </div>
      </div>

      {/* خلاصه کل درآمد و هزینه */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400">مجموع درآمد</p>
            <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
              {totalIncome.toLocaleString('fa-IR')}
            </p>
          </div>
          <ArrowUpCircle size={24} className="text-emerald-500/30" />
        </div>

        <div className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400">مجموع هزینه</p>
            <p className="text-sm font-bold text-rose-400 font-mono mt-0.5">
              {totalExpense.toLocaleString('fa-IR')}
            </p>
          </div>
          <ArrowDownCircle size={24} className="text-rose-500/30" />
        </div>
      </div>

      {/* سوئیچر تب‌ها */}
      <div className="flex bg-[#131927] border border-[#1f293d] p-1 rounded-2xl text-xs">
        <button 
          onClick={() => setActiveTab('list')}
          className={`flex-1 py-2 rounded-xl font-bold transition ${activeTab === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          لیست تراکنش‌ها
        </button>
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-2 rounded-xl font-bold transition flex items-center justify-center gap-1.5 ${activeTab === 'stats' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <PieChart size={14} />
          <span>آمار دسته‌بندی‌ها</span>
        </button>
      </div>

      {/* ==================== تب آمار دسته‌بندی‌ها ==================== */}
      {activeTab === 'stats' && (
        <div className="bg-[#131927] border border-[#1f293d] p-4 rounded-2xl space-y-4">
          <h4 className="text-xs font-bold text-slate-300">سهم هر دسته‌بندی از هزینه‌ها</h4>

          {categoryStats.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">هنوز هیچ هزینه‌ای ثبت نشده است.</p>
          ) : (
            <div className="space-y-3">
              {categoryStats.map(stat => (
                <div key={stat.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stat.color }} />
                      {stat.name}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-slate-400">{stat.percentage}%</span>
                      <span className="text-white font-bold">{stat.total.toLocaleString('fa-IR')} تومان</span>
                    </div>
                  </div>
                  <div className="w-full bg-[#182032] h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${stat.percentage}%`, backgroundColor: stat.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== تب لیست تراکنش‌ها ==================== */}
      {activeTab === 'list' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <select 
              value={selectedCategoryFilter}
              onChange={e => setSelectedCategoryFilter(e.target.value)}
              className="bg-[#131927] border border-[#1f293d] text-slate-300 text-xs p-2.5 rounded-xl outline-none flex-1"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <button 
              onClick={() => {
                setType('expense');
                setCategoryId(categories.find(c => c.type === 'expense')?.id || '');
                setShowAddTxModal(true);
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-1 transition"
            >
              <Plus size={16} />
              <span>ثبت تراکنش</span>
            </button>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="bg-[#131927] border border-[#1f293d] p-6 rounded-2xl text-center text-slate-500 text-xs">
              هیچ تراکنشی یافت نشد.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pl-1">
              {filteredTransactions.map(tx => (
                <div 
                  key={tx.id} 
                  className="bg-[#131927] border border-[#1f293d] p-3 rounded-2xl flex items-center justify-between text-xs hover:border-[#232f48] transition"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold"
                      style={{ backgroundColor: `${tx.categoryColor}20`, color: tx.categoryColor }}
                    >
                      {tx.isMultiItem ? <ShoppingBag size={16} /> : <Tag size={16} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-white font-medium">{tx.title}</p>
                        {tx.isMultiItem && (
                          <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] px-1.5 py-0.5 rounded-md font-bold">
                            فاکتور ({tx.items?.length || 0} کالا)
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">{tx.categoryName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {tx.isMultiItem && (
                      <button 
                        onClick={() => setSelectedMultiTx(tx)}
                        className="p-1.5 bg-[#182032] border border-[#232f48] text-amber-400 hover:text-amber-300 rounded-lg transition"
                        title="مشاهده فاکتور"
                      >
                        <Eye size={14} />
                      </button>
                    )}
                    <span className={`font-mono font-bold text-sm ${tx.type === 'income' ? 'text-emerald-400' : 'text-slate-200'}`}>
                      {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString('fa-IR')}
                    </span>
                    <button 
                      onClick={() => handleDeleteTx(tx.id)}
                      className="text-slate-500 hover:text-rose-400 transition"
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

      {/* ==================== مودال افزودن تراکنش ==================== */}
      {showAddTxModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-md w-full p-5 rounded-3xl space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowAddTxModal(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
              <X size={16} />
            </button>

            <h3 className="text-sm font-bold text-white border-b border-[#1f293d] pb-3">ثبت تراکنش جدید</h3>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              
              {/* سوییچ نوع خرید (معمولی / چند محصولی) */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#182032] rounded-2xl text-xs">
                <button 
                  type="button"
                  onClick={() => setIsMultiItem(false)}
                  className={`py-2 rounded-xl font-bold transition flex items-center justify-center gap-1 ${!isMultiItem ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}
                >
                  <Tag size={14} />
                  <span>تراکنش معمولی</span>
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setIsMultiItem(true);
                    setType('expense');
                  }}
                  className={`py-2 rounded-xl font-bold transition flex items-center justify-center gap-1 ${isMultiItem ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400'}`}
                >
                  <ListPlus size={14} />
                  <span>خرید چندمحصولی</span>
                </button>
              </div>

              {/* فرم خرید چندمحصولی */}
              {isMultiItem ? (
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">نام فروشگاه / مکان خرید</label>
                    <input 
                      type="text" 
                      value={storeName} 
                      onChange={e => setStoreName(e.target.value)} 
                      placeholder="مثلا سوپرمارکت محله، کوروش..."
                      className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">دسته‌بندی اصلی فاکتور</label>
                    <select 
                      value={categoryId} 
                      onChange={e => setCategoryId(e.target.value)}
                      className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white outline-none"
                    >
                      {categories.filter(c => c.type === 'expense').map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* اقلام فاکتور */}
                  <div className="space-y-2 border-t border-[#1f293d] pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-400">اقلام خرید</span>
                      <button 
                        type="button"
                        onClick={handleAddItemRow}
                        className="text-[11px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-1 rounded-lg flex items-center gap-1 font-bold"
                      >
                        <Plus size={12} />
                        <span>افزودن کالا</span>
                      </button>
                    </div>

                    {items.map((item, index) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-bold">{index + 1}</span>
                        <input 
                          type="text"
                          placeholder="نام کالا (مثلا مرغ)"
                          value={item.name}
                          onChange={e => handleItemChange(item.id, 'name', e.target.value)}
                          className="flex-1 bg-[#182032] border border-[#232f48] p-2 rounded-xl text-xs text-white outline-none"
                          required
                        />
                        <input 
                          type="number"
                          placeholder="مبلغ (تومان)"
                          value={item.amount}
                          onChange={e => handleItemChange(item.id, 'amount', e.target.value)}
                          className="w-28 bg-[#182032] border border-[#232f48] p-2 rounded-xl text-xs text-white font-mono text-center outline-none"
                          required
                        />
                        {items.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => handleRemoveItemRow(item.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}

                    <div className="bg-[#182032] border border-[#232f48] p-3 rounded-xl flex justify-between items-center text-xs mt-3">
                      <span className="text-slate-400 font-bold">جمع کل فاکتور:</span>
                      <span className="text-amber-400 font-mono font-bold text-sm">
                        {calculateTotalMultiAmount().toLocaleString('fa-IR')} تومان
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* فرم تراکنش معمولی */
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#182032] rounded-xl text-xs">
                    <button 
                      type="button"
                      onClick={() => {
                        setType('expense');
                        setCategoryId(categories.find(c => c.type === 'expense')?.id || '');
                      }}
                      className={`py-2 rounded-lg font-bold transition ${type === 'expense' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'text-slate-400'}`}
                    >
                      هزینه (برداشت)
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        setType('income');
                        setCategoryId(categories.find(c => c.type === 'income')?.id || '');
                      }}
                      className={`py-2 rounded-lg font-bold transition ${type === 'income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400'}`}
                    >
                      درآمد (واریز)
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">عنوان تراکنش</label>
                    <input 
                      type="text" 
                      value={title} 
                      onChange={e => setTitle(e.target.value)} 
                      placeholder="مثلا خرید نان، کرایه تاکسی..."
                      className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">مبلغ (تومان)</label>
                    <input 
                      type="number" 
                      value={amount} 
                      onChange={e => setAmount(e.target.value)} 
                      placeholder="0"
                      className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white font-mono outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">دسته‌بندی</label>
                    <select 
                      value={categoryId} 
                      onChange={e => setCategoryId(e.target.value)}
                      className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white outline-none"
                      required
                    >
                      {categories.filter(c => c.type === type).map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition mt-2">
                ثبت نهایی تراکنش
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== مودال نمایش جزئیات فاکتور ==================== */}
      {selectedMultiTx && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-sm w-full p-5 rounded-3xl space-y-4 shadow-2xl relative">
            <button onClick={() => setSelectedMultiTx(null)} className="absolute top-4 left-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
              <X size={16} />
            </button>

            <div className="flex items-center gap-2 border-b border-[#1f293d] pb-3">
              <ShoppingBag className="text-amber-400" size={18} />
              <h3 className="text-sm font-bold text-white">{selectedMultiTx.title}</h3>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] text-slate-400">فروشگاه: <span className="text-white font-bold">{selectedMultiTx.storeName}</span></p>
              
              <div className="bg-[#182032] border border-[#232f48] rounded-2xl p-3 space-y-2 max-h-52 overflow-y-auto">
                {selectedMultiTx.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs pb-1.5 border-b border-[#232f48] last:border-0 last:pb-0">
                    <span className="text-slate-300">{item.name}</span>
                    <span className="text-amber-400 font-mono font-bold">{item.amount.toLocaleString('fa-IR')} تومان</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2 text-xs font-bold">
                <span className="text-slate-300">مجموع فاکتور:</span>
                <span className="text-rose-400 font-mono text-sm">{selectedMultiTx.amount.toLocaleString('fa-IR')} تومان</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== مودال ساخت دسته‌بندی شخصی ==================== */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-sm w-full p-5 rounded-3xl space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddCatModal(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
              <X size={16} />
            </button>

            <h3 className="text-sm font-bold text-white border-b border-[#1f293d] pb-3">ایجاد دسته‌بندی جدید</h3>

            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">نام دسته‌بندی</label>
                <input 
                  type="text" 
                  value={newCatName} 
                  onChange={e => setNewCatName(e.target.value)} 
                  placeholder="مثلا پوشاک، باشگاه..."
                  className="w-full bg-[#182032] border border-[#232f48] p-2.5 rounded-xl text-xs text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">نوع دسته‌بندی</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#182032] rounded-xl text-xs">
                  <button 
                    type="button" 
                    onClick={() => setNewCatType('expense')}
                    className={`py-2 rounded-lg font-bold transition ${newCatType === 'expense' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'text-slate-400'}`}
                  >
                    هزینه
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setNewCatType('income')}
                    className={`py-2 rounded-lg font-bold transition ${newCatType === 'income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400'}`}
                  >
                    درآمد
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">رنگ دسته‌بندی</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={newCatColor} 
                    onChange={e => setNewCatColor(e.target.value)}
                    className="w-10 h-10 rounded-xl bg-[#182032] border border-[#232f48] cursor-pointer p-1"
                  />
                  <span className="text-xs text-slate-400 font-mono">{newCatColor}</span>
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition mt-2">
                ایجاد دسته‌بندی
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}