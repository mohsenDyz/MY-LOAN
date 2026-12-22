import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';

/* ==========================================================================
   Material 3 Expressive (M3E) Physics Springs & Reusable Primitives
   ========================================================================== */

export const M3_SPRINGS = {
  fastSpatial: { type: 'spring', stiffness: 520, damping: 28, mass: 0.85 },
  defaultSpatial: { type: 'spring', stiffness: 360, damping: 26, mass: 0.95 },
  slowSpatial: { type: 'spring', stiffness: 220, damping: 25, mass: 1.05 },
  effects: { duration: 0.2, ease: [0.2, 0, 0, 1] },
};

/**
 * Authentic Material 3 Expressive organic shape containers (Scallop/Cookie,
 * Clover, Soft Burst, Arch, Pill) for hero icons, avatars, and badges.
 */
const SHAPE_PATHS = {
  scallop:
    'M50 3 C57 3, 62 11, 69 13 C76 15, 85 11, 89 17 C94 23, 89 32, 91 39 C93 46, 100 51, 98 58 C96 65, 88 68, 86 75 C84 82, 87 90, 81 94 C75 98, 66 92, 59 94 C52 96, 47 100, 40 97 C33 94, 29 86, 22 84 C15 82, 7 85, 4 78 C1 71, 8 63, 6 56 C4 49, 0 43, 3 36 C6 29, 14 27, 17 20 C20 13, 18 5, 25 3 C32 1, 39 7, 46 5 Z',
  clover:
    'M50 6 C66 6, 75 15, 76 24 C85 25, 94 34, 94 50 C94 66, 85 75, 76 76 C75 85, 66 94, 50 94 C34 94, 25 85, 24 76 C15 75, 6 66, 6 50 C6 34, 15 25, 24 24 C25 15, 34 6, 50 6 Z',
  burst:
    'M50 2 L61 15 L78 10 L81 27 L97 35 L89 50 L97 65 L81 73 L78 90 L61 85 L50 98 L39 85 L22 90 L19 73 L3 65 L11 50 L3 35 L19 27 L22 10 L39 15 Z',
  squircle:
    'M50 4 C82 4, 96 18, 96 50 C96 82, 82 96, 50 96 C18 96, 4 82, 4 50 C4 18, 18 4, 50 4 Z',
  arch:
    'M12 52 C12 22, 26 6, 50 6 C74 6, 88 22, 88 52 L88 78 C88 89, 80 94, 68 94 L32 94 C20 94, 12 89, 12 78 Z',
};

const TONE_MAP = {
  primary: {
    bg: 'var(--md-sys-color-primary-container)',
    fg: 'var(--md-sys-color-on-primary-container)',
  },
  secondary: {
    bg: 'var(--md-sys-color-secondary-container)',
    fg: 'var(--md-sys-color-on-secondary-container)',
  },
  tertiary: {
    bg: 'var(--md-sys-color-tertiary-container)',
    fg: 'var(--md-sys-color-on-tertiary-container)',
  },
  error: {
    bg: 'var(--md-sys-color-error-container)',
    fg: 'var(--md-sys-color-on-error-container)',
  },
  surface: {
    bg: 'var(--md-sys-color-surface-container-highest)',
    fg: 'var(--md-sys-color-on-surface)',
  },
};

export function ExpressiveShapeBadge({
  shape = 'clover',
  tone = 'primary',
  size = 44,
  customColor,
  className = '',
  children,
}) {
  const palette = TONE_MAP[tone] || TONE_MAP.primary;
  const fill = customColor ? `${customColor}24` : palette.bg;
  const color = customColor || palette.fg;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size, color }}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <path d={SHAPE_PATHS[shape] || SHAPE_PATHS.clover} fill={fill} />
      </svg>
      <span className="relative z-10 flex items-center justify-center">
        {children}
      </span>
    </div>
  );
}

/**
 * Material 3 Expressive Button with tactile shape morphing (pill -> squircle on press)
 */
