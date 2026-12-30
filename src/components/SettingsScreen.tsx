import { useMemo, useState } from "react";
import {
  Card,
  IconBell,
  IconCheck,
  IconClock,
  IconCompass,
  IconGear,
  IconKaaba,
  IconMinus,
  IconMoon,
  IconPin,
  IconPlus,
  IconSun,
  IconVibrate,
  IconVolume,
  Pill,
  Row,
  SectionTitle,
  Sheet,
  Toggle,
} from "./ui";
import { CITIES, METHODS, type PrayerKey } from "../lib/prayerTimes";
import { PRAYER_LABEL, digits } from "../lib/time";
import type { Loc, Settings } from "../lib/settings";

const PRAYERS: PrayerKey[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

export interface SettingsProps {
  settings: Settings;
  setSettings: (fn: (s: Settings) => Settings) => void;
  loc: Loc;
  setLoc: (fn: (l: Loc) => Loc) => void;
  gpsLoading: boolean;
  onRequestGps: () => void;
  alertsReady: boolean;
  onEnableAlerts: () => void;
  testSound: () => void;
  onOpenGuide: () => void;
}

export default function SettingsScreen({
  settings,
  setSettings,
  loc,
  setLoc,
  gpsLoading,
  onRequestGps,
  alertsReady,
  onEnableAlerts,
  testSound,
  onOpenGuide,
}: SettingsProps) {
  const [citySheet, setCitySheet] = useState(false);
  const [methodSheet, setMethodSheet] = useState(false);
  const [query, setQuery] = useState("");
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setSettings((s) => ({ ...s, [k]: v }));

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return CITIES;
    return CITIES.filter((c) => c.name.includes(q) || c.country.includes(q) || c.id.includes(q.toLowerCase()));
  }, [query]);

  const method = METHODS.find((m) => m.id === settings.methodId)!;

  return (
    <div className="space-y-4 px-4 pb-4">
      <div className="anim-in">
        <h2 className="text-lg font-bold text-white">الإعدادات</h2>
        <p className="mt-1 text-[12px] leading-6 text-white/50">
          اضبط مدينتك وطريقة الحساب والتنبيهات — كل شيء يُحفظ في جهازك.
        </p>
      </div>

      {/* الموقع */}
      <div>
        <SectionTitle icon={<IconPin className="h-4 w-4" />}>الموقع</SectionTitle>
        <Card className="space-y-1 p-1.5">
          <Row
            label={loc.name}
            sub={loc.source === "gps" ? `${loc.lat.toFixed(3)}° / ${loc.lng.toFixed(3)}° · ${loc.tz}` : `المدينة · ${loc.country}`}
            value={loc.source === "gps" ? "GPS" : "يدوي"}
            icon={<IconPin className="h-5 w-5" />}
            onClick={() => setCitySheet(true)}
          />
          <Row
            label="تحديد موقعي تلقائيًا"
            sub={gpsLoading ? "جارٍ تحديد الموقع…" : "استخدم GPS لتحديد مدينتك وطرق الحساب المناسبة"}
            icon={<IconCompass className="h-5 w-5" />}
            onClick={onRequestGps}
          />
        </Card>
      </div>

      {/* طريقة الحساب */}
      <div>
        <SectionTitle icon={<IconGear className="h-4 w-4" />}>طريقة الحساب</SectionTitle>
        <Card className="space-y-1 p-1.5">
          <Row
            label={method.name}
            sub={method.note}
            onClick={() => setMethodSheet(true)}
            icon={<IconSun className="h-5 w-5" />}
          />
          <div className="px-2 pt-1 pb-1">
            <div className="mb-2 text-[12px] text-white/50">حساب العصر</div>
            <div className="flex gap-2">
              <Pill active={settings.asr === "standard"} onClick={() => set("asr", "standard")}>
                الجمهور (الشافعي وغيرهم)
              </Pill>
              <Pill active={settings.asr === "hanafi"} onClick={() => set("asr", "hanafi")}>
                الحنفي
              </Pill>
            </div>
          </div>
          {settings.methodId === "Custom" && (
            <div className="space-y-2 border-t border-white/[0.06] px-3 py-3">
              <Stepper
                label="زاوية الفجر"
                value={settings.customFajr}
                step={0.5}
                onChange={(v) => set("customFajr", v)}
                format={(v) => `${v}°`}
              />
              <Stepper
                label="زاوية العشاء"
                value={settings.customIsha}
                step={0.5}
                onChange={(v) => set("customIsha", v)}
                format={(v) => `${v}°`}
              />
              <Toggle
                label="عشاء بمقدار دقائق بعد المغرب"
                hint="مثل طريقة أم القرى (٩٠ دقيقة)"
                checked={settings.useCustomIshaMinutes}
                onChange={(v) => set("useCustomIshaMinutes", v)}
              />
              {settings.useCustomIshaMinutes && (
                <Stepper
                  label="دقائق بعد المغرب"
                  value={settings.customIshaMinutes}
                  step={10}
                  min={30}
                  max={150}
                  onChange={(v) => set("customIshaMinutes", v)}
                  format={(v) => `${v} د`}
                />
              )}
            </div>
          )}
        </Card>
      </div>

      {/* تعديل يدوي */}
      <div>
        <SectionTitle icon={<IconClock className="h-4 w-4" />}>تعديل المواقيت يدويًا (دقيقة)</SectionTitle>
        <Card className="space-y-2 px-3 py-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {PRAYERS.map((p) => (
              <Stepper
                key={p}
                label={PRAYER_LABEL[p]}
                value={settings.adjust[p] ?? 0}
                step={1}
                min={-30}
                max={30}
                onChange={(v) => setSettings((s) => ({ ...s, adjust: { ...s.adjust, [p]: v } }))}
                format={(v) => `${v > 0 ? "+" : ""}${v}`}
              />
            ))}
          </div>
          <p className="text-[11px] leading-5 text-white/35">
            استخدم هذا إذا اختلفت المواقيت عن مسجد حيّك بمقدار ثابت.
          </p>
        </Card>
      </div>

      {/* التنبيهات */}
      <div>
        <SectionTitle icon={<IconBell className="h-4 w-4" />}>التنبيهات والأذان</SectionTitle>
        <Card className="space-y-1 p-1.5">
          <Toggle
            label="تنبيهات مواعيد الصلاة"
            hint="إشعار قبل الصلاة وعند دخول وقتها"
            icon={<IconBell className="h-5 w-5" />}
            checked={settings.notifications && alertsReady}
            onChange={(v) => {
              if (v) onEnableAlerts();
              else set("notifications", false);
            }}
          />
          {!alertsReady && (
            <div className="px-3 pb-2 text-[11px] leading-5 text-amber-200/70">
              يجب السماح بالإشعارات من المتصفح أولًا حتى تعمل التنبيهات.
            </div>
          )}
          <div className="px-3 pt-1">
            <div className="mb-2 text-[12px] text-white/50">التنبيه قبل الأذان</div>
            <div className="flex flex-wrap gap-2">
              {[0, 5, 10, 15, 30].map((m) => (
                <Pill key={m} active={settings.preMinutes === m} onClick={() => set("preMinutes", m)}>
                  {m === 0 ? "بدون تنبيه مسبق" : `${digits(m, settings.arabicDigits)} دقيقة`}
                </Pill>
              ))}
            </div>
          </div>
          <div className="px-3 pt-3">
            <div className="mb-2 text-[12px] text-white/50">نوع التنبيه</div>
            <div className="flex flex-wrap gap-2">
              {[
                { v: "silent", l: "صامت (إشعار فقط)" },
                { v: "chime", l: "نغمة قصيرة" },
                { v: "adanLike", l: "نغمة أذان" },
              ].map((o) => (
                <Pill
                  key={o.v}
                  active={settings.sound === o.v}
                  onClick={() => {
                    set("sound", o.v as Settings["sound"]);
                    if (o.v !== "silent") testSound();
                  }}
                >
                  {o.l}
                </Pill>
              ))}
            </div>
          </div>
          <div className="px-3 pt-3">
            <Toggle
              label="الاهتزاز عند الأذان"
              hint="يعمل على الهواتف التي تدعم الاهتزاز"
              icon={<IconVibrate className="h-5 w-5" />}
              checked={settings.vibrate}
              onChange={(v) => set("vibrate", v)}
            />
          </div>
          <div className="border-t border-white/[0.06] px-2 pt-2">
            <div className="px-1 pb-1 pt-1 text-[12px] text-white/50">تنبيه لكل صلاة</div>
            {PRAYERS.map((p) => (
              <Toggle
                key={p}
                label={PRAYER_LABEL[p]}
                icon={p === "isha" ? <IconMoon className="h-5 w-5" /> : p === "sunrise" ? <IconSun className="h-5 w-5" /> : <IconSun className="h-5 w-5" />}
                checked={settings.perPrayer[p] ?? false}
                onChange={(v) => setSettings((s) => ({ ...s, perPrayer: { ...s.perPrayer, [p]: v } }))}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* العرض */}
      <div>
        <SectionTitle icon={<IconSun className="h-4 w-4" />}>العرض والتاريخ</SectionTitle>
        <Card className="space-y-1 p-1.5">
          <Toggle
            label="نظام ٢٤ ساعة"
            hint="إظهار الأوقات مثل ١٥:٤٥ بدلًا من ٣:٤٥ م"
            icon={<IconClock className="h-5 w-5" />}
            checked={settings.use24}
            onChange={(v) => set("use24", v)}
          />
          <Toggle
            label="الأرقام العربية الهندية"
            hint="٠١٢٣٤٥٦٧٨٩ بدلًا من 0123456789"
            checked={settings.arabicDigits}
            onChange={(v) => set("arabicDigits", v)}
          />
          <div className="px-3 py-2">
            <Stepper
              label="تعديل التاريخ الهجري"
              value={settings.hijriOffset}
              step={1}
              min={-2}
              max={2}
              onChange={(v) => set("hijriOffset", v)}
              format={(v) => (v === 0 ? "بدون تعديل" : `${v > 0 ? "+" : ""}${v} يوم`)}
            />
          </div>
        </Card>
      </div>

      <Card className="p-1.5">
        <Row
          label="تحويل التطبيق إلى APK"
          sub="دليل بالخطوات من هاتفك: تثبيت مباشر أو توليد APK موقّع"
          icon={<IconKaaba className="h-5 w-5" />}
          onClick={onOpenGuide}
        />
      </Card>

      <Card className="px-4 py-4">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-200">
          <IconVolume className="h-4 w-4" /> تثبيت سريع على جوالك
        </div>
        <p className="mt-2 text-[11px] leading-6 text-white/45">
          من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية / تثبيت التطبيق» لتظهر أيقونة التطبيق
          مع التنبيهات. يعمل التطبيق بدون إنترنت لأن المواقيت تُحسب داخل جهازك.
        </p>
      </Card>

      {/* لوحة اختيار المدينة */}
      <Sheet open={citySheet} onClose={() => setCitySheet(false)} title="اختر مدينتك">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن مدينة…"
          className="mb-3 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[14px] text-white placeholder:text-white/30 focus:border-emerald-400/40 focus:outline-none"
        />
        <div className="space-y-1">
          {filtered.map((c) => {
            const active = loc.cityId === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setLoc(() => ({
                    source: "city",
                    lat: c.lat,
                    lng: c.lng,
                    tz: c.tz,
                    name: c.name,
                    country: c.country,
                    cc: c.cc,
                    cityId: c.id,
                  }));
                  setCitySheet(false);
                }}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-3 text-right transition active:scale-[.99]"
              >
                <IconPin className="h-4 w-4 shrink-0 text-emerald-300" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] text-white/90">{c.name}</span>
                  <span className="block truncate text-[11px] text-white/40">{c.country}</span>
                </span>
                {active && <IconCheck className="h-4 w-4 text-emerald-400" />}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-[13px] text-white/40">لا توجد نتائج — استخدم GPS.</p>
          )}
        </div>
      </Sheet>

      {/* لوحة اختيار الطريقة */}
      <Sheet open={methodSheet} onClose={() => setMethodSheet(false)} title="طريقة حساب المواقيت">
        <div className="space-y-1">
          {METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                set("methodId", m.id);
                setMethodSheet(false);
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-3 text-right transition active:scale-[.99]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] text-white/90">{m.name}</span>
                <span className="mt-0.5 block text-[11px] text-white/40">
                  {m.note} · الفجر {m.fajr}°{m.ishaMinutes != null ? ` · العشاء ${m.ishaMinutes} د بعد المغرب` : m.ishaAngle != null ? ` · العشاء ${m.ishaAngle}°` : ""}
                </span>
              </span>
              {settings.methodId === m.id && <IconCheck className="h-4 w-4 text-emerald-400" />}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function Stepper({
  label,
  value,
  onChange,
  step,
  min = -99,
  max = 99,
  format,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min?: number;
  max?: number;
  format: (v: number) => string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] px-3 py-2">
      <span className="text-[13px] text-white/70">{label}</span>
      <span className="flex items-center gap-1.5">
        <button
          onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] text-white/70 active:scale-95"
        >
          <IconMinus className="h-3.5 w-3.5" />
        </button>
        <span className="tabular w-16 text-center text-[13px] font-semibold text-white/90">
          {format(value)}
        </span>
        <button
          onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] text-white/70 active:scale-95"
        >
          <IconPlus className="h-3.5 w-3.5" />
        </button>
      </span>
    </div>
  );
}
