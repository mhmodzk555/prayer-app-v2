/**
 * محرّك حساب مواقيت الصلاة (خوارزمية PrayTimes المجربة) — يعمل بالكامل داخل الجهاز.
 * الزوايا والمعادلات الفلكية مأخوذة من الطريقة المعروفة عالمياً لحساب الشروق/الغروب وزاوية الفجر والعشاء.
 */

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export type AsrSchool = "standard" | "hanafi";
export type HighLats = "NightMiddle" | "AngleBased" | "OneSeventh" | "None";

export interface MethodDef {
  id: string;
  name: string;
  fajr: number;
  ishaAngle?: number;
  /** دقائق بعد المغرب (مثل أم القرى 90 دقيقة) */
  ishaMinutes?: number;
  note: string;
}

export const METHODS: MethodDef[] = [
  { id: "UmmAlQura", name: "أم القرى — مكة المكرمة", fajr: 18.5, ishaMinutes: 90, note: "المملكة العربية السعودية" },
  { id: "MWL", name: "رابطة العالم الإسلامي", fajr: 18, ishaAngle: 17, note: "أوروبا وأجزاء من العالم" },
  { id: "Egyptian", name: "الهيئة المصرية العامة للمساحة", fajr: 19.5, ishaAngle: 17.5, note: "مصر وأفريقيا" },
  { id: "Karachi", name: "جامعة العلوم الإسلامية — كراتشي", fajr: 18, ishaAngle: 18, note: "باكستان والهند" },
  { id: "ISNA", name: "الجمعية الإسلامية لأمريكا الشمالية", fajr: 15, ishaAngle: 15, note: "أمريكا وكندا" },
  { id: "Dubai", name: "دائرة الشؤون الإسلامية — دبي", fajr: 18.2, ishaAngle: 18.2, note: "الإمارات" },
  { id: "Qatar", name: "قطر", fajr: 18, ishaMinutes: 90, note: "دولة قطر" },
  { id: "Kuwait", name: "الكويت", fajr: 18, ishaAngle: 17.5, note: "دولة الكويت" },
  { id: "Turkey", name: "الديانة التركية", fajr: 18, ishaAngle: 17, note: "تركيا" },
  { id: "Tunisia", name: "تونس", fajr: 18, ishaAngle: 18, note: "تونس" },
  { id: "Algeria", name: "الجزائر", fajr: 18, ishaAngle: 17, note: "الجزائر" },
  { id: "Morocco", name: "المغرب", fajr: 19, ishaAngle: 17, note: "المملكة المغربية" },
  { id: "Singapore", name: "سنغافورة وجنوب شرق آسيا", fajr: 20, ishaAngle: 18, note: "سنغافورة وماليزيا وإندونيسيا" },
  { id: "Custom", name: "طريقة مخصّصة (زوايا يدوية)", fajr: 18, ishaAngle: 17, note: "اضبط الزوايا بنفسك" },
];

export const methodById = (id: string): MethodDef =>
  METHODS.find((m) => m.id === id) ?? METHODS[0];

export const DEFAULT_METHOD_BY_COUNTRY: Record<string, string> = {
  SA: "UmmAlQura",
  AE: "Dubai",
  QA: "Qatar",
  KW: "Kuwait",
  EG: "Egyptian",
  PK: "Karachi",
  IN: "Karachi",
  US: "ISNA",
  CA: "ISNA",
  TR: "Turkey",
  TN: "Tunisia",
  DZ: "Algeria",
  MA: "Morocco",
  SG: "Singapore",
  MY: "Singapore",
  ID: "Singapore",
  BH: "UmmAlQura",
  OM: "UmmAlQura",
  JO: "UmmAlQura",
  PS: "UmmAlQura",
  LB: "MWL",
  SY: "MWL",
  IQ: "Karachi",
  YE: "UmmAlQura",
  SD: "MWL",
  LY: "MWL",
  DE: "MWL",
  FR: "MWL",
  GB: "MWL",
};

/* ------------------------------- الرياضيات ------------------------------- */
const dtr = (d: number) => (d * Math.PI) / 180;
const rtd = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(dtr(d));
const cos = (d: number) => Math.cos(dtr(d));
const tan = (d: number) => Math.tan(dtr(d));
const arcsin = (x: number) => rtd(Math.asin(x));
const arccos = (x: number) => rtd(Math.acos(x));
const arccot = (x: number) => rtd(Math.atan(1 / x));
const fix = (a: number, b: number) => {
  const v = a - b * Math.floor(a / b);
  return v < 0 ? v + b : v;
};
const fixAngle = (a: number) => fix(a, 360);
const fixHour = (a: number) => fix(a, 24);

