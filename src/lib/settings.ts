import { useCallback, useEffect, useRef, useState } from "react";

/* --------------------------- الإعدادات --------------------------- */
export type ReminderMode = "silent" | "chime" | "adanLike";

export interface Settings {
  methodId: string;
  asr: "standard" | "hanafi";
  highLats: "NightMiddle" | "AngleBased" | "None";
  use24: boolean;
  arabicDigits: boolean;
  hijriOffset: number;
  customFajr: number;
  customIsha: number;
  customIshaMinutes: number;
  useCustomIshaMinutes: boolean;
  notifications: boolean;
  preMinutes: number;
  sound: ReminderMode;
  vibrate: boolean;
  perPrayer: Record<string, boolean>;
  adjust: Record<string, number>;
}

export const DEFAULT_SETTINGS: Settings = {
  methodId: "UmmAlQura",
  asr: "standard",
  highLats: "NightMiddle",
  use24: false,
  arabicDigits: false,
  hijriOffset: 0,
  customFajr: 18,
  customIsha: 17,
  customIshaMinutes: 90,
  useCustomIshaMinutes: false,
  notifications: false,
  preMinutes: 10,
  sound: "chime",
  vibrate: true,
  perPrayer: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
  adjust: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};

export interface Loc {
  source: "city" | "gps";
  lat: number;
  lng: number;
  tz: string;
  name: string;
  country: string;
  cc: string;
  cityId?: string;
}

export const DEFAULT_LOC: Loc = {
  source: "city",
  lat: 21.4225,
  lng: 39.8262,
  tz: "Asia/Riyadh",
  name: "مكة المكرمة",
  country: "السعودية",
  cc: "SA",
  cityId: "makkah",
};

/* ------------------------ التخزين المحلي ------------------------ */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && typeof initial === "object") {
        return { ...(initial as object), ...(parsed as object) } as T;
      }
      return parsed as T;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* تجاهل */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function useToast() {
  const [toast, setToast] = useState<{ id: number; text: string; sub?: string } | null>(null);
  const timer = useRef<number | null>(null);
  const show = useCallback((text: string, sub?: string) => {
    setToast({ id: Date.now(), text, sub });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
  return { toast, show };
}
