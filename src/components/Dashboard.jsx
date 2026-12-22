import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  ChevronDown,
  ArrowDownRight,
  ArrowUpRight,
  ShoppingBag,
  Receipt,
  Tag,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { ExpressiveShapeBadge, M3_SPRINGS } from './m3/ExpressiveUI';

export default function Dashboard({
  balance = 0,
  totalAssets = 0,
  transactions = [],
  onOpenAddModal,
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectOption = (type) => {
    setIsDropdownOpen(false);
    if (onOpenAddModal) {
      onOpenAddModal(type);
    }
  };

  return (
    <div className="min-h-screen bg-m3-bg text-m3-on-surface pb-28 flex flex-col gap-5 select-none text-right">
      {/* کارت قهرمان موجودی — Material 3 Expressive */}
      <div className="mx-4 mt-2 m3-hero-surface rounded-[32px] p-6 text-center space-y-4 shadow-[var(--md-sys-shadow-sm)] border border-m3-outline-variant/30">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-m3-primary-container text-m3-on-primary-container text-[11px] font-extrabold">
          <Wallet size={13} />
          <span>موجودی قابل خرج اصلی</span>
        </div>

        <div className="flex items-baseline justify-center gap-2" dir="ltr">
          <span
            className={`text-[40px] m3-display m3-num ${
              balance < 0 ? 'text-m3-error' : 'text-m3-on-surface'
            }`}
          >
            {balance < 0
              ? `${Math.abs(balance).toLocaleString('fa-IR')}-`
              : balance.toLocaleString('fa-IR')}
          </span>
          <span className="text-xs font-bold text-m3-on-surface-variant">تومان</span>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-m3-surface-low/80 text-xs text-m3-on-surface-variant">
          <span>کل دارایی (موجودی + صندوق‌ها):</span>
          <span
            className={`font-extrabold m3-num ${
              totalAssets < 0 ? 'text-m3-error' : 'text-m3-secondary'
            }`}
            dir="ltr"
          >
            {totalAssets < 0
              ? `${Math.abs(totalAssets).toLocaleString('fa-IR')}-`
              : totalAssets.toLocaleString('fa-IR')}{' '}
            تومان
          </span>
        </div>

        {/* دکمه دوتکه رسمی Material 3 Expressive Split Button */}
        <div className="pt-1 relative" ref={dropdownRef}>
          <div className="flex items-center gap-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={M3_SPRINGS.fastSpatial}
              onClick={() => handleSelectOption('single')}
              className="flex-1 h-13 bg-m3-primary text-m3-on-primary rounded-r-full rounded-l-[8px] px-5 flex items-center justify-center gap-2 font-extrabold text-sm shadow-[var(--md-sys-shadow-sm)] cursor-pointer hover:brightness-105 transition"
            >
              <Plus size={19} strokeWidth={2.5} />
              <span>دخل و خرج</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={M3_SPRINGS.fastSpatial}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-label="گزینه‌های ثبت تراکنش"
              className={`h-13 w-13 bg-m3-primary text-m3-on-primary flex items-center justify-center shadow-[var(--md-sys-shadow-sm)] cursor-pointer hover:brightness-105 transition-all ${
                isDropdownOpen ? 'rounded-full' : 'rounded-l-full rounded-r-[8px]'
              }`}
            >
              <motion.span
                animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                transition={M3_SPRINGS.fastSpatial}
              >
                <ChevronDown size={19} />
              </motion.span>
            </motion.button>
          </div>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={M3_SPRINGS.fastSpatial}
                className="absolute left-0 top-full mt-2 w-60 bg-m3-surface-high border border-m3-outline-variant/45 rounded-[24px] shadow-[var(--md-sys-shadow-lg)] p-1.5 z-50"
              >
                <button
                  type="button"
                  onClick={() => handleSelectOption('single')}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[18px] hover:bg-m3-surface-highest text-xs font-bold text-m3-on-surface transition text-right cursor-pointer"
                >
                  <ExpressiveShapeBadge shape="clover" tone="primary" size={32}>
                    <Tag size={14} />
                  </ExpressiveShapeBadge>
                  <span>ثبت تک خرید (معمولی)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectOption('multi')}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[18px] hover:bg-m3-surface-highest text-xs font-bold text-m3-on-surface transition text-right cursor-pointer"
                >
                  <ExpressiveShapeBadge shape="scallop" tone="tertiary" size={32}>
                    <Receipt size={14} />
                  </ExpressiveShapeBadge>
                  <span>ثبت فاکتور (چندمحصولی)</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* تراکنش‌های اخیر — لیست گروهی M3 Expressive */}
      <div className="flex-1 bg-m3-surface-low rounded-t-[36px] px-5 pt-3 pb-6 space-y-4 border-t border-m3-outline-variant/30">
        <div className="w-11 h-1.5 bg-m3-outline-variant rounded-full mx-auto" />

        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-extrabold text-m3-on-surface">تراکنش‌های اخیر</h3>
          <span className="text-[11px] font-bold text-m3-on-surface-variant m3-num">
            {transactions.length.toLocaleString('fa-IR')} مورد
          </span>
        </div>

        {transactions && transactions.length > 0 ? (
          <div className="m3-list-group">
            {transactions.map((tx, idx) => {
              const isExpense =
                tx.type === 'expense' || (tx.amount && Number(tx.amount) < 0);
              const amountValue = Math.abs(Number(tx.amount) || 0);

              return (
                <div
                  key={tx.id || idx}
                  className="m3-list-item m3-list-item-interactive bg-m3-surface-container px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ExpressiveShapeBadge
                      shape={tx.isMultiItem ? 'scallop' : isExpense ? 'squircle' : 'clover'}
                      tone={tx.isMultiItem ? 'tertiary' : isExpense ? 'error' : 'secondary'}
                      size={42}
                    >
                      {tx.isMultiItem ? (
                        <ShoppingBag size={18} />
                      ) : isExpense ? (
                        <ArrowDownRight size={18} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </ExpressiveShapeBadge>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-bold text-m3-on-surface truncate">
                          {tx.title || (isExpense ? 'هزینه' : 'درآمد')}
                        </span>
                        {tx.isMultiItem && (
                          <span className="bg-m3-tertiary-container text-m3-on-tertiary-container text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0">
                            فاکتور
                          </span>
                        )}
                      </div>
                      {(tx.categoryName || tx.category) && (
                        <span className="text-[11px] text-m3-on-surface-variant block mt-0.5">
                          {tx.categoryName || tx.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`px-3 py-1.5 rounded-full shrink-0 ${
                      isExpense
                        ? 'bg-m3-error-container text-m3-on-error-container'
                        : 'bg-m3-secondary-container text-m3-on-secondary-container'
                    }`}
                  >
                    <span className="text-xs font-extrabold m3-num" dir="ltr">
                      {isExpense ? '-' : '+'}
                      {amountValue.toLocaleString('fa-IR')} تومان
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-m3-surface-container rounded-[28px] py-10 px-6 text-center space-y-3">
            <ExpressiveShapeBadge shape="burst" tone="primary" size={56} className="mx-auto">
              <Sparkles size={24} />
            </ExpressiveShapeBadge>
            <p className="text-xs font-bold text-m3-on-surface-variant">
              هنوز هیچ تراکنشی ثبت نشده است
            </p>
          </div>
        )}
      </div>
    </div>
  );
}