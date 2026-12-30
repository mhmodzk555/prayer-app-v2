import { useCallback, useEffect, useMemo, useState } from "react";
import Home from "./components/Home";
import Qibla from "./components/Qibla";
import Athkar from "./components/Athkar";
import Monthly, { resolvedMethod } from "./components/Monthly";
import SettingsScreen from "./components/SettingsScreen";
import ApkGuide from "./components/ApkGuide";
import { IconBeads, IconBell, IconCalendar, IconCompass, IconGear, cn } from "./components/ui";
import { computeTimings, DEFAULT_METHOD_BY_COUNTRY, type PrayerKey } from "./lib/prayerTimes";
import {
  AR_MONTHS_G,
  AR_WEEKDAYS,
  PRAYER_LABEL,
  digits,
  fmtClock,
  hijriDate,
  nextPrayer,
  tzOffsetHours,
  zoned,
} from "./lib/time";
import {
  DEFAULT_LOC,
  DEFAULT_SETTINGS,
  usePersisted,
  useToast,
  type Loc,
  type Settings,
} from "./lib/settings";
import {
  alreadyFired,
  fireNotification,
  markFired,
  notifSupported,
  playAlert,
  requestPermission,
  unlockAudio,
  vibrateNow,
} from "./lib/notify";

type Tab = "home" | "qibla" | "athkar" | "month" | "settings";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "المواقيت", icon: <IconBell className="h-5 w-5" /> },
  { id: "qibla", label: "القبلة", icon: <IconCompass className="h-5 w-5" /> },
  { id: "athkar", label: "الأذكار", icon: <IconBeads className="h-5 w-5" /> },
  { id: "month", label: "الشهر", icon: <IconCalendar className="h-5 w-5" /> },
  { id: "settings", label: "الإعدادات", icon: <IconGear className="h-5 w-5" /> },
];

