// Pati Paneli — saf (DOM'suz) yardımcılar. Birim testleri: tests/panel.test.js

const pad = (n) => String(n).padStart(2, '0');

/** Yerel saatle YYYY-AA-GG anahtarı */
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
/** YYYY-AA-GG → yerel gece yarısı Date */
export function parseDay(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? dt : null;
}
export function addDays(key, n) {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
/** İki gün anahtarı arasındaki gün farkı (b - a) */
export function diffDays(a, b) {
  return Math.round((parseDay(b) - parseDay(a)) / 86400000);
}
function addMonths(key, n) {
  const d = parseDay(key);
  const day = d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(day, last)); // 31 Ocak + 1 ay → 28/29 Şubat
  return dayKey(t);
}

export const REPEATS = {
  none: 'Tekrar yok',
  week: 'Her hafta',
  month: 'Her ay',
  quarter: '3 ayda bir',
  year: 'Her yıl',
};

/** Tekrarlayan hatırlatıcının bir sonraki tarihi; tekrar yoksa null */
export function nextDate(key, repeat) {
  switch (repeat) {
    case 'week':
      return addDays(key, 7);
    case 'month':
      return addMonths(key, 1);
    case 'quarter':
      return addMonths(key, 3);
    case 'year':
      return addMonths(key, 12);
    default:
      return null;
  }
}

/** “bugün”, “yarın”, “3 gün sonra”, “2 gün gecikti” */
export function relativeDay(key, today = dayKey()) {
  const n = diffDays(today, key);
  if (n === 0) return 'Bugün';
  if (n === 1) return 'Yarın';
  if (n === -1) return 'Dün gecikti';
  if (n > 1) return `${n} gün sonra`;
  return `${-n} gün gecikti`;
}

/**
 * Paket etiketindeki (ya da veterinerin önerdiği) günlük miktarı öğünlere böler.
 * Miktarı panel önermez; yalnızca kullanıcının girdiği toplamı tam gramlarla paylaştırır.
 */
export function mealPlan({ daily, count, first = '08:00', last = '19:00' }) {
  const total = Math.round(Number(daily));
  const n = Math.round(Number(count));
  if (!Number.isFinite(total) || total < 1 || total > 5000) return { ok: false, error: 'Günlük miktarı 1 ile 5000 gram arasında yazın.' };
  if (!Number.isFinite(n) || n < 1 || n > 6) return { ok: false, error: 'Öğün sayısı 1 ile 6 arasında olmalı.' };
  const toMin = (t) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t || '');
    return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : null;
  };
  let a = toMin(first);
  let b = toMin(last);
  if (a === null || b === null) return { ok: false, error: 'Öğün saatlerini SS:DD biçiminde seçin.' };
  if (n > 1 && b <= a) return { ok: false, error: 'Son öğün saati ilk öğünden sonra olmalı.' };
  const base = Math.floor(total / n);
  const extra = total - base * n;
  const meals = Array.from({ length: n }, (_, i) => {
    const min = n === 1 ? a : Math.round((a + ((b - a) * i) / (n - 1)) / 5) * 5;
    return { time: `${pad(Math.floor(min / 60))}:${pad(min % 60)}`, grams: base + (i < extra ? 1 : 0) };
  });
  return { ok: true, total, meals };
}

/** Doğum tarihinden okunur yaş: “2 yaş 3 ay”, “5 aylık” */
export function ageText(birth, today = dayKey()) {
  const b = parseDay(birth);
  const t = parseDay(today);
  if (!b || !t || b > t) return '';
  let months = (t.getFullYear() - b.getFullYear()) * 12 + (t.getMonth() - b.getMonth());
  if (t.getDate() < b.getDate()) months -= 1;
  if (months < 1) {
    const w = Math.max(0, Math.floor(diffDays(birth, today) / 7));
    return w <= 1 ? 'Yeni doğmuş' : `${w} haftalık`;
  }
  if (months < 12) return `${months} aylık`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y} yaş ${m} ay` : `${y} yaş`;
}

/** Bugün dahil, rutini tamamen bitirilmiş art arda gün sayısı (bugün henüz bitmediyse dünden sayar) */
export function streak(isComplete, today = dayKey()) {
  let n = 0;
  let k = today;
  if (!isComplete(k)) k = addDays(k, -1);
  while (isComplete(k) && n < 3650) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

/* ---------- iCalendar (.ics) ---------- */
const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  // RFC 5545: 75 sekizli; çok baytlı karakterleri bölmeden
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    if (bytes + b > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
const RRULE = { week: 'FREQ=WEEKLY', month: 'FREQ=MONTHLY', quarter: 'FREQ=MONTHLY;INTERVAL=3', year: 'FREQ=YEARLY' };

/**
 * Hatırlatıcılardan takvim dosyası üretir. Her biri tüm gün etkinliği; o sabah 09:00'da takvim uyarısı.
 * @param {{id:string,title:string,date:string,repeat:string,petName?:string,note?:string}[]} items
 */
export function buildICS(items, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PatiKozmos//Pati Paneli//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Pati Paneli'];
  for (const it of items) {
    if (!parseDay(it.date)) continue;
    const d = it.date.replace(/-/g, '');
    const end = addDays(it.date, 1).replace(/-/g, '');
    const summary = it.petName ? `${it.title} · ${it.petName}` : it.title;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${icsEsc(it.id)}@patikozmos`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d}`,
      `DTEND;VALUE=DATE:${end}`,
      fold(`SUMMARY:${icsEsc(summary)}`)
    );
    if (RRULE[it.repeat]) lines.push(`RRULE:${RRULE[it.repeat]}`);
    if (it.note) lines.push(fold(`DESCRIPTION:${icsEsc(it.note)}`));
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${icsEsc(summary)}`), 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

/* ---------- varsayılan rutin ---------- */
export const DEFAULT_ROUTINE = {
  kopek: ['Sabah yürüyüşü', 'Kahvaltı', 'Birlikte oyun', 'Akşam yürüyüşü', 'Akşam yemeği', 'Taze su'],
  kedi: ['Kahvaltı', 'Birlikte oyun', 'Akşam yemeği', 'Kum kabı temizliği', 'Taze su'],
};

export const REMINDER_TYPES = ['Aşı', 'İç parazit uygulaması', 'Dış parazit uygulaması', 'Veteriner kontrolü', 'Tüy bakımı', 'Tırnak kesimi', 'Diş bakımı', 'Mama siparişi', 'Diğer'];

/** Yedek dosyasını doğrular; geçersizse açıklayıcı hata fırlatır */
export function validateBackup(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('Dosya okunamadı.');
  if (obj.app !== 'pati-paneli') throw new Error('Bu dosya bir Pati Paneli yedeği değil.');
  if (!Array.isArray(obj.data?.pets) || !Array.isArray(obj.data?.reminders) || typeof obj.data?.logs !== 'object') throw new Error('Yedek dosyası eksik ya da bozuk.');
  for (const p of obj.data.pets) {
    if (typeof p.id !== 'string' || typeof p.name !== 'string' || !['kopek', 'kedi'].includes(p.species)) throw new Error('Yedekteki dost bilgileri geçersiz.');
  }
  return obj.data;
}
