import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Plus,
  ChevronRight,
  Trash2,
  Search,
  Settings,
  Utensils,
  Edit3,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_FOODS, FOOD_CATEGORIES } from '../utils/foodData';
import {
  ExpressiveButton,
  ExpressiveProgressBar,
  ExpressiveSegmentedTabs,
  ExpressiveShapeBadge,
  ExpressiveSheet,
  M3_SPRINGS,
} from './m3/ExpressiveUI';

const CUSTOM_FOOD_OPTION = {
  id: 'custom_entry',
  name: 'کالری سفارشی / غیره',
  unit: 'دستی',
  caloriePerUnit: 1,
  isCustom: true,
  category: 'سایر',
};

export default function CalorieTracker({ onBack }) {
  const [activeTab, setActiveTab] = useState('daily');
  const [logs, setLogs] = useState([]);

  const [dailyGoal, setDailyGoal] = useState(2000);
  const [weeklyGoal, setWeeklyGoal] = useState(14000);
  const [monthlyGoal, setMonthlyGoal] = useState(60000);

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [tempDailyGoal, setTempDailyGoal] = useState(2000);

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
      date: new Date().toISOString(),
    };

    const updated = [newLog, ...logs];
    setLogs(updated);
    localStorage.setItem('calorie_logs', JSON.stringify(updated));

    setSelectedFood(null);
    setQuantity('1');
    setCustomCalories('');
    setCustomName('');
  };

  const handleDeleteLog = (id) => {
    const updated = logs.filter((l) => l.id !== id);
    setLogs(updated);
    localStorage.setItem('calorie_logs', JSON.stringify(updated));
  };

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const todayLogs = logs.filter((l) => l.date.startsWith(todayStr));
  const todayCalories = todayLogs.reduce((acc, c) => acc + c.calories, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 7);
  const weekLogs = logs.filter((l) => new Date(l.date) >= sevenDaysAgo);
  const weekCalories = weekLogs.reduce((acc, c) => acc + c.calories, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const monthLogs = logs.filter((l) => new Date(l.date) >= thirtyDaysAgo);
  const monthCalories = monthLogs.reduce((acc, c) => acc + c.calories, 0);

  const foodsListWithCustom = [CUSTOM_FOOD_OPTION, ...(DEFAULT_FOODS || [])];

  const filteredFoods = foodsListWithCustom.filter((f) => {
    const matchesSearch = f.name.includes(searchQuery) || f.unit.includes(searchQuery);
    const matchesCategory = selectedCategory === 'همه' || f.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5 pb-20 text-right">
      {/* هدر */}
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
            <ChevronRight size={20} />
          </motion.button>

          <div className="flex items-center gap-2.5">
            <ExpressiveShapeBadge shape="scallop" tone="error" size={42}>
              <Flame size={20} />
            </ExpressiveShapeBadge>
            <div>
              <h2 className="text-base font-extrabold text-m3-on-surface">
                کالری‌شمار هوشمند
              </h2>
              <p className="text-[11px] text-m3-on-surface-variant">
                مدیریت دریافت کالری و تناسب اندام
              </p>
            </div>
          </div>
        </div>

        <ExpressiveButton
          variant="surface"
          size="xs"
          onClick={() => setShowGoalModal(true)}
        >
          <Settings size={13} />
          <span>هدف</span>
        </ExpressiveButton>
      </div>

      {/* تب‌های زمانی M3E */}
      <ExpressiveSegmentedTabs
        layoutId="calorie-period-tabs"
        value={activeTab}
        onChange={setActiveTab}
        tone="error"
        options={[
          { value: 'daily', label: 'امروز' },
          { value: 'weekly', label: 'این هفته' },
          { value: 'monthly', label: 'این ماه' },
        ]}
      />

      {/* کارت خلاصه کالری */}
      <div className="bg-m3-surface-container rounded-[30px] p-5 space-y-4 border border-m3-outline-variant/30 shadow-[var(--md-sys-shadow-sm)]">
        {activeTab === 'daily' && (
          <CalorieProgress title="کالری امروز" current={todayCalories} target={dailyGoal} />
        )}
        {activeTab === 'weekly' && (
          <CalorieProgress
            title="کالری ۷ روز اخیر"
            current={weekCalories}
            target={weeklyGoal}
          />
        )}
        {activeTab === 'monthly' && (
          <CalorieProgress
            title="کالری ۳۰ روز اخیر"
            current={monthCalories}
            target={monthlyGoal}
          />
        )}
      </div>

      {/* فرم ثبت وعده جدید */}
      <div className="bg-m3-surface-container rounded-[30px] p-5 space-y-4 border border-m3-outline-variant/30">
        <h3 className="text-xs font-extrabold text-m3-on-surface flex items-center gap-2">
          <Plus size={16} className="text-m3-error" />
          <span>ثبت مصرف جدید</span>
        </h3>

        <form onSubmit={handleAddLog} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              انتخاب خوراکی
            </label>
            <button
              type="button"
              onClick={() => setShowFoodDrawer(true)}
              className="m3-field w-full p-3.5 text-xs flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Utensils size={16} className="text-m3-error" />
                <span
                  className={
                    selectedFood
                      ? 'text-m3-on-surface font-extrabold'
                      : 'text-m3-on-surface-variant'
                  }
                >
                  {selectedFood
                    ? selectedFood.name
                    : 'انتخاب از لیست غذاها یا ثبت دستی...'}
                </span>
              </div>
              <ChevronRight size={16} className="text-m3-on-surface-variant rotate-180" />
            </button>
          </div>

          {selectedFood?.isCustom && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  نام غذا / خوراکی (اختیاری)
                </label>
                <input
                  type="text"
                  placeholder="مثلاً ساندویچ خانگی، قهوه..."
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="m3-field w-full p-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  میزان کالری (دستی)
                </label>
                <input
                  type="number"
                  placeholder="مثلاً ۳۵۰"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="m3-field w-full p-3 text-sm font-black text-center m3-num"
                  dir="ltr"
                />
              </div>
            </div>
          )}

          {selectedFood && !selectedFood.isCustom && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  مقدار ({selectedFood.unit})
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="m3-field w-full p-3 text-sm text-center font-black m3-num"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-m3-on-surface-variant mb-1.5 pr-1">
                  مجموع کالری
                </label>
                <div className="w-full bg-m3-error-container text-m3-on-error-container p-3 rounded-[20px] text-sm font-black text-center m3-num">
                  {Math.round(
                    selectedFood.caloriePerUnit * (Number(quantity) || 0)
                  ).toLocaleString('fa-IR')}{' '}
                  کالری
                </div>
              </div>
            </div>
          )}

          <ExpressiveButton
            type="submit"
            variant="errorFilled"
            size="md"
            disabled={!selectedFood}
            className="w-full"
          >
            ثبت در برنامه امروز
          </ExpressiveButton>
        </form>
      </div>

      {/* لیست مصارف امروز */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold text-m3-on-surface-variant px-1">
          وعده‌های ثبت‌شده امروز ({todayLogs.length.toLocaleString('fa-IR')})
        </h3>

        {todayLogs.length > 0 ? (
          <div className="m3-list-group">
            {todayLogs.map((log) => (
              <div
                key={log.id}
                className="m3-list-item bg-m3-surface-container px-4 py-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <span className="text-xs font-extrabold text-m3-on-surface block">
                    {log.foodName}
                  </span>
                  <span className="text-[11px] text-m3-on-surface-variant">
                    {log.unit === 'سفارشی' ? 'ورودی دستی' : `${log.quantity} ${log.unit}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold bg-m3-error-container text-m3-on-error-container px-3 py-1 rounded-full m3-num">
                    {log.calories.toLocaleString('fa-IR')} کالری
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(log.id)}
                    aria-label="حذف وعده"
                    className="w-8 h-8 rounded-full bg-m3-surface-high hover:bg-m3-error-container text-m3-on-surface-variant hover:text-m3-on-error-container flex items-center justify-center transition cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-m3-surface-container rounded-[28px] space-y-2 border border-m3-outline-variant/30">
            <ExpressiveShapeBadge shape="burst" tone="error" size={48} className="mx-auto">
              <Sparkles size={20} />
            </ExpressiveShapeBadge>
            <p className="text-xs font-bold text-m3-on-surface-variant">
              امروز هنوز هیچ وعده‌ای ثبت نکرده‌اید
            </p>
          </div>
        )}
      </div>

      {/* شیت انتخاب خوراکی */}
      <ExpressiveSheet
        isOpen={showFoodDrawer}
        onClose={() => setShowFoodDrawer(false)}
        title="انتخاب خوراکی"
        subtitle="از لیست جستجو کنید یا عدد کالری را دستی بزنید"
        centerOnDesktop={false}
      >
        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="جستجو در لیست غذاها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="m3-field w-full p-3.5 pr-11 text-xs"
            />
            <Search
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-m3-on-surface-variant pointer-events-none"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {(FOOD_CATEGORIES || []).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-[11px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-m3-error text-m3-on-error'
                    : 'bg-m3-surface-high text-m3-on-surface-variant hover:bg-m3-surface-highest'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="m3-list-group max-h-[48vh] overflow-y-auto custom-scrollbar pr-0.5">
            {filteredFoods.map((food) => {
              const isSelected = selectedFood?.id === food.id;

              if (food.isCustom) {
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => {
                      setSelectedFood(food);
                      setShowFoodDrawer(false);
                    }}
                    className="m3-list-item m3-list-item-interactive w-full p-3.5 bg-m3-error-container/70 text-m3-on-error-container cursor-pointer flex items-center justify-between text-right"
                  >
                    <div className="flex items-center gap-2.5">
                      <Edit3 size={16} />
                      <div>
                        <span className="text-xs font-extrabold block">{food.name}</span>
                        <span className="text-[10px] opacity-80">
                          وارد کردن عدد کالری به صورت مستقیم
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="rotate-180" />
                  </button>
                );
              }

              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => {
                    setSelectedFood(food);
                    setShowFoodDrawer(false);
                  }}
                  className={`m3-list-item m3-list-item-interactive w-full p-3.5 cursor-pointer flex items-center justify-between text-right transition ${
                    isSelected
                      ? 'bg-m3-error-container text-m3-on-error-container'
                      : 'bg-m3-surface-container hover:bg-m3-surface-high text-m3-on-surface'
                  }`}
                >
                  <div>
                    <span className="text-xs font-extrabold block">{food.name}</span>
                    <span className="text-[10px] opacity-75">واحد: {food.unit}</span>
                  </div>

                  <div className="text-left m3-num">
                    <span className="text-xs font-black text-m3-error block">
                      {food.caloriePerUnit.toLocaleString('fa-IR')}
                    </span>
                    <span className="text-[9px] opacity-70">کالری / واحد</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ExpressiveSheet>

      {/* شیت تنظیم هدف */}
      <ExpressiveSheet
        isOpen={showGoalModal}
        onClose={() => setShowGoalModal(false)}
        title="تنظیم هدف کالری روزانه"
        subtitle="اهداف هفتگی و ماهانه خودکار محاسبه می‌شوند"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-m3-on-surface-variant mb-1.5 pr-1">
              کالری هدف در یک روز
            </label>
            <input
              type="number"
              step="50"
              value={tempDailyGoal}
              onChange={(e) => setTempDailyGoal(e.target.value)}
              className="m3-field w-full p-4 text-center text-xl font-black m3-num"
              dir="ltr"
            />
          </div>

          <div className="m3-list-group text-xs">
            <div className="m3-list-item bg-m3-surface-container px-4 py-3 flex justify-between">
              <span className="text-m3-on-surface-variant">تارگت هفته (۷ روز)</span>
              <span className="font-extrabold text-m3-on-surface m3-num">
                {(Number(tempDailyGoal) * 7).toLocaleString('fa-IR')} کالری
              </span>
            </div>
            <div className="m3-list-item bg-m3-surface-container px-4 py-3 flex justify-between">
              <span className="text-m3-on-surface-variant">تارگت ماه (۳۰ روز)</span>
              <span className="font-extrabold text-m3-on-surface m3-num">
                {(Number(tempDailyGoal) * 30).toLocaleString('fa-IR')} کالری
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <ExpressiveButton
              type="button"
              variant="surface"
              size="md"
              onClick={() => setShowGoalModal(false)}
            >
              انصراف
            </ExpressiveButton>
            <ExpressiveButton type="submit" variant="errorFilled" size="md">
              ذخیره هدف
            </ExpressiveButton>
          </div>
        </form>
      </ExpressiveSheet>
    </div>
  );
}

function CalorieProgress({ title, current, target }) {
  const percent = Math.min(100, Math.round((current / target) * 100));

  return (
    <div className="space-y-3.5">
      <div className="flex justify-between items-end">
        <div>
          <span className="text-xs font-bold text-m3-on-surface-variant block">{title}</span>
          <span className="text-3xl m3-display m3-num text-m3-on-surface mt-1 block">
            {current.toLocaleString('fa-IR')}{' '}
            <span className="text-xs text-m3-on-surface-variant font-bold">کالری</span>
          </span>
        </div>
        <span className="px-3 py-1 rounded-full bg-m3-surface-high text-xs font-extrabold text-m3-on-surface-variant m3-num">
          هدف: {target.toLocaleString('fa-IR')}
        </span>
      </div>

      <ExpressiveProgressBar value={percent} tone="error" height={14} />

      <div className="flex justify-between text-[11px] font-bold text-m3-on-surface-variant m3-num">
        <span>پیشرفت: {percent.toLocaleString('fa-IR')}٪</span>
        <span>
          باقی‌مانده: {Math.max(0, target - current).toLocaleString('fa-IR')} کالری
        </span>
      </div>
    </div>
  );
}