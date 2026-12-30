import type { PrayerKey, Timings } from "./prayerTimes";

export const PRAYER_ORDER: PrayerKey[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
export const OBLIGATORY: PrayerKey[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const PRAYER_LABEL: Record<PrayerKey, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const HIJRI_MONTHS = [
  "محرّم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوّال",
  "ذو القعدة",
  "ذو الحجة",
];

/* ------------------------- أرقام وتنسيق ------------------------- */
const AR_DIG = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
export const digits = (s: string | number, arabic: boolean) => {
  const str = String(s);
  if (!arabic) return str;
  return str.replace(/[0-9]/g, (d) => AR_DIG[Number(d)]);
};

export function fmtClock(totalMinutes: number, arabic: boolean, use24: boolean) {
  const m = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (use24) return digits(`${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`, arabic);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? "ص" : "م";
  return `${digits(h12, arabic)}:${digits(String(mm).padStart(2, "0"), arabic)} ${suffix}`;
}

export function fmtCountdown(seconds: number, arabic: boolean) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return digits(
    `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`,
    arabic,
  );
}

export const fmtDegrees = (v: number, arabic: boolean) =>
  `${digits(Math.round(v), arabic)}°`;

/* --------------------------- المناطق الزمنية --------------------------- */
const cache = new Map<string, number>();

export function tzOffsetHours(tz: string, date: Date): number {
  const key = `${tz}|${date.getFullYear()}-${date.getMonth()}`;
  const hit = cache.get(key);
  if (hit != null) return hit;
  let offset = -date.getTimezoneOffset() / 60;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "longOffset",
    }).formatToParts(date);
    const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    const m = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
    if (m) {
      offset = (m[1] === "-" ? -1 : 1) * (Number(m[2]) + Number(m[3]) / 60);
    }
  } catch {
    /* المنطقة غير مدعومة — نستخدم توقيت الجهاز */
  }
  cache.set(key, offset);
  return offset;
}

export interface Zoned {
  y: number;
  m: number;
  d: number;
  minutes: number;
  seconds: number;
  weekday: number;
}

const weekdayMap: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

export function zoned(now: Date, tz: string): Zoned {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    }).formatToParts(now);
  } catch {
    parts = [];
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const y = Number(get("year")) || now.getFullYear();
  const m = Number(get("month")) || now.getMonth() + 1;
  const d = Number(get("day")) || now.getDate();
  const h = Number(get("hour")) || 0;
  const mi = Number(get("minute")) || 0;
  const s = Number(get("second")) || 0;
  const wd = weekdayMap[get("weekday")] ?? now.getDay();
  return { y, m, d, minutes: h * 60 + mi, seconds: s, weekday: wd };
}

export const AR_WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
export const AR_MONTHS_G = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

/* --------------------------- التاريخ الهجري --------------------------- */
/** التاريخ الهجري ليوم ميلادي محدد في منطقة زمنية معيّنة */
export function hijriForDay(
  y: number,
  m: number,
  d: number,
  tz: string,
  offsetDays = 0,
) {
  const off = tzOffsetHours(tz, new Date(y, m - 1, d));
  const instant = new Date(Date.UTC(y, m - 1, d, 12) - off * 3600000 + offsetDays * 86400000);
  return hijriDate(instant, tz, 0);
}

export function hijriDate(now: Date, tz: string, offsetDays = 0) {
  const stamp = new Date(now.getTime() + offsetDays * 86400000);
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      timeZone: tz,
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).formatToParts(stamp);
  } catch {
    return { label: "", year: 0, month: 0, day: 0 };
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const day = Number(get("day"));
  const month = Number(get("month"));
  const year = Number(get("year"));
  return {
    label: `${day} ${HIJRI_MONTHS[Math.min(11, Math.max(0, month - 1))]} ${year} هـ`,
    year,
    month,
    day,
  };
}

/* --------------------------- الصلاة القادمة --------------------------- */
export interface NextInfo {
  key: PrayerKey;
  at: number;
  remaining: number;
  isTomorrow: boolean;
  progress: number;
  prevKey: PrayerKey;
}

export function nextPrayer(nowSec: number, today: Timings, tomorrow: Timings): NextInfo {
  let found: { key: PrayerKey; at: number } | null = null;
  for (const k of OBLIGATORY) {
    if (today[k] * 60 > nowSec) {
      found = { key: k, at: today[k] };
      break;
    }
  }
  if (found) {
    const idx = OBLIGATORY.indexOf(found.key);
    const prevKey = idx === 0 ? "isha" : OBLIGATORY[idx - 1];
    const prevAt = idx === 0 ? today.isha - 1440 : today[prevKey];
    const span = found.at * 60 - prevAt * 60;
    const progress = span > 0 ? Math.min(1, (nowSec - prevAt * 60) / span) : 0;
    return {
      key: found.key,
      at: found.at,
      remaining: found.at * 60 - nowSec,
      isTomorrow: false,
      progress,
      prevKey,
    };
  }
  const span = 1440 * 60 - today.isha * 60 + tomorrow.fajr * 60;
  const elapsed = nowSec - today.isha * 60;
  return {
    key: "fajr",
    at: tomorrow.fajr,
    remaining: span - Math.max(0, elapsed),
    isTomorrow: true,
    progress: Math.min(1, Math.max(0, elapsed) / (span || 1)),
    prevKey: "isha",
  };
}