function julian(year: number, month: number, day: number) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = rtd(Math.atan2(cos(e) * sin(L), cos(L))) / 15;
  return { decl: arcsin(sin(e) * sin(L)), eqt: q / 15 - fixHour(RA) };
}

/* ------------------------------ الحساب ------------------------------ */
export interface CalcInput {
  lat: number;
  lng: number;
  /** فرق التوقيت بالساعات (مثال: 3 أو 5.5 أو -5) */
  tz: number;
  year: number;
  month: number; // 1-12
  day: number;
  method: MethodDef;
  asr: AsrSchool;
  highLats?: HighLats;
  /** تعديلات يدوية بالدقائق لكل صلاة */
  adjust?: Partial<Record<PrayerKey, number>>;
}

/** المواقيت بالدقائق من منتصف الليل (بتوقيت المدينة المختارة) */
export type Timings = Record<PrayerKey, number>;

export function computeTimings(input: CalcInput): Timings {
  const { lat, lng, tz, year, month, day, method, asr: asrSchool } = input;
  const jd = julian(year, month, day) - lng / 360;
  const highLats: HighLats = input.highLats ?? "NightMiddle";
  const ishaAngle = method.ishaAngle ?? 17;

  /** t بالساعات الشمسية؛ يُحوَّل إلى جزء من اليوم قبل حساب موضع الشمس */
  const midDay = (t: number) => fixHour(12 - sunPosition(jd + t / 24).eqt);

  const sunAngleTime = (angle: number, t: number, ccw = false) => {
    const sp = sunPosition(jd + t / 24);
    const noon = fixHour(12 - sp.eqt);
    const cosine = (-sin(angle) - sin(sp.decl) * sin(lat)) / (cos(sp.decl) * cos(lat));
    if (cosine > 1 || cosine < -1) return NaN;
    const t0 = arccos(cosine) / 15;
    return noon + (ccw ? -t0 : t0);
  };

  const asrTime = (factor: number, t: number) => {
    const decl = sunPosition(jd + t / 24).decl;
    const angle = -arccot(factor + tan(Math.abs(lat - decl)));
    return sunAngleTime(angle, t);
  };

  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };

  for (let i = 0; i < 2; i++) {
    const fajr = sunAngleTime(method.fajr, t.fajr, true);
    const sunrise = sunAngleTime(0.833, t.sunrise, true);
    const dhuhr = midDay(t.dhuhr);
    const asr = asrTime(asrSchool === "hanafi" ? 2 : 1, t.asr);
    const sunset = sunAngleTime(0.833, t.sunset);
    const isha = sunAngleTime(ishaAngle, t.isha);
    t = { fajr, sunrise, dhuhr, asr, sunset, isha };
  }

  // تحويل الوقت الشمسي إلى توقيت الساعة المحلي
  const offset = tz - lng / 15;
  const local: Record<string, number> = {};
  (Object.keys(t) as (keyof typeof t)[]).forEach((k) => {
    local[k] = t[k] + offset;
  });

  // معالجة خطوط العرض العالية (مثل PrayTimes)
  const night = fixHour(local.sunrise - local.sunset);
  const nightPortion = (angle: number) => {
    const f =
      highLats === "AngleBased" ? angle / 60 : highLats === "OneSeventh" ? 1 / 7 : 1 / 2;
    return f * night;
  };
  if (highLats !== "None") {
    const pF = nightPortion(method.fajr);
    if (isNaN(local.fajr) || fixHour(local.sunrise - local.fajr) > pF)
      local.fajr = local.sunrise - pF;
    const pI = nightPortion(ishaAngle);
    if (isNaN(local.isha) || fixHour(local.isha - local.sunset) > pI)
      local.isha = local.sunset + pI;
  }
  if (isNaN(local.fajr)) local.fajr = local.sunrise - night / 2;
  if (isNaN(local.isha)) local.isha = local.sunset + night / 2;
  if (isNaN(local.asr)) local.asr = local.dhuhr + 3.5;
  if (isNaN(local.sunrise)) local.sunrise = local.dhuhr - 6;
  if (isNaN(local.sunset)) local.sunset = local.dhuhr + 6;

  // عشاء بعد المغرب بمقدار دقائق (أم القرى، قطر…)
  if (method.ishaMinutes != null) local.isha = local.sunset + method.ishaMinutes / 60;

  const toMinutes = (h: number) => Math.round(((h % 24) + 24) % 24 * 60);

  const out: Timings = {
    fajr: toMinutes(local.fajr),
    sunrise: toMinutes(local.sunrise),
    dhuhr: toMinutes(local.dhuhr + 1 / 60),
    asr: toMinutes(local.asr),
    maghrib: toMinutes(local.sunset + 1 / 60),
    isha: toMinutes(local.isha),
  };

  const adj = input.adjust ?? {};
  (Object.keys(out) as PrayerKey[]).forEach((k) => {
    out[k] = (out[k] + (adj[k] ?? 0) + 1440) % 1440;
  });
  return out;
}

