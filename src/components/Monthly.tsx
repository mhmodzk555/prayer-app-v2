import { useMemo, useState } from "react";
import { Card, IconCalendar, IconChevron, cn } from "./ui";
import { computeTimings, methodById, type Timings } from "../lib/prayerTimes";
import { PRAYER_LABEL, AR_MONTHS_G, digits, fmtClock, hijriForDay, type Zoned } from "../lib/time";
import { tzOffsetHours } from "../lib/time";
import type { Loc, Settings } from "../lib/settings";

export default function Monthly({ loc, settings, z }: { loc: Loc; settings: Settings; z: Zoned }) {
  const ar = settings.arabicDigits;
  const [monthOffset, setMonthOffset] = useState(0);
  const [sel, setSel] = useState<number | null>(null);

  const base = useMemo(() => {
    const d = new Date(z.y, z.m - 1, 1);
    d.setMonth(d.getMonth() + monthOffset);
    return { y: d.getFullYear(), m: d.getMonth() + 1 };
  }, [z.y, z.m, monthOffset]);

  const method = methodById(settings.methodId);

  const rows = useMemo(() => {
    const days = new Date(base.y, base.m, 0).getDate();
    const tz = tzOffsetHours(loc.tz, new Date(base.y, base.m - 1, 15));
    const out: { day: number; t: Timings }[] = [];
    for (let d = 1; d <= days; d++) {
      out.push({
        day: d,
        t: computeTimings({
          lat: loc.lat,
          lng: loc.lng,
          tz,
          year: base.y,
          month: base.m,
          day: d,
          method: resolvedMethod(settings),
          asr: settings.asr,
          highLats: settings.highLats,
          adjust: settings.adjust,
        }),
      });
    }
    return out;
  }, [base.y, base.m, loc, settings]);

  const hijriLabel = hijriForDay(base.y, base.m, 1, loc.tz, settings.hijriOffset).label;
  const isCurrentMonth = monthOffset === 0;
  const cols: (keyof Timings)[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const selected = sel != null ? rows.find((r) => r.day === sel) : null;

  return (
    <div className="space-y-4 px-4 pb-4">
      <div className="anim-in flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">
            {AR_MONTHS_G[base.m - 1]} {digits(base.y, ar)}
          </h2>
          <p className="mt-1 text-[11px] text-amber-200/70">{hijriLabel}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMonthOffset((o) => Math.min(6, o + 1))}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.05] text-white/70 active:scale-95"
            aria-label="الشهر التالي"
          >
            <IconChevron className="h-4 w-4" />
          </button>
          {!isCurrentMonth && (
            <button
              onClick={() => setMonthOffset(0)}
              className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] text-emerald-200"
            >
              الشهر الحالي
            </button>
          )}
          <button
            onClick={() => setMonthOffset((o) => Math.max(-6, o - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.05] text-white/70 active:scale-95"
            aria-label="الشهر السابق"
          >
            <IconChevron className="h-4 w-4 rotate-180" />
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-center">
            <thead>
              <tr className="bg-white/[0.04] text-[11px] text-white/50">
                <th className="px-2 py-2.5 font-medium">اليوم</th>
                {cols.map((c) => (
                  <th key={c} className="px-1.5 py-2.5 font-medium">
                    {PRAYER_LABEL[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular">
              {rows.map((r) => {
                const isToday = isCurrentMonth && r.day === z.d;
                return (
                  <tr
                    key={r.day}
                    onClick={() => setSel(r.day)}
                    className={cn(
                      "border-t border-white/[0.05] text-[12px] transition",
                      isToday ? "bg-emerald-400/[0.14] text-white" : "text-white/70",
                      sel === r.day && "bg-white/[0.06]",
                    )}
                  >
                    <td className="px-2 py-2">
                      <span
                        className={cn(
                          "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[12px] font-semibold",
                          isToday ? "bg-emerald-400 text-emerald-950" : "text-white/50",
                        )}
                      >
                        {digits(r.day, ar)}
                      </span>
                    </td>
                    {cols.map((c) => (
                      <td key={c} className="px-1.5 py-2 whitespace-nowrap">
                        {fmtClock(r.t[c], ar, true)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {selected && (
        <Card className="anim-in px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[15px] font-semibold text-white">
                {digits(selected.day, ar)} {AR_MONTHS_G[base.m - 1]}
              </div>
              <div className="text-[11px] text-white/40">
                {hijriForDay(base.y, base.m, selected.day, loc.tz, settings.hijriOffset).label}
              </div>
            </div>
            <button
              onClick={() => setSel(null)}
              className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-white/60"
            >
              إخفاء
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {cols.map((c) => (
              <div key={c} className="rounded-2xl bg-white/[0.04] px-2 py-2.5 text-center">
                <div className="text-[11px] text-white/45">{PRAYER_LABEL[c]}</div>
                <div className="tabular mt-0.5 text-[15px] font-bold text-white/90">
                  {fmtClock(selected.t[c], ar, settings.use24)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="flex items-start gap-2 px-1 text-[11px] leading-6 text-white/35">
        <IconCalendar className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          محسوبة بطريقة «{method.name}» لـ{loc.name} — الأوقات بالتوقيت المحلي، اضغط على أي يوم
          لعرض تفاصيله.
        </span>
      </div>
    </div>
  );
}

export function resolvedMethod(settings: Settings) {
  const m = methodById(settings.methodId);
  if (m.id !== "Custom") return m;
  return {
    ...m,
    fajr: settings.customFajr,
    ...(settings.useCustomIshaMinutes
      ? { ishaMinutes: settings.customIshaMinutes, ishaAngle: undefined }
      : { ishaAngle: settings.customIsha, ishaMinutes: undefined }),
  };
}
