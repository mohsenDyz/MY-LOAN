import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Plus, Wallet, ArrowUpCircle, ArrowDownCircle, 
  Tag, PieChart, Trash2, FolderPlus, X 
} from 'lucide-react';

// دسته بندی‌های پیش‌فرض
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'خوراکی و سوپرمارکت', type: 'expense', color: '#f59e0b' },
  { id: 'cat-2', name: 'اجاره و مسکن', type: 'expense', color: '#ef4444' },
  { id: 'cat-3', name: 'حمل و نقل', type: 'expense', color: '#3b82f6' },
  { id: 'cat-4', name: 'حقوق و درآمد', type: 'income', color: '#10b981' },
];

export default function Transactions({ onBack }) {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'stats'
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

  // مودال‌ها
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);

  // فرم تراکنش جدید
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense'); // 'expense' | 'income'
  const [categoryId, setCategoryId] = useState('');

  // فرم دسته‌بندی جدید
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [newCatColor, setNewCatColor] = useState('#8b5cf6');

  // بارگذاری داده‌ها از LocalStorage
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

  // ثبت تراکنش جدید
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!title || !amount || !categoryId) return;

    const selectedCat = categories.find(c => c.id === categoryId);

    const newTx = {
      id: 'tx-' + Date.now(),
      title,
      amount: Number(amount),
      type,
      categoryId,
      categoryName: selectedCat ? selectedCat.name : 'متفرقه',
      categoryColor: selectedCat ? selectedCat.color : '#64748b',
      createdAt: Date.now()
    };

    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));

    // ریست فرم
    setTitle('');
    setAmount('');
    setShowAddTxModal(false);
  };

  // ثبت دسته‌بندی شخصی جدید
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

  // حذف تراکنش
  const handleDeleteTx = (id) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    localStorage.setItem('alive_transactions', JSON.stringify(updated));
  };

  // محاسبات آمار
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  // محاسبه خرج هر دسته‌بندی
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

  // فیلتر لیست تراکنش‌ها
  const filteredTransactions = transactions.filter(t => {
    if (selectedCategoryFilter === 'all') return true;
    return t.categoryId === selectedCategoryFilter;
  });

  return (
    <div className="space-y-4">
      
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

        <button 
          onClick={() => setShowAddCatModal(true)}
          className="flex items-center gap-1 text-xs bg-[#182032] hover:bg-[#232f48] text-slate-300 px-3 py-1.5 rounded-xl border border-[#232f48] transition"
        >
          <FolderPlus size={14} className="text-blue-400" />
          <span>دسته جدید</span>
        </button>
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

      {/* سوئیچر تب‌ها (لیست / آمار) */}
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
                  {/* پروگرس بار */}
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
          
          {/* فیلتر دسته‌بندی + دکمه افزودن */}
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

          {/* آیتم‌های تراکنش */}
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
                      <Tag size={16} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{tx.title}</p>
                      <span className="text-[10px] text-slate-400">{tx.categoryName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-sm w-full p-5 rounded-3xl space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setShowAddTxModal(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]">
              <X size={16} />
            </button>

            <h3 className="text-sm font-bold text-white border-b border-[#1f293d] pb-3">ثبت تراکنش جدید</h3>

            <form onSubmit={handleAddTransaction} className="space-y-3">
              {/* نوع تراکنش */}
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

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition mt-2">
                ثبت تراکنش
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== مودال ساخت دسته‌بندی شخصی ==================== */}
      {showAddCatModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#232f48] max-w-sm w-full p-5 rounded-3xl space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-200">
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
                  placeholder="مثلا پوشاک، باشگاه، اینترنت..."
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