const BUTTON_VARIANTS = {
  filled:
    'bg-m3-primary text-m3-on-primary hover:brightness-105 shadow-[var(--md-sys-shadow-sm)]',
  tonal:
    'bg-m3-primary-container text-m3-on-primary-container hover:brightness-110',
  secondary:
    'bg-m3-secondary-container text-m3-on-secondary-container hover:brightness-110',
  secondaryFilled:
    'bg-m3-secondary text-m3-on-secondary hover:brightness-105 shadow-[var(--md-sys-shadow-sm)]',
  tertiary:
    'bg-m3-tertiary-container text-m3-on-tertiary-container hover:brightness-110',
  tertiaryFilled:
    'bg-m3-tertiary text-m3-on-tertiary hover:brightness-105 shadow-[var(--md-sys-shadow-sm)]',
  error:
    'bg-m3-error-container text-m3-on-error-container hover:brightness-110',
  errorFilled:
    'bg-m3-error text-m3-on-error hover:brightness-105 shadow-[var(--md-sys-shadow-sm)]',
  outlined:
    'bg-transparent text-m3-on-surface border border-m3-outline-variant hover:bg-m3-surface-high',
  surface:
    'bg-m3-surface-high text-m3-on-surface hover:bg-m3-surface-highest',
  text: 'bg-transparent text-m3-primary hover:bg-m3-primary/10',
};

const BUTTON_SIZES = {
  xs: 'h-8 px-3 text-[11px] gap-1.5',
  sm: 'h-10 px-4 text-xs gap-2',
  md: 'h-12 px-5 text-[13px] gap-2',
  lg: 'h-14 px-6 text-sm gap-2.5',
};

export function ExpressiveButton({
  variant = 'filled',
  size = 'md',
  className = '',
  children,
  disabled,
  type = 'button',
  onClick,
  ...rest
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.965, borderRadius: 16 }}
      transition={M3_SPRINGS.fastSpatial}
      className={`m3-morph-pill inline-flex items-center justify-center font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed select-none ${
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.filled
      } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/**
 * Material 3 Expressive Connected Button Group / Segmented Tabs
 * Uses spring-animated layoutId pill highlight.
 */
export function ExpressiveSegmentedTabs({
  options = [],
  value,
  onChange,
  layoutId = 'm3-seg-tabs',
  tone = 'primary',
  className = '',
}) {
  const activeColors = {
    primary: 'bg-m3-primary text-m3-on-primary shadow-[var(--md-sys-shadow-sm)]',
    secondary:
      'bg-m3-secondary text-m3-on-secondary shadow-[var(--md-sys-shadow-sm)]',
    tertiary:
      'bg-m3-tertiary text-m3-on-tertiary shadow-[var(--md-sys-shadow-sm)]',
    error: 'bg-m3-error text-m3-on-error shadow-[var(--md-sys-shadow-sm)]',
  };

  return (
    <div
      className={`flex items-center gap-1 p-1.5 rounded-full bg-m3-surface-container ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const Icon = opt.icon;
        const activeClass =
          opt.tone && activeColors[opt.tone]
            ? activeColors[opt.tone]
            : activeColors[tone] || activeColors.primary;

        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer select-none ${
              isActive
                ? 'text-current'
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={M3_SPRINGS.fastSpatial}
                className={`absolute inset-0 rounded-full ${activeClass}`}
              />
            )}
            <span
              className={`relative z-10 flex items-center gap-1.5 ${
                isActive ? '' : ''
              }`}
              style={
                isActive
                  ? {
                      color:
                        opt.tone === 'error'
                          ? 'var(--md-sys-color-on-error)'
                          : opt.tone === 'secondary'
                          ? 'var(--md-sys-color-on-secondary)'
                          : opt.tone === 'tertiary'
                          ? 'var(--md-sys-color-on-tertiary)'
                          : tone === 'error'
                          ? 'var(--md-sys-color-on-error)'
                          : tone === 'secondary'
                          ? 'var(--md-sys-color-on-secondary)'
                          : tone === 'tertiary'
                          ? 'var(--md-sys-color-on-tertiary)'
                          : 'var(--md-sys-color-on-primary)',
                    }
                  : undefined
              }
            >
              {Icon && <Icon size={15} />}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Material 3 Expressive Progress Indicator
 * Thick rounded track with end stop-dot indicator and optional expressive wave.
 */
