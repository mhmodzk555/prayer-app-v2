import { useState } from "react";
import { Card, IconBeads, IconCheck, IconRefresh, IconStar, Pill, SectionTitle, cn } from "./ui";
import { digits } from "../lib/time";
import type { Settings } from "../lib/settings";
import { usePersisted } from "../lib/settings";

interface Dhikr {
  t: string;
  c?: number;
  s?: string;
}

const SECTIONS: { id: string; title: string; items: Dhikr[] }[] = [
  {
    id: "after",
    title: "أذكار بعد الصلاة",
    items: [
      { t: "أستغفر الله، أستغفر الله، أستغفر الله", c: 3, s: "ثلاثًا بعد كل صلاة" },
      { t: "اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام", s: "رواه مسلم" },
      {
        t: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، اللهم لا مانع لما أعطيت، ولا معطيَ لما منعت، ولا ينفع ذا الجدّ منك الجد",
        s: "متفق عليه",
      },
      { t: "سبحان الله", c: 33, s: "بعد كل صلاة" },
      { t: "الحمد لله", c: 33, s: "بعد كل صلاة" },
      { t: "الله أكبر", c: 34, s: "بعد كل صلاة" },
      { t: "آية الكرسي: الله لا إله إلا هو الحي القيوم…", s: "من قرأها بعد كل صلاة لم يمنعه من دخول الجنة إلا الموت" },
      { t: "قل هو الله أحد، قل أعوذ برب الفلق، قل أعوذ برب الناس", c: 3, s: "المعوذات" },
    ],
  },
  {
    id: "morning",
    title: "أذكار الصباح",
    items: [
      { t: "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له" },
      { t: "اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور" },
      {
        t: "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ وأبوء بذنبي فاغفر لي فإنه لا يغفر الذنوب إلا أنت",
        s: "سيّد الاستغفار",
      },
      { t: "بسم الله الذي لا يضرّ مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم", c: 3 },
      { t: "رضيت بالله ربًّا وبالإسلام دينًا وبمحمد صلى الله عليه وسلم نبيًّا", c: 3 },
      { t: "سبحان الله وبحمده", c: 100 },
      { t: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم", c: 7 },
    ],
  },
  {
    id: "evening",
    title: "أذكار المساء",
    items: [
      { t: "أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له" },
      { t: "اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير" },
      { t: "أعوذ بكلمات الله التامات من شر ما خلق", c: 3, s: "رواه مسلم" },
      { t: "بسم الله الذي لا يضرّ مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم", c: 3 },
      { t: "سبحان الله وبحمده", c: 100 },
      { t: "اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت", c: 3 },
    ],
  },
  {
    id: "sleep",
    title: "أذكار النوم",
    items: [
      { t: "باسمك اللهم أموت وأحيا" },
      { t: "اللهم أسلمت نفسي إليك، ووجّهت وجهي إليك، وفوّضت أمري إليك، وألجأت ظهري إليك" },
      { t: "سبحان الله (٣٣) والحمد لله (٣٣) والله أكبر (٣٤)", s: "تسبيح فاطمة رضي الله عنها" },
      { t: "آية الكرسي: الله لا إله إلا هو الحي القيوم…" },
    ],
  },
];

const TASBIH_PHRASES = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله", "لا حول ولا قوة إلا بالله"];

export default function Athkar({ settings }: { settings: Settings }) {
  const ar = settings.arabicDigits;
  const [tab, setTab] = useState("after");
  const [counts, setCounts] = usePersisted<Record<string, number>>("pray.athkar", {});
  const [phrase, setPhrase] = useState(TASBIH_PHRASES[0]);
  const [target, setTarget] = useState(33);
  const [beads, setBeads] = useState(0);

  const section = SECTIONS.find((s) => s.id === tab)!;

  const bump = (id: string, max?: number) => {
    setCounts((c) => {
      const next = (c[id] ?? 0) + 1;
      return { ...c, [id]: max ? Math.min(max, next) : next };
    });
    if (settings.vibrate && "vibrate" in navigator) navigator.vibrate(12);
  };

  const tapBead = () => {
    const n = beads + 1;
    setBeads(n >= target ? 0 : n);
    if (settings.vibrate && "vibrate" in navigator) navigator.vibrate(n >= target ? [40, 60, 120] : 10);
  };

  return (
    <div className="space-y-4 px-4 pb-4">
      <div className="anim-in">
        <h2 className="text-lg font-bold text-white">الأذكار والتسبيح</h2>
        <p className="mt-1 text-[12px] leading-6 text-white/50">
          عدّاد ذكر يُحفظ تلقائيًا في جهازك — اضغط على البطاقة لكل تكرار.
        </p>
      </div>

      {/* السبحة */}
      <Card glow className="anim-in overflow-hidden px-4 py-5">
        <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_0%,rgba(52,211,153,.16),transparent)]" />
        <div className="relative flex flex-wrap items-center justify-center gap-1.5">
          {TASBIH_PHRASES.map((p) => (
            <Pill key={p} active={p === phrase} onClick={() => setPhrase(p)}>
              {p}
            </Pill>
          ))}
        </div>
        <button onClick={tapBead} className="relative mt-5 flex w-full justify-center">
          <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-emerald-300/25 bg-[radial-gradient(circle_at_50%_30%,rgba(52,211,153,.28),rgba(0,0,0,.35))] shadow-[inset_0_2px_30px_rgba(0,0,0,.4)] active:scale-[.97] transition">
            {Array.from({ length: 18 }).map((_, i) => {
              const a = (i / 18) * Math.PI * 2;
              return (
                <span
                  key={i}
                  className="absolute h-2.5 w-2.5 rounded-full bg-emerald-200/40"
                  style={{ transform: `translate(${Math.cos(a) * 84}px, ${Math.sin(a) * 84}px)` }}
                />
              );
            })}
            <span className="text-center">
              <span className="tabular block text-5xl font-bold text-white">{digits(beads, ar)}</span>
              <span className="mt-1 block text-[13px] text-white/60">{phrase}</span>
              <span className="mt-0.5 block text-[11px] text-white/35">من {digits(target, ar)}</span>
            </span>
          </div>
        </button>
        <div className="relative mt-4 flex items-center justify-center gap-2">
          {[33, 100, 1000].map((t) => (
            <Pill key={t} active={t === target} onClick={() => { setTarget(t); setBeads(0); }}>
              {digits(t, ar)}
            </Pill>
          ))}
          <button
            onClick={() => setBeads(0)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/60 active:scale-95"
            aria-label="تصفير"
          >
            <IconRefresh className="h-4 w-4" />
          </button>
        </div>
      </Card>

      {/* التبويبات */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {SECTIONS.map((s) => (
          <Pill key={s.id} active={s.id === tab} onClick={() => setTab(s.id)}>
            {s.title}
          </Pill>
        ))}
      </div>

      <div>
        <SectionTitle icon={<IconStar className="h-4 w-4" />}>{section.title}</SectionTitle>
        <div className="space-y-2.5">
          {section.items.map((d, i) => {
            const id = `${section.id}-${i}`;
            const max = d.c ?? 1;
            const cur = Math.min(max, counts[id] ?? 0);
            const done = cur >= max;
            return (
              <Card
                key={id}
                className={cn("overflow-hidden transition", done && "border-emerald-400/25")}
              >
                <button onClick={() => !done && bump(id, max)} className="w-full text-right">
                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold transition",
                        done ? "bg-emerald-400 text-emerald-950" : "bg-white/[0.06] text-emerald-200",
                      )}
                    >
                      {done ? <IconCheck className="h-4 w-4" /> : digits(cur, ar)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-quran block text-[15px] leading-8 text-white/90">{d.t}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-white/40">
                        {d.c ? <span>التكرار {digits(d.c, ar)}×</span> : <span>مرة واحدة</span>}
                        {d.s && <span>· {d.s}</span>}
                      </span>
                    </span>
                  </div>
                  {max > 1 && (
                    <div className="h-1 w-full bg-white/[0.06]">
                      <div
                        className="h-full bg-gradient-to-l from-emerald-400 to-emerald-200 transition-all"
                        style={{ width: `${(cur / max) * 100}%` }}
                      />
                    </div>
                  )}
                </button>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 px-1 pt-1 text-[11px] text-white/35">
        <IconBeads className="h-3.5 w-3.5" />
        <span>يُحفظ التقدّم تلقائيًا في هذا الجهاز.</span>
      </div>
    </div>
  );
}
