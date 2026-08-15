export const DEFAULT_FOODS = [
  // --- نان و غلات ---
  { id: 'bread_sangak', name: 'نان سنگک', unit: 'گرم', caloriePerUnit: 2.6 },
  { id: 'bread_barbari', name: 'نان بربری', unit: 'گرم', caloriePerUnit: 2.5 },
  { id: 'bread_lavash', name: 'نان لواش', unit: 'کف دست (بُرش ۲۰ گرمی)', caloriePerUnit: 50 },
  { id: 'bread_toast', name: 'نان تست هفت‌غله/سفید', unit: 'یک اسلایس (۲۵ گرم)', caloriePerUnit: 70 },
  { id: 'rice_cooked', name: 'برنج پخته (کته/آبکش)', unit: 'کفگیر (حدود ۱۰۰ گرم)', caloriePerUnit: 130 },
  { id: 'macaroni_cooked', name: 'ماکارونی پخته', unit: 'لیوان (۱۵0 گرم)', caloriePerUnit: 220 },
  { id: 'oatmeal', name: 'جو پرک (خام)', unit: 'قاشق غذاخوری (۱۰ گرم)', caloriePerUnit: 38 },

  // --- گوشت، مرغ، ماهی و پروتئین‌ها ---
  { id: 'chicken_breast', name: 'سینه مرغ (پخته/کباب‌شده)', unit: 'گرم', caloriePerUnit: 1.65 },
  { id: 'chicken_thigh', name: 'ران مرغ (پخته بدون پوست)', unit: 'گرم', caloriePerUnit: 2.1 },
  { id: 'beef_cooked', name: 'گوشت قرمز گوساله/گوسفند (پخته)', unit: 'گرم', caloriePerUnit: 2.5 },
  { id: 'minced_meat', name: 'گوشت چرخ‌کرده سرخ‌شده', unit: 'گرم', caloriePerUnit: 2.9 },
  { id: 'fish_grilled', name: 'ماهی قزل‌آلا/کویور (کباب/بخارپز)', unit: 'گرم', caloriePerUnit: 1.5 },
  { id: 'tuna_oil', name: 'تن ماهی با روغن (آبکش‌شده)', unit: 'قوطی کامل (۱۲۰ گرم)', caloriePerUnit: 280 },
  { id: 'egg_boiled', name: 'تخم‌مرغ آب‌پز', unit: 'عدد متوسط', caloriePerUnit: 78 },
  { id: 'egg_fried', name: 'تخم‌مرغ نیمرو (با روغن)', unit: 'عدد', caloriePerUnit: 110 },

  // --- لبنیات ---
  { id: 'milk_low_fat', name: 'شیر کم‌چرب (۱.۵٪)', unit: 'لیوان (۲۰۰ml)', caloriePerUnit: 100 },
  { id: 'milk_full_fat', name: 'شیر پرچرب (۳٪)', unit: 'لیوان (۲۰۰ml)', caloriePerUnit: 130 },
  { id: 'yogurt_low_fat', name: 'ماست کم‌چرب', unit: 'پیاله (۱۵۰ گرم)', caloriePerUnit: 90 },
  { id: 'yogurt_greek', name: 'ماست یونانی / همزده', unit: 'پیاله (۱۵۰ گرم)', caloriePerUnit: 140 },
  { id: 'cheese_feta', name: 'پنیر نسبتاً کم‌چرب (صبحانه)', unit: 'قوطی کبریت (۳۰ گرم)', caloriePerUnit: 75 },
  { id: 'butter', name: 'کره حیوان/گیاهی', unit: 'قاشق چای‌خوری (۵ گرم)', caloriePerUnit: 36 },

  // --- غذاهای ایرانی (پرس/وعده‌ای) ---
  { id: 'ghormeh_sabzi', name: 'خورشت قورمه‌سبزی (بدون برنج)', unit: 'ملاقه (۱۵۰ گرم)', caloriePerUnit: 200 },
  { id: 'gheimeh', name: 'خورشت قیمه (بدون برنج)', unit: 'ملاقه (۱۵۰ گرم)', caloriePerUnit: 220 },
  { id: 'koobideh', name: 'کباب کوبیده', unit: 'سیخ (۱۰۰ گرم)', caloriePerUnit: 270 },
  { id: 'joojeh', name: 'جوجه کباب', unit: 'سیخ (۲۰۰ گرم)', caloriePerUnit: 340 },
  { id: 'kotlet', name: 'کتلت / شامی گوشت', unit: 'عدد متوسط (۶۰ گرم)', caloriePerUnit: 150 },
  { id: 'kuku_sabzi', name: 'کوکو سبزی', unit: 'برش متوسط (۷۰ گرم)', caloriePerUnit: 140 },
  { id: 'ash_reshteh', name: 'آش رشته (با کشک و پیازداغ)', unit: 'کاسه متوسط (۳۰۰ گرم)', caloriePerUnit: 380 },

  // --- میوه‌ها و سبزیجات ---
  { id: 'apple', name: 'سیب', unit: 'عدد متوسط (۱۵۰ گرم)', caloriePerUnit: 95 },
  { id: 'banana', name: 'موز', unit: 'عدد متوسط (۱۲۰ گرم)', caloriePerUnit: 105 },
  { id: 'cucumber', name: 'خیار', unit: 'عدد متوسط', caloriePerUnit: 15 },
  { id: 'tomato', name: 'گوجه‌فرنگی', unit: 'عدد متوسط', caloriePerUnit: 22 },
  { id: 'orange', name: 'پرتقال', unit: 'عدد متوسط', caloriePerUnit: 65 },
  { id: 'dates', name: 'خرما (مضافتی/زاهدی)', unit: 'عدد', caloriePerUnit: 23 },
  { id: 'dates_walnut', name: 'گردو', unit: 'عدد کامل (۸ گرم)', caloriePerUnit: 52 },

  // --- فست‌فود و تنقلات ---
  { id: 'pizza_meat', name: 'پیتزا مخلوط / گوشت و قارچ', unit: 'یک اسلایس متوسط', caloriePerUnit: 250 },
  { id: 'burger', name: 'همبرگر ساده', unit: 'عدد (بدون سس زیاد)', caloriePerUnit: 450 },
  { id: 'fries', name: 'سیب‌زمینی سرخ‌شده', unit: 'بشقاب کوچک (۱۰۰ گرم)', caloriePerUnit: 310 },
  { id: 'chips', name: 'چیپس سیب‌زمینی', unit: 'بسته کوچک (۶۰ گرم)', caloriePerUnit: 320 },
  { id: 'chocolate', name: 'شکلات تلخ ۷۰٪', unit: 'مربع کوچک (۱۰ گرم)', caloriePerUnit: 55 },

  // --- نوشیدنی‌ها و روغن‌ها ---
  { id: 'soda', name: 'نوشابه گازدار', unit: 'لیوان (۲۰۰ml)', caloriePerUnit: 90 },
  { id: 'soda_zero', name: 'نوشابه رژیمی / زيرو', unit: 'قوطی کامل', caloriePerUnit: 0 },
  { id: 'olive_oil', name: 'روغن زیتون / مایع', unit: 'قاشق غذاخوری (۱۰ گرم)', caloriePerUnit: 90 },
  { id: 'sugar', name: 'قند / شکر', unit: 'حبات قند (۴ گرم)', caloriePerUnit: 16 },
  { id: 'chai_coffee', name: 'چای / قهوه تلخ بدون شکر', unit: 'فنجان', caloriePerUnit: 2 }
];