export function ExpressiveProgressBar({
  value = 0,
  tone = 'primary',
  customColor,
  height = 12,
  showStopDot = true,
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const toneColors = {
    primary: {
      fill: 'var(--md-sys-color-primary)',
      track: 'var(--md-sys-color-primary-container)',
    },
    secondary: {
      fill: 'var(--md-sys-color-secondary)',
      track: 'var(--md-sys-color-secondary-container)',
    },
    tertiary: {
      fill: 'var(--md-sys-color-tertiary)',
      track: 'var(--md-sys-color-tertiary-container)',
    },
    error: {
      fill: 'var(--md-sys-color-error)',
      track: 'var(--md-sys-color-error-container)',
    },
  };

  const colors = toneColors[tone] || toneColors.primary;
  const fillColor = customColor || colors.fill;
  const trackColor = customColor
    ? `color-mix(in srgb, ${customColor} 20%, var(--md-sys-color-surface-container-highest))`
    : `color-mix(in srgb, ${colors.track} 55%, var(--md-sys-color-surface-container-highest))`;

  return (
    <div
      className={`relative w-full rounded-full overflow-hidden flex items-center ${className}`}
      style={{ height, backgroundColor: trackColor }}
      dir="ltr"
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={M3_SPRINGS.defaultSpatial}
        className="h-full rounded-full"
        style={{ backgroundColor: fillColor }}
      />
      {showStopDot && clamped < 96 && (
        <span
          className="absolute right-1.5 rounded-full opacity-80"
          style={{
            width: Math.max(4, height * 0.36),
            height: Math.max(4, height * 0.36),
            backgroundColor: fillColor,
          }}
        />
      )}
    </div>
  );
}

/**
 * Material 3 Expressive Switch with spring-animated morphing thumb & checkmark
 */
export function ExpressiveSwitch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange && onChange(!checked)}
      className={`relative inline-flex items-center w-14 h-8 rounded-full p-1 transition-colors cursor-pointer shrink-0 disabled:opacity-45 ${
        checked
          ? 'bg-m3-primary'
          : 'bg-m3-surface-highest border-2 border-m3-outline'
      }`}
      dir="ltr"
    >
      <motion.span
        layout
        transition={M3_SPRINGS.fastSpatial}
        className={`flex items-center justify-center rounded-full shadow-sm ${
          checked
            ? 'w-6 h-6 ml-auto bg-m3-on-primary text-m3-primary'
            : 'w-4 h-4 mr-auto ml-0.5 bg-m3-outline text-transparent'
        }`}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </motion.span>
    </button>
  );
}

/**
 * Material 3 Expressive Bottom Sheet / Modal Dialog with spring entrance & drag handle
 */
export function ExpressiveSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  headerActions,
  centerOnDesktop = true,
  children,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${
            centerOnDesktop
              ? 'items-end sm:items-center justify-center p-0 sm:p-4'
              : 'items-end justify-center p-0'
          }`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={M3_SPRINGS.effects}
            onClick={onClose}
            className="fixed inset-0 backdrop-blur-md"
            style={{ backgroundColor: 'var(--md-sys-scrim)' }}
          />

          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.97 }}
            transition={M3_SPRINGS.defaultSpatial}
            className={`relative z-10 w-full max-w-md bg-m3-surface-low text-m3-on-surface shadow-[var(--md-sys-shadow-lg)] overflow-hidden flex flex-col max-h-[88vh] ${
              centerOnDesktop
                ? 'rounded-t-[32px] sm:rounded-[32px]'
                : 'rounded-t-[32px]'
            }`}
          >
            {/* Tactile M3E drag handle */}
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-m3-outline-variant" />
            </div>

            {title && (
              <div className="flex items-center justify-between gap-2 px-6 pt-2 pb-4 border-b border-m3-outline-variant/40">
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-m3-on-surface truncate">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-m3-on-surface-variant mt-0.5">
                      {subtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {headerActions}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="بستن"
                    className="w-9 h-9 rounded-full bg-m3-surface-high hover:bg-m3-surface-highest text-m3-on-surface-variant hover:text-m3-on-surface flex items-center justify-center transition cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            )}

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Material 3 Expressive Page Section Header
 */
export function ExpressiveSectionHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex items-center justify-between gap-3 px-1">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={16} className="text-m3-primary" />}
        <div>
          <h3 className="text-[13px] font-extrabold text-m3-on-surface tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-m3-on-surface-variant">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}
