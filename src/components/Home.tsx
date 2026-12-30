import { type ReactNode } from "react";
import {
  Card,
  IconBell,
  IconBeads,
  IconCheck,
  IconClock,
  IconCompass,
  IconKaaba,
  IconMoon,
  IconPin,
  IconRefresh,
  IconStar,
  IconSun,
  IconSunrise,
  IconSunset,
  Pill,
  SectionTitle,
  Starfield,
  cn,
} from "./ui";
import type { Loc, Settings } from "../lib/settings";
import type { PrayerKey, Timings } from "../lib/prayerTimes";
import { PRAYER_LABEL, fmtClock, fmtCountdown, type NextInfo, type Zoned } from "../lib/time";
import heroImg from "../assets/mosque.jpg";

const PRAYER_ICON: Record<PrayerKey, ReactNode> = {
  fajr: <IconSunrise className="h-5 w-5" />,
  sunrise: <IconSun className="h-5 w-5" />,
  dhuhr: <IconSun className="h-5 w-5" />,
  asr: <IconSun className="h-5 w-5" />,
  maghrib: <IconSunset className="h-5 w-5" />,
  isha: <IconMoon className="h-5 w-5" />,
};

const WISDOM = [
  { t: "﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا﴾", s: "النساء ١٠٣" },
  { t: "«أحبُّ الأعمالِ إلى اللهِ الصلاةُ على وقتِها»", s: "رواه مسلم" },
  { t: "﴿وَأَقِمِ الصَّلَاةَ لِذِكْرِي﴾", s: "طه ١٤" },
  { t: "«من حافظ عليها كانت له نورًا وبرهانًا ونجاةً يوم القيامة»", s: "رواه أحمد" },
  { t: "﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَى﴾", s: "البقرة ٢٣٨" },
];

export interface HomeProps {
  loc: Loc;
  settings: Settings;
  timings: Timings;
  tomorrow: Timings;
  next: NextInfo;
  z: Zoned;
  nowSec: number;
  gregorian: string;
  hijri: string;
  gpsLoading: boolean;
  onOpenLocation: () => void;
  onRefreshGps: () => void;
  onEnableAlerts: () => void;
  alertsReady: boolean;
  onOpenGuide: () => void;
}