export default function App() {
  const [settings, setSettings] = usePersisted<Settings>("pray.settings", DEFAULT_SETTINGS);
  const [loc, setLoc] = usePersisted<Loc>("pray.loc", DEFAULT_LOC);
  const [tab, setTab] = useState<Tab>("home");
  const [guide, setGuide] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [perm, setPerm] = useState<string>(() =>
    notifSupported() ? Notification.permission : "unsupported",
  );
  const [tick, setTick] = useState(0);
  const { toast, show } = useToast();

  const now = useMemo(() => new Date(), [tick]);
  const z = zoned(now, loc.tz);
  const ar = settings.arabicDigits;

  /* ------------------------------ المواقيت ------------------------------ */
  const dayDate = useMemo(() => new Date(z.y, z.m - 1, z.d, 12), [z.y, z.m, z.d]);
  const nextDate = useMemo(
    () => new Date(z.y, z.m - 1, z.d + 1, 12),
    [z.y, z.m, z.d],
  );

  const method = useMemo(
    () => resolvedMethod(settings),
    [settings.methodId, settings.customFajr, settings.customIsha, settings.customIshaMinutes, settings.useCustomIshaMinutes],
  );

  const timings = useMemo(
    () =>
      computeTimings({
        lat: loc.lat,
        lng: loc.lng,
        tz: tzOffsetHours(loc.tz, dayDate),
        year: dayDate.getFullYear(),
        month: dayDate.getMonth() + 1,
        day: dayDate.getDate(),
        method,
        asr: settings.asr,
        highLats: settings.highLats,
        adjust: settings.adjust,
      }),
    [loc.lat, loc.lng, loc.tz, dayDate, method, settings.asr, settings.highLats, settings.adjust],
  );

  const tomorrow = useMemo(
    () =>
      computeTimings({
        lat: loc.lat,
        lng: loc.lng,
        tz: tzOffsetHours(loc.tz, nextDate),
        year: nextDate.getFullYear(),
        month: nextDate.getMonth() + 1,
        day: nextDate.getDate(),
        method,
        asr: settings.asr,
        highLats: settings.highLats,
        adjust: settings.adjust,
      }),
    [loc.lat, loc.lng, loc.tz, nextDate, method, settings.asr, settings.highLats, settings.adjust],
  );

  const nowSec = z.minutes * 60 + z.seconds;
  const next = nextPrayer(nowSec, timings, tomorrow);

  const gregorian = `${AR_WEEKDAYS[z.weekday]}، ${digits(z.d, ar)} ${AR_MONTHS_G[z.m - 1]} ${digits(z.y, ar)}`;
  const hijri = hijriDate(now, loc.tz, settings.hijriOffset).label;
  const alertsReady = settings.notifications && perm === "granted";

  /* ------------------------------ المؤقّتات ------------------------------ */
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const h = (e: Event) => setTab((e as CustomEvent).detail as Tab);
    window.addEventListener("app:tab", h);
    return () => window.removeEventListener("app:tab", h);
  }, []);

  /* ------------------------ محرّك تنبيهات المواعيد ------------------------ */
  useEffect(() => {
    if (!settings.notifications) return;
    if (notifSupported() && Notification.permission !== "granted") return;
    const zz = zoned(new Date(), loc.tz);
    const cur = zz.minutes * 60 + zz.seconds;
    const dateKey = `${zz.y}-${String(zz.m).padStart(2, "0")}-${String(zz.d).padStart(2, "0")}`;

    const fire = (key: PrayerKey, at: number, type: "main" | "pre") => {
      const tag = `${dateKey}|${type}|${key}`;
      if (alreadyFired(tag)) return;
      if (cur < at * 60 || cur > at * 60 + 200) return;
      markFired(tag, dateKey);
      const isPre = type === "pre";
      const atClock = fmtClock(at, ar, settings.use24);
      const title = isPre
        ? `بعد ${digits(settings.preMinutes, ar)} دقيقة: ${PRAYER_LABEL[key]}`
        : `حان الآن وقت ${key === "sunrise" ? "الشروق" : `صلاة ${PRAYER_LABEL[key]}`}`;
      const body = `${loc.name} · ${atClock} — ${isPre ? "استعد للصلاة" : "حيّ على الصلاة"}`;
      fireNotification(title, body, tag);
      show(title, `${loc.name} · ${atClock}`);
      if (settings.sound !== "silent") playAlert(settings.sound);
      if (settings.vibrate) vibrateNow();
    };

    (["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as PrayerKey[]).forEach((k) => {
      if (!settings.perPrayer[k]) return;
      fire(k, timings[k], "main");
      if (settings.preMinutes > 0 && k !== "sunrise") {
        fire(k, timings[k] - settings.preMinutes, "pre");
      }
    });
  }, [tick, settings, timings, loc.name, loc.tz, show]);

  /* ------------------------------ تحديد الموقع ------------------------------ */
  const requestGps = useCallback(
    (silent = false) => {
      if (!navigator.geolocation) {
        if (!silent) show("خدمة الموقع غير متاحة في هذا المتصفح", "اختر مدينتك من الإعدادات");
        return;
      }
      setGpsLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          let name = "موقعي الحالي";
          let country = "";
          let cc = "";
          try {
            const ctrl = new AbortController();
            const t = setTimeout(() => ctrl.abort(), 6000);
            const r = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`,
              { signal: ctrl.signal },
            );
            clearTimeout(t);
            if (r.ok) {
              const j = await r.json();
              name = j.city || j.locality || j.principalSubdivision || name;
              country = j.countryName || "";
              cc = j.countryCode || "";
            }
          } catch {
            /* نستمر بالإحداثيات فقط */
          }
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || loc.tz;
          setLoc(() => ({ source: "gps", lat, lng, tz, name, country, cc }));
          if (cc && DEFAULT_METHOD_BY_COUNTRY[cc]) {
            setSettings((s) => ({ ...s, methodId: DEFAULT_METHOD_BY_COUNTRY[cc] }));
          }
          setGpsLoading(false);
          show(`تم تحديد موقعك: ${name}`, country ? `${country} · ${tz}` : tz);
        },
        () => {
          setGpsLoading(false);
          if (!silent) show("تعذّر تحديد الموقع", "تأكد من صلاحية الموقع أو اختر مدينتك يدويًا");
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 600000 },
      );
    },
    [loc.tz, setLoc, setSettings, show],
  );

  // محاولة تلقائية واحدة عند أول تشغيل
  useEffect(() => {
    if (localStorage.getItem("pray.gps.tried")) return;
    localStorage.setItem("pray.gps.tried", "1");
    const t = setTimeout(() => requestGps(true), 900);
    return () => clearTimeout(t);
  }, [requestGps]);

  const enableAlerts = useCallback(async () => {
    unlockAudio();
    const res = await requestPermission();
    setPerm(res);
    if (res === "granted") {
      setSettings((s) => ({ ...s, notifications: true }));
      show("تم تفعيل تنبيهات الصلاة", `تنبيه قبل ${settings.preMinutes} دقيقة من كل صلاة`);
      playAlert(settings.sound === "silent" ? "chime" : settings.sound);
    } else if (res === "unsupported") {
      show("الإشعارات غير مدعومة", "استخدم تنبيه الوقت المتبقي داخل التطبيق");
    } else {
      show("لم يُسمح بالإشعارات", "اسمح بالإشعارات من إعدادات المتصفح ثم أعد المحاولة");
    }
  }, [setSettings, show, settings.preMinutes, settings.sound]);

  /* ------------------------------ الشاشة الحالية ------------------------------ */
  const screen =
    tab === "home" ? (
      <Home
        loc={loc}
        settings={settings}
        timings={timings}
        tomorrow={tomorrow}
        next={next}
        z={z}
        nowSec={nowSec}
        gregorian={gregorian}
        hijri={hijri}
        gpsLoading={gpsLoading}
        onOpenLocation={() => setTab("settings")}
        onRefreshGps={() => requestGps(false)}
        onEnableAlerts={enableAlerts}
        alertsReady={alertsReady}
        onOpenGuide={() => setGuide(true)}
      />
    ) : tab === "qibla" ? (
      <Qibla loc={loc} settings={settings} />
    ) : tab === "athkar" ? (
      <Athkar settings={settings} />
    ) : tab === "month" ? (
      <Monthly loc={loc} settings={settings} z={z} />
    ) : (
      <SettingsScreen
        settings={settings}
        setSettings={setSettings}
        loc={loc}
        setLoc={setLoc}
        gpsLoading={gpsLoading}
        onRequestGps={() => requestGps(false)}
        alertsReady={perm === "granted"}
        onEnableAlerts={enableAlerts}
        onOpenGuide={() => setGuide(true)}
        testSound={() => {
          unlockAudio();
          playAlert(settings.sound);
        }}
      />
    );

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#04100c] md:p-6">
      <div
        className={cn(
          "relative flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-night-950",
          "md:h-[860px] md:rounded-[2.5rem] md:border md:border-white/10 md:shadow-[0_40px_120px_-30px_rgba(16,185,129,.35)]",
        )}
      >
        {/* خلفية */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(130%_75%_at_50%_-10%,#123a2f_0%,#07120f_55%,#040b09_100%)]" />
          <div className="absolute -left-24 top-40 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -right-20 bottom-40 h-64 w-64 rounded-full bg-amber-300/[0.07] blur-3xl" />
        </div>

        {/* شريط الحالة */}
        <div className="relative flex items-center justify-between px-6 pt-3 text-[11px] font-medium text-white/55">
          <span className="tabular">{fmtClock(z.minutes, ar, true)}</span>
          <div className="flex items-center gap-1.5">
            {alertsReady && <IconBell className="h-3 w-3 text-emerald-300/70" />}
            <svg viewBox="0 0 18 12" className="h-2.5 w-4 fill-white/45">
              <rect x="0" y="8" width="3" height="4" rx="1" />
              <rect x="4.5" y="6" width="3" height="6" rx="1" />
              <rect x="9" y="3.5" width="3" height="8.5" rx="1" />
              <rect x="13.5" y="1" width="3" height="11" rx="1" />
            </svg>
            <svg viewBox="0 0 26 12" className="h-3 w-6">
              <rect x="0.5" y="0.5" width="21" height="11" rx="3" fill="none" stroke="rgba(255,255,255,.35)" />
              <rect x="2.5" y="2.5" width="13" height="7" rx="1.5" fill="rgba(255,255,255,.6)" />
              <rect x="23" y="4" width="2.5" height="4" rx="1" fill="rgba(255,255,255,.35)" />
            </svg>
          </div>
        </div>

        {/* المحتوى */}
        <main className="no-scrollbar relative flex-1 overflow-y-auto pb-2">
          {guide ? <ApkGuide settings={settings} onClose={() => setGuide(false)} /> : screen}
        </main>

        {/* شريط التنقل */}
        <nav className="safe-bottom relative border-t border-white/10 bg-black/45 px-2 pt-2 pb-2 backdrop-blur-xl">
          <div className="flex items-stretch justify-between gap-1">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 transition active:scale-95"
                >
                  <span
                    className={cn(
                      "flex h-9 w-full items-center justify-center rounded-2xl transition",
                      active
                        ? "bg-gradient-to-b from-emerald-400/25 to-emerald-400/10 text-emerald-300 shadow-[0_6px_20px_-12px_rgba(52,211,153,.9)]"
                        : "text-white/40",
                    )}
                  >
                    {t.icon}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-medium transition",
                      active ? "text-emerald-200" : "text-white/40",
                    )}
                  >
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* التنبيه داخل التطبيق */}
        {toast && (
          <div className="anim-toast pointer-events-none absolute inset-x-4 top-2 z-50">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/25 bg-[#06251d]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                <IconBell className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-white">{toast.text}</span>
                {toast.sub && (
                  <span className="block truncate text-[11px] text-white/50">{toast.sub}</span>
                )}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