/* --------------------------- اتجاه القبلة --------------------------- */
const KAABA = { lat: 21.4224779, lng: 39.8261885 };

export function qiblaBearing(lat: number, lng: number) {
  const dLng = dtr(KAABA.lng - lng);
  const φ1 = dtr(lat);
  const φ2 = dtr(KAABA.lat);
  const y = Math.sin(dLng);
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(dLng);
  return (rtd(Math.atan2(y, x)) + 360) % 360;
}

export function distanceToKaaba(lat: number, lng: number) {
  const R = 6371;
  const dLat = dtr(KAABA.lat - lat);
  const dLng = dtr(KAABA.lng - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(dtr(lat)) * Math.cos(dtr(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* ------------------------------ المدن ------------------------------ */
export interface City {
  id: string;
  name: string;
  country: string;
  cc: string;
  lat: number;
  lng: number;
  tz: string;
}

export const CITIES: City[] = [
  { id: "makkah", name: "مكة المكرمة", country: "السعودية", cc: "SA", lat: 21.4225, lng: 39.8262, tz: "Asia/Riyadh" },
  { id: "madinah", name: "المدينة المنورة", country: "السعودية", cc: "SA", lat: 24.4686, lng: 39.6142, tz: "Asia/Riyadh" },
  { id: "riyadh", name: "الرياض", country: "السعودية", cc: "SA", lat: 24.7136, lng: 46.6753, tz: "Asia/Riyadh" },
  { id: "jeddah", name: "جدة", country: "السعودية", cc: "SA", lat: 21.4858, lng: 39.1406, tz: "Asia/Riyadh" },
  { id: "dammam", name: "الدمام", country: "السعودية", cc: "SA", lat: 26.4207, lng: 50.0888, tz: "Asia/Riyadh" },
  { id: "abha", name: "أبها", country: "السعودية", cc: "SA", lat: 18.2164, lng: 40.0856, tz: "Asia/Riyadh" },
  { id: "tabuk", name: "تبوك", country: "السعودية", cc: "SA", lat: 28.3835, lng: 36.5662, tz: "Asia/Riyadh" },
  { id: "dubai", name: "دبي", country: "الإمارات", cc: "AE", lat: 25.2048, lng: 55.2708, tz: "Asia/Dubai" },
  { id: "abudhabi", name: "أبوظبي", country: "الإمارات", cc: "AE", lat: 24.4539, lng: 54.3773, tz: "Asia/Dubai" },
  { id: "doha", name: "الدوحة", country: "قطر", cc: "QA", lat: 25.2861, lng: 51.4312, tz: "Asia/Qatar" },
  { id: "kuwait", name: "الكويت", country: "الكويت", cc: "KW", lat: 29.3754, lng: 47.9774, tz: "Asia/Kuwait" },
  { id: "manama", name: "المنامة", country: "البحرين", cc: "BH", lat: 26.2285, lng: 50.5860, tz: "Asia/Bahrain" },
  { id: "muscat", name: "مسقط", country: "عُمان", cc: "OM", lat: 23.5880, lng: 58.3829, tz: "Asia/Muscat" },
  { id: "sanaa", name: "صنعاء", country: "اليمن", cc: "YE", lat: 15.3694, lng: 44.1910, tz: "Asia/Aden" },
  { id: "cairo", name: "القاهرة", country: "مصر", cc: "EG", lat: 30.0444, lng: 31.2357, tz: "Africa/Cairo" },
  { id: "alex", name: "الإسكندرية", country: "مصر", cc: "EG", lat: 31.2001, lng: 29.9187, tz: "Africa/Cairo" },
  { id: "amman", name: "عمّان", country: "الأردن", cc: "JO", lat: 31.9539, lng: 35.9106, tz: "Asia/Amman" },
  { id: "jerusalem", name: "القدس", country: "فلسطين", cc: "PS", lat: 31.7683, lng: 35.2137, tz: "Asia/Hebron" },
  { id: "gaza", name: "غزة", country: "فلسطين", cc: "PS", lat: 31.5014, lng: 34.4665, tz: "Asia/Hebron" },
  { id: "beirut", name: "بيروت", country: "لبنان", cc: "LB", lat: 33.8938, lng: 35.5018, tz: "Asia/Beirut" },
  { id: "damascus", name: "دمشق", country: "سوريا", cc: "SY", lat: 33.5138, lng: 36.2765, tz: "Asia/Damascus" },
  { id: "baghdad", name: "بغداد", country: "العراق", cc: "IQ", lat: 33.3152, lng: 44.3661, tz: "Asia/Baghdad" },
  { id: "khartoum", name: "الخرطوم", country: "السودان", cc: "SD", lat: 15.5007, lng: 32.5599, tz: "Africa/Khartoum" },
  { id: "tripoli", name: "طرابلس", country: "ليبيا", cc: "LY", lat: 32.7264, lng: 14.7914, tz: "Africa/Tripoli" },
  { id: "tunis", name: "تونس", country: "تونس", cc: "TN", lat: 36.8065, lng: 10.1815, tz: "Africa/Tunis" },
  { id: "algiers", name: "الجزائر", country: "الجزائر", cc: "DZ", lat: 36.7538, lng: 3.0588, tz: "Africa/Algiers" },
  { id: "casablanca", name: "الدار البيضاء", country: "المغرب", cc: "MA", lat: 33.5731, lng: 7.5898, tz: "Africa/Casablanca" },
  { id: "rabat", name: "الرباط", country: "المغرب", cc: "MA", lat: 34.0209, lng: 6.8416, tz: "Africa/Casablanca" },
  { id: "nouakchott", name: "نواكشوط", country: "موريتانيا", cc: "MR", lat: 18.0792, lng: 15.9730, tz: "Africa/Nouakchott" },
  { id: "istanbul", name: "إstanbul", country: "تركيا", cc: "TR", lat: 41.0082, lng: 28.9784, tz: "Europe/Istanbul" },
  { id: "london", name: "لندن", country: "بريطانيا", cc: "GB", lat: 51.5074, lng: -0.1278, tz: "Europe/London" },
  { id: "paris", name: "باريس", country: "فرنسا", cc: "FR", lat: 48.8566, lng: 2.3522, tz: "Europe/Paris" },
  { id: "berlin", name: "برلين", country: "ألمانيا", cc: "DE", lat: 52.5200, lng: 13.4050, tz: "Europe/Berlin" },
  { id: "newyork", name: "نيويورك", country: "أمريكا", cc: "US", lat: 40.7128, lng: -74.0060, tz: "America/New_York" },
  { id: "losangeles", name: "لوس أنجلوس", country: "أمريكا", cc: "US", lat: 34.0522, lng: -118.2437, tz: "America/Los_Angeles" },
  { id: "toronto", name: "تورونتو", country: "كندا", cc: "CA", lat: 43.6532, lng: -79.3832, tz: "America/Toronto" },
  { id: "karachi", name: "كراتشي", country: "باكستان", cc: "PK", lat: 24.8607, lng: 67.0011, tz: "Asia/Karachi" },
  { id: "lahore", name: "لاهور", country: "باكستان", cc: "PK", lat: 31.5204, lng: 74.3587, tz: "Asia/Karachi" },
  { id: "delhi", name: "دلهي", country: "الهند", cc: "IN", lat: 28.7041, lng: 77.1025, tz: "Asia/Kolkata" },
  { id: "jakarta", name: "جاكرتا", country: "إندونيسيا", cc: "ID", lat: -6.2088, lng: 106.8456, tz: "Asia/Jakarta" },
  { id: "kualalumpur", name: "كوالالمبور", country: "ماليزيا", cc: "MY", lat: 3.1390, lng: 101.6869, tz: "Asia/Kuala_Lumpur" },
  { id: "sydney", name: "سيدني", country: "أستراليا", cc: "AU", lat: -33.8688, lng: 151.2093, tz: "Australia/Sydney" },
];
