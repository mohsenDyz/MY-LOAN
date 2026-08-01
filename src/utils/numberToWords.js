const ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هیجده', 'نوزده'];
const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const units = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

export function numberToPersianWords(num) {
  if (!num || isNaN(num) || num === 0) return '';
  if (num < 0) return 'منفی ' + numberToPersianWords(Math.abs(num));

  let strNum = Math.floor(num).toString();
  let parts = [];
  
  while (strNum.length > 0) {
    parts.push(parseInt(strNum.slice(-3), 10));
    strNum = strNum.slice(0, -3);
  }

  let words = [];
  for (let i = 0; i < parts.length; i++) {
    let p = parts[i];
    if (p === 0) continue;
    
    let partWords = [];
    let h = Math.floor(p / 100);
    let t = Math.floor((p % 100) / 10);
    let o = p % 10;

    if (h > 0) partWords.push(hundreds[h]);
    
    if (t === 1) {
      partWords.push(teens[o]);
    } else {
      if (t > 1) partWords.push(tens[t]);
      if (o > 0) partWords.push(ones[o]);
    }

    let unit = units[i];
    let partStr = partWords.join(' و ');
    if (unit) partStr += ' ' + unit;
    
    words.unshift(partStr);
  }

  return words.join(' و ') + ' تومان';
}