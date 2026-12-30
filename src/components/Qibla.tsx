import { useEffect, useState } from "react";
import { Card, IconCompass, IconCrosshair, IconKaaba, SectionTitle, cn } from "./ui";
import { distanceToKaaba, qiblaBearing } from "../lib/prayerTimes";
import { digits, fmtDegrees } from "../lib/time";
import type { Loc, Settings } from "../lib/settings";

const DIRS = [
  { a: 0, l: "ش" },
  { a: 45, l: "ش‌ق" },
  { a: 90, l: "ق" },
  { a: 135, l: "ج‌ق" },
  { a: 180, l: "ج" },
  { a: 225, l: "ج‌غ" },
  { a: 270, l: "غ" },
  { a: 315, l: "ش‌غ" },
];

export default function Qibla({ loc, settings }: { loc: Loc; settings: Settings }) {
  const ar = settings.arabicDigits;
  const qibla = qiblaBearing(loc.lat, loc.lng);
  const distance = distanceToKaaba(loc.lat, loc.lng);
  const [heading, setHeading] = useState<number | null>(null);
  const [manual, setManual] = useState(0);
  const [sensorState, setSensorState] = useState<"idle" | "live" | "needs-permission" | "none">("idle");
  const [attachKey, setAttachKey] = useState(0);

  useEffect(() => {
    const onOrient = (e: any) => {
      let h: number | null = null;
      if (typeof e?.webkitCompassHeading === "number") h = e.webkitCompassHeading;
      else if (typeof e?.alpha === "number" && e.alpha !== null) h = 360 - e.alpha;
      if (h != null && !Number.isNaN(h)) {
        setHeading(((h % 360) + 360) % 360);
        setSensorState("live");
      }
    };
    const anyWin = window as any;
    const events: string[] = [];
    if ("ondeviceorientationabsolute" in anyWin) events.push("deviceorientationabsolute");
    events.push("deviceorientation");
    events.forEach((ev) => window.addEventListener(ev, onOrient, true));
    const t = window.setTimeout(() => {
      setSensorState((s) => (s === "idle" ? (anyWin.DeviceOrientationEvent?.requestPermission ? "needs-permission" : "none") : s));
    }, 1600);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onOrient, true));
      window.clearTimeout(t);
    };
  }, [attachKey]);

  const enableSensor = async () => {
    const DOE = (window as any).DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      try {
        const res = await DOE.requestPermission();
        if (res !== "granted") {
          setSensorState("none");
          return;
        }
      } catch {
        setSensorState("none");
        return;
      }
    }
    setSensorState("idle");
    setAttachKey((k) => k + 1);
  };

  const activeHeading = heading ?? manual;
  const diff = ((qibla - activeHeading + 540) % 360) - 180;
  const aligned = Math.abs(diff) <= 5;
  const dialRotation = -activeHeading;

  const quadrant = (deg: number) => {
    const names = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي", "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
    return names[Math.round(deg / 45) % 8];
  };

  return (
    <div className="space-y-4 px-4 pb-4">
      <div className="anim-in">
        <h2 className="text-lg font-bold text-white">اتجاه القبلة</h2>
        <p className="mt-1 text-[12px] leading-6 text-white/50">
          القبلة من {loc.name} نحو {quadrant(qibla)} بزاوية {fmtDegrees(qibla, ar)} من الشمال
          الحقيقي.
        </p>
      </div>

      <Card glow className="anim-in overflow-hidden px-4 py-6">
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(52,211,153,.18),transparent)]" />
        <div className="relative flex items-center justify-center">
          <div className="relative h-[300px] w-[300px]">
            {/* مؤشر ثابت أعلى الشاشة */}
            <div
              className={cn(
                "absolute left-1/2 top-[-6px] z-20 -translate-x-1/2 transition",
                aligned ? "text-emerald-300" : "text-white/40",
              )}
            >
              <IconCrosshair className="h-5 w-5" />
            </div>

            {/* القرص */}
            <div
              className="absolute inset-0 rounded-full border border-white/10 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,.07),rgba(0,0,0,.25))]"
              style={{ transform: `rotate(${dialRotation}deg)`, transition: heading != null ? "transform .18s ease-out" : "none" }}
            >
              {DIRS.map((d) => (
                <div
                  key={d.a}
                  className="absolute left-1/2 top-0 h-full w-0 -translate-x-1/2"
                  style={{ transform: `rotate(${d.a}deg)` }}
                >
                  <span
                    className={cn(
                      "absolute left-1/2 top-2 -translate-x-1/2 text-[12px] font-bold",
                      d.a === 0 ? "text-emerald-300" : "text-white/50",
                    )}
                  >
                    {d.l}
                  </span>
                  <span
                    className={cn(
                      "absolute left-1/2 top-7 h-3 w-px -translate-x-1/2",
                      d.a % 90 === 0 ? "bg-white/35" : "bg-white/15",
                    )}
                  />
                </div>
              ))}

              {/* علامة القبلة */}
              <div
                className="absolute left-1/2 top-0 h-full w-0 -translate-x-1/2"
                style={{ transform: `rotate(${qibla}deg)` }}
              >
                <div
                  className={cn(
                    "absolute left-1/2 top-3 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-2xl transition",
                    aligned
                      ? "bg-emerald-400 text-emerald-950 shadow-[0_0_35px_-4px_rgba(52,211,153,.9)]"
                      : "bg-amber-300/90 text-emerald-950 shadow-[0_10px_30px_-12px_rgba(217,176,106,.9)]",
                  )}
                >
                  <IconKaaba className="h-7 w-7" />
                </div>
              </div>
            </div>

            {/* المركز */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-black/40 backdrop-blur">
                <div className="text-center">
                  <div className="tabular text-xl font-bold text-white">
                    {fmtDegrees(((activeHeading % 360) + 360) % 360, ar)}
                  </div>
                  <div className="text-[10px] text-white/45">اتجاه الجهاز</div>
                </div>
              </div>
              {aligned && (
                <div className="mt-3 rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                  أنت الآن في اتجاه القبلة ✓
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="relative mt-4 flex items-center justify-center gap-2 text-[12px]">
          <IconCompass className="h-4 w-4 text-emerald-300" />
          <span className={cn(aligned ? "text-emerald-200" : "text-white/55")}>
            {aligned
              ? "ثبّت الجهاز أفقيًا"
              : heading != null
                ? `أدر الجهاز ${diff > 0 ? "يمينًا" : "يسارًا"} بمقدار ${fmtDegrees(Math.abs(diff), ar)}`
                : "البوصلة غير متوفرة — استخدم المؤشر اليدوي بالأسفل"}
          </span>
        </div>
      </Card>

      {sensorState !== "live" && (
        <Card className="space-y-3 px-4 py-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-white/80">
            <IconCompass className="h-4 w-4 text-emerald-300" /> ضبط يدوي للاتجاه
          </div>
          <input
            type="range"
            min={0}
            max={359}
            value={Math.round(manual)}
            onChange={(e) => setManual(Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
          <div className="flex items-center justify-between text-[11px] text-white/45">
            <span>أدر المؤشر حتى تطابق قراءة بوصلة حقيقية</span>
            <span className="tabular">{digits(Math.round(manual), ar)}°</span>
          </div>
          {sensorState === "needs-permission" && (
            <button
              onClick={enableSensor}
              className="w-full rounded-2xl bg-emerald-400 py-3 text-[14px] font-semibold text-emerald-950 transition active:scale-[.98]"
            >
              السماح باستخدام حساس البوصلة
            </button>
          )}
        </Card>
      )}

      <div>
        <SectionTitle icon={<IconKaaba className="h-4 w-4" />}>معلومات الكعبة</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5">
          <Card className="px-3 py-3 text-center">
            <div className="text-[11px] text-white/45">المسافة إلى مكة</div>
            <div className="tabular mt-1 text-[16px] font-bold text-white/90">
              {digits(distance.toLocaleString("en-US"), ar)} كم
            </div>
          </Card>
          <Card className="px-3 py-3 text-center">
            <div className="text-[11px] text-white/45">زاوية القبلة</div>
            <div className="tabular mt-1 text-[16px] font-bold text-emerald-300">
              {fmtDegrees(qibla, ar)}
            </div>
          </Card>
        </div>
        <Card className="mt-2.5 px-4 py-3 text-center">
          <div className="text-[11px] text-white/45">
            إحداثياتك: {loc.lat.toFixed(3)}° / {loc.lng.toFixed(3)}°
          </div>
          <div className="mt-1 text-[11px] text-white/35">
            الكعبة المشرفة: 21.4225° / 39.8262° — {loc.tz}
          </div>
        </Card>
      </div>
    </div>
  );
}