export default function Home({
  loc,
  settings,
  timings,
  tomorrow,
  next,
  z,
  gregorian,
  hijri,
  gpsLoading,
  onOpenLocation,
  onRefreshGps,
  onEnableAlerts,
  alertsReady,
  onOpenGuide,
}: HomeProps) {
  const ar = settings.arabicDigits;
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const ring = 172;
  const r = 76;
  const circ = 2 * Math.PI * r;
  const dayLen = timings.maghrib - timings.sunrise;
  const night = 1440 - timings.maghrib + tomorrow.fajr;
  const midnight = timings.maghrib + night / 2;
  const lastThird = timings.maghrib + (night * 2) / 3;
  const wisdom = WISDOM[z.d % WISDOM.length];
  const isFriday = z.weekday === 5;

  return (
    <div className="space-y-4 px-4 pb-4">
      {/* الموقع والتاريخ */}
      <div className="anim-in flex items-center justify-between gap-3 pt-1">
        <button
          onClick={onOpenLocation}
          className="flex min-w-0 items-center gap-2 rounded-2xl bg-white/[0.04] px-3 py-2 text-right transition active:scale-[.98]"
        >
          <IconPin className="h-4 w-4 shrink-0 text-emerald-300" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white/90">{loc.name}</span>
            <span className="block truncate text-[11px] text-white/40">
              {loc.source === "gps" ? "موقعي الحالي (GPS)" : loc.country}
            </span>
          </span>
        </button>
        <button
          onClick={onRefreshGps}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/[0.04] text-emerald-200 transition active:scale-95"
          aria-label="تحديد موقعي"
        >
          <IconRefresh className={cn("h-5 w-5", gpsLoading && "animate-spin")} />
        </button>
      </div>

      <div className="flex items-center justify-between px-1 text-[11px] text-white/45">
        <span>{gregorian}</span>
        <span className="text-amber-200/80">{hijri}</span>
      </div>

      {deviceTz !== loc.tz && (
        <div className="anim-in flex items-center gap-2 rounded-2xl bg-amber-300/[0.08] px-3 py-2 text-[11px] leading-5 text-amber-100/70">
          <IconClock className="h-3.5 w-3.5 shrink-0" />
          <span>
            المواقيت معروضة بتوقيت {loc.name}، بينما توقيت جهازك هو {deviceTz}.
          </span>
        </div>
      )}

      {/* بطاقة الصلاة القادمة */}
      <Card glow className="anim-in overflow-hidden">
        <img src={heroImg} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-[#07120f]/70 to-[#07120f]/30" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_-10%,rgba(52,211,153,.25),transparent_60%),radial-gradient(90%_70%_at_10%_110%,rgba(217,176,106,.14),transparent_60%)]" />
        <Starfield />

        <div className="relative px-4 pt-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">
              الصلاة القادمة
            </span>
            <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-medium text-emerald-200">
              {next.isTomorrow ? "غدًا" : "اليوم"}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-center">
            <div className="relative" style={{ width: ring, height: ring }}>
              <span className="anim-ring absolute inset-0 rounded-full border border-emerald-300/40" />
              <svg width={ring} height={ring} viewBox={`0 0 ${ring} ${ring}`} className="-rotate-90">
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="55%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#d9b06a" />
                  </linearGradient>
                </defs>
                <circle cx={ring / 2} cy={ring / 2} r={r} stroke="rgba(255,255,255,.12)" strokeWidth="10" fill="none" />
                <circle
                  cx={ring / 2}
                  cy={ring / 2}
                  r={r}
                  stroke="url(#g1)"
                  strokeWidth="10"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - Math.min(1, Math.max(0, next.progress)))}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="tabular text-shadow-soft text-[26px] font-bold leading-none tracking-tight text-white">
                  {fmtCountdown(next.remaining, ar)}
                </span>
                <span className="mt-2 text-[11px] text-white/55">
                  حتى أذان {PRAYER_LABEL[next.key]}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-end justify-center gap-2 pb-1">
            <span className="text-2xl font-bold text-white">{PRAYER_LABEL[next.key]}</span>
            <span className="tabular pb-1 text-lg font-semibold text-emerald-300">
              {fmtClock(next.at, ar, settings.use24)}
            </span>
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-2 border-t border-white/10 bg-black/25 px-4 py-3 backdrop-blur-sm">
          <IconClock className="h-4 w-4 shrink-0 text-emerald-300/80" />
          <span className="text-[12px] text-white/60">
            مضى {Math.round(next.progress * 100)}٪ من الوقت منذ {PRAYER_LABEL[next.prevKey]}
          </span>
        </div>
      </Card>

      {/* تمكين التنبيهات */}
      {!alertsReady && (
        <button
          onClick={onEnableAlerts}
          className="anim-in flex w-full items-center gap-3 rounded-3xl border border-amber-300/25 bg-amber-300/10 px-4 py-3.5 text-right transition active:scale-[.98]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-300/20 text-amber-200">
            <IconBell className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-amber-100">
              فعّل تنبيهات المواعيد
            </span>
            <span className="block text-[11px] leading-5 text-amber-100/60">
              إشعار قبل {settings.preMinutes} دقيقة من كل صلاة + تنبيه وقت الأذان
            </span>
          </span>
        </button>
      )}

      {alertsReady && (
        <div className="anim-in flex items-center gap-3 rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.08] px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
            <IconCheck className="h-4 w-4" />
          </span>
          <span className="text-[13px] leading-6 text-emerald-100/85">
            التنبيهات مُفعّلة — ستنبّهك قبل {settings.preMinutes} دقيقة من كل صلاة. ثبّت التطبيق
            على شاشتك الرئيسية واتركه مفتوحًا لتصل التنبيهات.
          </span>
        </div>
      )}

      {/* المواقيت */}
      <div>
        <SectionTitle icon={<IconClock className="h-4 w-4" />}>مواقيت اليوم</SectionTitle>
        <Card className="overflow-hidden p-1.5">
          {(["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as PrayerKey[]).map((k, i) => {
            const isNext = !next.isTomorrow && next.key === k;
            const dim = k !== "sunrise" && timings[k] * 60 < (next.isTomorrow ? 1e9 : next.at * 60);
            return (
              <div key={k}>
                {i > 0 && <div className="mx-3 h-px bg-white/[0.06]" />}
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 transition",
                    isNext && "bg-gradient-to-l from-emerald-400/20 to-emerald-400/[0.06]",
                    dim && "opacity-45",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      isNext
                        ? "bg-emerald-400 text-emerald-950 shadow-[0_8px_20px_-10px_rgba(52,211,153,1)]"
                        : "bg-white/[0.05] text-emerald-200/80",
                    )}
                  >
                    {PRAYER_ICON[k]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[16px] font-semibold text-white/90">
                        {PRAYER_LABEL[k]}
                      </span>
                      {isNext && (
                        <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                          القادمة
                        </span>
                      )}
                      {k === "sunrise" && (
                        <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/40">
                          ليست صلاة
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] text-white/40">
                      {settings.perPrayer[k] ? (
                        <>
                          <IconBell className="h-3 w-3" /> تنبيه مُفعّل
                        </>
                      ) : (
                        "بدون تنبيه"
                      )}
                      {settings.adjust[k] ? ` · ${settings.adjust[k] > 0 ? "+" : ""}${settings.adjust[k]} د` : ""}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "tabular shrink-0 text-[17px] font-bold",
                      isNext ? "text-emerald-300" : "text-white/85",
                    )}
                  >
                    {fmtClock(timings[k], ar, settings.use24)}
                  </span>
                </div>
              </div>
            );
          })}
        </Card>
      </div>

      {isFriday && (
        <div className="anim-in flex items-center gap-3 rounded-3xl border border-amber-300/20 bg-amber-300/[0.07] px-4 py-3">
          <IconStar className="h-5 w-5 shrink-0 text-amber-300" />
          <span className="text-[13px] leading-6 text-amber-100/85">
            اليوم الجمعة — تبكّر إلى الصلاة، فالملائكة تكتب للمُبكّرين.
          </span>
        </div>
      )}

      {/* إحصاءات اليوم */}
      <div>
        <SectionTitle icon={<IconSun className="h-4 w-4" />}>معلومات اليوم</SectionTitle>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { l: "طول النهار", v: clockDelta(dayLen, ar) },
            { l: "منتصف الليل", v: fmtClock(midnight, ar, settings.use24) },
            { l: "آخر ثلث الليل", v: fmtClock(lastThird, ar, settings.use24) },
          ].map((s) => (
            <Card key={s.l} className="px-2 py-3 text-center">
              <div className="text-[11px] text-white/45">{s.l}</div>
              <div className="tabular mt-1 text-[15px] font-bold text-white/90">{s.v}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* حكمة اليوم */}
      <Card className="relative overflow-hidden px-4 py-4">
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_120%,rgba(217,176,106,.14),transparent)]" />
        <p className="relative text-center font-quran text-[16px] leading-8 text-amber-100/90">
          {wisdom.t}
        </p>
        <p className="relative mt-1 text-center text-[11px] text-white/40">{wisdom.s}</p>
      </Card>

      {/* تحويل إلى APK */}
      <button
        onClick={onOpenGuide}
        className="anim-in flex w-full items-center gap-3 rounded-3xl border border-emerald-400/25 bg-gradient-to-l from-emerald-400/[0.14] to-emerald-400/[0.04] px-4 py-3.5 text-right transition active:scale-[.98]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
          <IconKaaba className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-white">
            حوّل التطبيق إلى APK على جوالك
          </span>
          <span className="block text-[11px] leading-5 text-emerald-100/60">
            دليل بالخطوات: تثبيت مباشر، أو PWABuilder لتوليد ملف APK موقّع — بدون حاسوب.
          </span>
        </span>
      </button>

      {/* اختصارات */}
      <div className="flex flex-wrap gap-2 pt-1">
        <Pill onClick={() => window.dispatchEvent(new CustomEvent("app:tab", { detail: "qibla" }))}>
          <span className="flex items-center gap-1.5">
            <IconCompass className="h-3.5 w-3.5" /> اتجاه القبلة
          </span>
        </Pill>
        <Pill onClick={() => window.dispatchEvent(new CustomEvent("app:tab", { detail: "athkar" }))}>
          <span className="flex items-center gap-1.5">
            <IconBeads className="h-3.5 w-3.5" /> أذكار بعد الصلاة
          </span>
        </Pill>
      </div>
    </div>
  );
}

function clockDelta(mins: number, ar: boolean) {
  const h = Math.floor(mins / 60);
  const m = Math.abs(Math.round(mins % 60));
  const num = (n: number) => (ar ? String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : String(n));
  return `${num(h)}س ${num(m)}د`;
}
