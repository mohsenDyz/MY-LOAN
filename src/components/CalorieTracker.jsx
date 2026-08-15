import React, { useState, useEffect } from 'react';
import { 
  Flame, Plus, ChevronRight, Trash2, 
  Search, Settings, X, Utensils, Edit3
} from 'lucide-react';
import { DEFAULT_FOODS, FOOD_CATEGORIES } from '../utils/foodData';

const CUSTOM_FOOD_OPTION = {
  id: 'custom_entry',
  name: 'کالری سفارشی / غیره',
  unit: 'دستی',
  caloriePerUnit: 1,
  isCustom: true,
  category: 'سایر'
};

export default function CalorieTracker({ onBack }) {
  const [activeTab, setActiveTab] = useState('daily');
  const [logs, setLogs] = useState([]);
  
  // اهداف
  const [dailyGoal, setDailyGoal] = useState(2000);
  const [weeklyGoal, setWeeklyGoal] = useState(14000);
  const [monthlyGoal, setMonthlyGoal] = useState(60000);
  
  // استیت‌های مدال هدف (اصلاح خطای صفحه سفید)
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [tempDailyGoal, setTempDailyGoal] = useState(2000);

  // فرم ثبت
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [customCalories, setCustomCalories] = useState('');
  const [customName, setCustomName] = useState('');
  const [showFoodDrawer, setShowFoodDrawer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('همه');

  useEffect(() => {
    const savedLogs = JSON.parse(localStorage.getItem('calorie_logs') || '[]');
    const savedDailyGoal = Number(localStorage.getItem('calorie_daily_goal')) || 2000;
    setLogs(savedLogs);
    setDailyGoal(savedDailyGoal);
    setWeeklyGoal(savedDailyGoal * 7);
    setMonthlyGoal(savedDailyGoal * 30);
    setTempDailyGoal(savedDailyGoal);
  }, []);

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const newGoal = Number(tempDailyGoal) || 2000;
    setDailyGoal(newGoal);
    setWeeklyGoal(newGoal * 7);
    setMonthlyGoal(newGoal * 30);
    localStorage.setItem('calorie_daily_goal', newGoal);
    setShowGoalModal(false);
  };

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!selectedFood) return;

    let foodTitle = selectedFood.name;
    let unitTitle = selectedFood.unit;
    let totalCal = 0;
    let qtyVal = 1;

    if (selectedFood.isCustom) {
      if (!customCalories || Number(customCalories) <= 0) return;
      foodTitle = customName.trim() || 'خوراکی متفرقه';
      unitTitle = 'سفارشی';
      totalCal = Math.round(Number(customCalories));
      qtyVal = 1;
    } else {
      qtyVal = Number(quantity) || 1;
      totalCal = Math.round(selectedFood.caloriePerUnit * qtyVal);
    }

    const newLog = {
      id: Date.now().toString(),
      foodName: foodTitle,
      unit: unitTitle,
      quantity: qtyVal,
      calories: totalCal,
      date: new Date().toISOString()
    };

    const updated = [newLog, ...logs];
    setLogs(updated);
    localStorage.setItem('calorie_logs', JSON.stringify(updated));

    // ریست فرم
    setSelectedFood(null);
    setQuantity('1');
    setCustomCalories('');
    setCustomName('');
  };

  const handleDeleteLog = (id) => {
    const updated = logs.filter(l => l.id !== id);
    setLogs(updated);
    localStorage.setItem('calorie_logs', JSON.stringify(updated));
  };

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  const todayLogs = logs.filter(l => l.date.startsWith(todayStr));
  const todayCalories = todayLogs.reduce((acc, c) => acc + c.calories, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 7);
  const weekLogs = logs.filter(l => new Date(l.date) >= sevenDaysAgo);
  const weekCalories = weekLogs.reduce((acc, c) => acc + c.calories, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const monthLogs = logs.filter(l => new Date(l.date) >= thirtyDaysAgo);
  const monthCalories = monthLogs.reduce((acc, c) => acc + c.calories, 0);

  const foodsListWithCustom = [CUSTOM_FOOD_OPTION, ...(DEFAULT_FOODS || [])];
  
  const filteredFoods = foodsListWithCustom.filter(f => {
    const matchesSearch = f.name.includes(searchQuery) || f.unit.includes(searchQuery);
    const matchesCategory = selectedCategory === 'همه' || f.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5 pb-20 text-right">
      
      {/* هدر صفحه */}
      <div className="flex items-center justify-between border-b border-[#1f293d] pb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2.5 rounded-xl bg-[#182032] border border-[#232f48] text-slate-300 hover:text-white transition active:scale-95"
            title="بازگشت"
          >
            <ChevronRight size={20} />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Flame size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">کالری‌شمار و تناسب اندام</h2>
              <p className="text-[11px] text-slate-400">مدیریت دریافت کالری روزانه</p>
            </div>
          </div>
        </div>
      </div>

      {/* تب‌های زمانی */}
      <div className="grid grid-cols-3 gap-2 bg-[#131927] p-1.5 rounded-2xl border border-[#1f293d]">
        <button
          onClick={() => setActiveTab('daily')}
          className={`py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'daily' 
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          امروز
        </button>
        <button
          onClick={() => setActiveTab('weekly')}
          className={`py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'weekly' 
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          این هفته
        </button>
        <button
          onClick={() => setActiveTab('monthly')}
          className={`py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'monthly' 
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          این ماه
        </button>
      </div>

      {/* کارت خلاصه کالری */}
      <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4 relative overflow-hidden">
        <button 
          onClick={() => setShowGoalModal(true)}
          className="absolute left-4 top-4 text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 bg-[#182032] px-2.5 py-1.5 rounded-xl border border-[#232f48] transition"
        >
          <Settings size={14} />
          <span>تنظیم هدف</span>
        </button>

        {activeTab === 'daily' && (
          <CalorieProgress title="کالری امروز" current={todayCalories} target={dailyGoal} />
        )}
        {activeTab === 'weekly' && (
          <CalorieProgress title="کالری ۷ روز اخیر" current={weekCalories} target={weeklyGoal} />
        )}
        {activeTab === 'monthly' && (
          <CalorieProgress title="کالری ۳۰ روز اخیر" current={monthCalories} target={monthlyGoal} />
        )}
      </div>

      {/* فرم ثبت وعده جدید */}
      <div className="bg-[#131927] border border-[#1f293d] p-5 rounded-3xl space-y-4">
        <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2">
          <Plus size={16} className="text-rose-400" />
          <span>ثبت مصرف جدید</span>
        </h3>

        <form onSubmit={handleAddLog} className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">انتخاب خوراکی</label>
            <button
              type="button"
              onClick={() => setShowFoodDrawer(true)}
              className="w-full bg-[#182032] border border-[#232f48] hover:border-rose-500/50 p-3.5 rounded-2xl text-xs text-slate-200 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <Utensils size={16} className="text-rose-400" />
                <span className={selectedFood ? 'text-white font-bold' : 'text-slate-500'}>
                  {selectedFood ? `${selectedFood.name}` : 'انتخاب از لیست غذاها یا ثبت دستی...'}
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-500 rotate-180" />
            </button>
          </div>

          {selectedFood?.isCustom && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">نام غذا / خوراکی (اختیاری)</label>
                <input 
                  type="text"
                  placeholder="مثلا: ساندویچ خانگی، قهوه..."
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-rose-500 p-3 rounded-2xl text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">میزان کالری (دستی)</label>
                <input 
                  type="number"
                  placeholder="مثلا: 350"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-rose-500 p-3 rounded-2xl text-xs text-white font-bold text-center outline-none"
                />
              </div>
            </div>
          )}

          {selectedFood && !selectedFood.isCustom && (
            <div className="grid grid-cols-2 gap-3 animate-in fade-in duration-200">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">تعداد / مقدار ({selectedFood.unit})</label>
                <input 
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-rose-500 p-3 rounded-2xl text-xs text-white text-center font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">مجموع کالری</label>
                <div className="w-full bg-[#182032] border border-[#232f48] p-3 rounded-2xl text-xs text-rose-400 font-bold text-center">
                  {Math.round(selectedFood.caloriePerUnit * (Number(quantity) || 0))} کالری
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedFood}
            className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs py-3.5 rounded-2xl font-bold transition shadow-lg shadow-rose-600/20 active:scale-[0.99]"
          >
            ثبت در برنامه امروز
          </button>
        </form>
      </div>

      {/* لیست مصارف امروز */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 px-1">وعده‌های ثبت‌شده امروز</h3>
        
        {todayLogs.length > 0 ? (
          todayLogs.map((log) => (
            <div key={log.id} className="bg-[#182032] border border-[#232f48] p-3.5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">{log.foodName}</span>
                <span className="text-[10px] text-slate-400">
                  {log.unit === 'سفارشی' ? 'ورودی دستی' : `${log.quantity} ${log.unit}`}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-xl">
                  {log.calories} کالری
                </span>
                <button 
                  onClick={() => handleDeleteLog(log.id)}
                  className="text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 border border-dashed border-[#1f293d] rounded-2xl">
            <p className="text-xs text-slate-500">امروز هنوز هیچ وعده‌ای ثبت نکرده‌اید</p>
          </div>
        )}
      </div>

      {/* دراور انتخاب خوراکی */}
      {showFoodDrawer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-end justify-center">
          <div className="bg-[#131927] border-t border-[#1f293d] w-full max-w-md h-[80vh] rounded-t-[32px] p-5 flex flex-col space-y-4 animate-in slide-in-from-bottom duration-300">
            
            <div className="flex justify-between items-center border-b border-[#1f293d] pb-3">
              <h3 className="font-bold text-sm text-white">انتخاب یا وارد کردن کالری</h3>
              <button 
                onClick={() => setShowFoodDrawer(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-[#182032]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative">
              <input 
                type="text"
                placeholder="جستجو در لیست..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#182032] border border-[#232f48] focus:border-rose-500 p-3 pr-10 rounded-2xl text-xs text-white outline-none"
              />
              <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>

            {/* تب‌های دسته‌بندی */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {(FOOD_CATEGORIES || []).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                    selectedCategory === cat 
                      ? 'bg-rose-500 text-white' 
                      : 'bg-[#182032] text-slate-400 border border-[#232f48]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredFoods.map((food) => {
                const isSelected = selectedFood?.id === food.id;
                
                if (food.isCustom) {
                  return (
                    <div 
                      key={food.id}
                      onClick={() => {
                        setSelectedFood(food);
                        setShowFoodDrawer(false);
                      }}
                      className="p-3.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer flex items-center justify-between transition"
                    >
                      <div className="flex items-center gap-2">
                        <Edit3 size={16} className="text-rose-400" />
                        <div>
                          <span className="text-xs font-bold text-rose-300 block">{food.name}</span>
                          <span className="text-[10px] text-slate-400">وارد کردن عدد کالری به صورت مستقیم</span>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-rose-400 rotate-180" />
                    </div>
                  );
                }

                return (
                  <div 
                    key={food.id}
                    onClick={() => {
                      setSelectedFood(food);
                      setShowFoodDrawer(false);
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                      isSelected 
                        ? 'bg-rose-500/10 border-rose-500 text-white' 
                        : 'bg-[#182032] border-[#232f48] hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block">{food.name}</span>
                      <span className="text-[10px] text-slate-400">واحد: {food.unit}</span>
                    </div>

                    <div className="text-left">
                      <span className="text-xs font-bold text-rose-400 block">{food.caloriePerUnit}</span>
                      <span className="text-[9px] text-slate-500">کالری / واحد</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* مدال تنظیم هدف */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#131927] border border-[#1f293d] w-full max-w-sm p-6 rounded-3xl space-y-4 text-white">
            <h3 className="font-bold text-sm text-center">تنظیم هدف کالری روزانه</h3>
            
            <form onSubmit={handleSaveGoal} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">کالری هدف در یک روز</label>
                <input 
                  type="number"
                  step="50"
                  value={tempDailyGoal}
                  onChange={(e) => setTempDailyGoal(e.target.value)}
                  className="w-full bg-[#182032] border border-[#232f48] focus:border-rose-500 p-3.5 rounded-2xl text-center text-lg font-bold text-white outline-none"
                />
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 bg-[#182032] p-3 rounded-2xl border border-[#232f48]">
                <p>تارگت هفته (۷ روز): <span className="font-bold text-white">{Number(tempDailyGoal) * 7}</span> کالری</p>
                <p>تارگت ماه (۳۰ روز): <span className="font-bold text-white">{Number(tempDailyGoal) * 30}</span> کالری</p>
              </div>

              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="flex-1 bg-[#182032] text-slate-300 py-3 rounded-2xl text-xs font-bold"
                >
                  انصراف
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-3 rounded-2xl text-xs font-bold"
                >
                  ذخیره
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function CalorieProgress({ title, current, target }) {
  const percent = Math.min(100, Math.round((current / target) * 100));

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <div>
          <span className="text-[11px] text-slate-400 block">{title}</span>
          <span className="text-2xl font-extrabold text-white mt-1 block">
            {current.toLocaleString('fa-IR')} <span className="text-xs text-slate-400 font-normal">کالری</span>
          </span>
        </div>
        <span className="text-xs font-bold text-slate-400">
          هدف: {target.toLocaleString('fa-IR')}
        </span>
      </div>

      <div className="w-full bg-[#182032] h-3 rounded-full overflow-hidden border border-[#232f48]">
        <div 
          className="bg-rose-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex justify-between text-[11px] text-slate-400">
        <span>پیشرفت: {percent}%</span>
        <span>باقی‌مانده: {Math.max(0, target - current).toLocaleString('fa-IR')} کالری</span>
      </div>
    </div>
  );
}