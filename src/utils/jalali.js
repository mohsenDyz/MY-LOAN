export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export function isJalaliLeapYear(jy) {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2262, 2324, 2394, 2456, 3178,
  ];
  let bl = breaks.length;
  let jp = breaks[0];
  let jump = 0;
  for (let i = 1; i < bl; i++) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    jp = jm;
  }
  let n = jy - jp;
  if (jump - n < 6) n = n - jump + Math.floor((jump + 4) / 33) * 33;
  let leap = ((n + 1) % 33 - 1) % 4;
  if (leap === -1) leap = 4;
  return leap === 0;
}

export function getJalaliMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function getJalaliPartsFromDate(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);

    const year = Number(parts.find((p) => p.type === 'year')?.value || 1405);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    return { year, month, day };
  } catch {
    return { year: 1405, month: 1, day: 1 };
  }
}

export function getTodayJalali() {
  return getJalaliPartsFromDate(new Date());
}

export function addJalaliMonths(startJalali, offsetMonths, preferredDay) {
  if (!startJalali || !startJalali.year || !startJalali.month) return null;

  const totalMonths =
    startJalali.year * 12 + (startJalali.month - 1) + offsetMonths;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  const targetDay = Number(preferredDay || startJalali.day || 1);
  const maxDay = getJalaliMonthLength(year, month);
  const day = Math.max(1, Math.min(targetDay, maxDay));

  return { year, month, day };
}

export function formatJalaliDate(jDate, includeYear = true) {
  if (!jDate || !jDate.year || !jDate.month || !jDate.day) return '';
  const dayStr = Number(jDate.day).toLocaleString('fa-IR');
  const monthName = PERSIAN_MONTHS[jDate.month - 1] || '';
  if (!includeYear) return `${dayStr} ${monthName}`;
  const yearStr = Number(jDate.year).toLocaleString('fa-IR', {
    useGrouping: false,
  });
  return `${dayStr} ${monthName} ${yearStr}`;
}

export function resolveLoanFirstJalali(loan) {
  if (loan?.firstPaymentJalali?.year && loan?.firstPaymentJalali?.month) {
    return {
      year: Number(loan.firstPaymentJalali.year),
      month: Number(loan.firstPaymentJalali.month),
      day: Number(loan.firstPaymentJalali.day || loan.payDay || 1),
    };
  }

  // Fallback for legacy loans without firstPaymentJalali
  const createdMs = loan?.createdAt?.toMillis
    ? loan.createdAt.toMillis()
    : loan?.createdAt?.seconds
    ? loan.createdAt.seconds * 1000
    : Date.now();
  const base = getJalaliPartsFromDate(new Date(createdMs));
  const payDay = Number(loan?.payDay || base.day || 1);
  const maxDay = getJalaliMonthLength(base.year, base.month);
  return {
    year: base.year,
    month: base.month,
    day: Math.min(payDay, maxDay),
  };
}

export function getInstallmentDueDate(loan, installmentIndexZeroBased) {
  const first = resolveLoanFirstJalali(loan);
  const preferredDay = Number(loan?.payDay || first.day || 1);
  return addJalaliMonths(first, installmentIndexZeroBased, preferredDay);
}

export function getNextPaymentDueDate(loan) {
  const paid = Number(loan?.paidInstallments || 0);
  const total = Number(loan?.installments || 1);
  if (paid >= total) return null;
  return getInstallmentDueDate(loan, paid);
}

export function getPersianTodayDate() {
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return new Date().toLocaleDateString('fa-IR', options);
}