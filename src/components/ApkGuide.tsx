import { useState } from "react";
import { Card, IconCheck, IconChevron, IconKaaba, Pill, SectionTitle } from "./ui";
import type { Settings } from "../lib/settings";

interface Step {
  t: string;
  d?: string;
  copy?: string;
}

interface Method {
  id: string;
  title: string;
  badge: string;
  time: string;
  intro: string;
  steps: Step[];
  notes?: string[];
  link?: { label: string; url: string };
}

const METHODS: Method[] = [
  {
    id: "pwa",
    title: "التثبيت المباشر (الأسرع)",
    badge: "١ دقيقة · بدون APK",
    time: "الأسهل",
    intro:
      "لا تحتاج ملف APK أصلًا: أندرويد يثبّت تطبيقات الويب كتطبيق حقيقي بأيقونة وشاشة كاملة، ويعمل بلا إنترنت.",
    steps: [
      { t: "افتح رابط التطبيق في متصفح Chrome على هاتفك" },
      {
        t: "اضغط قائمة المتصفح (⋮ الثلاث نقاط أعلى اليمين)",
        d: "أو في بعض الأجهزة: زر «تثبيت التطبيق» يظهر مباشرة في شريط العنوان.",
      },

      {
        t: "اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»",
        d: "في Chrome الحديث: Install app / Add to Home screen.",
      },
      { t: "اضغط «تثبيت» في النافذة المنبثقة" },
      {
        t: "ستظهر أيقونة التطبيق في شاشتك الرئيسية",
        d: "افتحها من الأيقونة: تعمل بملء الشاشة بدون شريط المتصفح، وتعمل بدون إنترنت.",
      },
    ],
    notes: [
      "هذه الطريقة تعطيك ٩٥٪ من تجربة APK: أيقونة، شاشة كاملة، عمل بلا إنترنت.",
      "الفرق الوحيد: تنبيهات الخلفية تعمل فقط عندما يكون التطبيق مفتوحًا (مفسّر بالأسفل).",
    ],
  },
  {
    id: "pwabuilder",
    title: "PWABuilder — توليد APK موقّع",
    badge: "مجاني · من هاتفك",
    time: "٥ دقائق",
    intro:
      "أداة رسمية من Microsoft تحوّل رابط التطبيق إلى حزمة أندرويد (APK/AAB) موقّعة وجاهزة للتثبيت أو النشر على متجر Play.",
    steps: [
      { t: "انشر التطبيق على رابط HTTPS أولًا (انظر الخطوة أسفل الصفحة)" },
      { t: "افتح pwabuilder.com في متصفح هاتفك", d: "يعمل من الهاتف مباشرة، لا يحتاج حاسوبًا." },
      { t: "الصق رابط تطبيقك في خانة الموقع ثم اضغط Start" },
      { t: "راجع تقرير الجودة: يجب أن تكون العلامة خضراء (installable)" },
      { t: "اضغط Package for stores ثم اختر Android" },
      { t: "املأ معرّف الحزمة مثل com.mysalah.times واسم التطبيق" },
      {
        t: "اضغط Download ونزّل الحزمة (ملف مضغوط)",
        d: "بداخلها ملف app-release-signed.apk جاهز للتثبيت + ملف .aab لمتجر Play.",
      },
      { t: "فكّ الضغط ببرنامج مثل ZArchiver ثم انقل APK إلى مجلد Download" },
      { t: "اضغط على ملف APK ثم اسمح بالتثبيت (خطوات التنزيل بالأسفل)" },
    ],
    notes: [
      "الأداة تولّد «تطبيق ويب موثوق (TWA)» — أي أن APK يفتح تطبيقك بالكامل ويظهر كتطبيق أصلي.",
      "التوقيع متوفر داخل الحزمة، فلا تحتاج مفاتيح توقيع يدوية.",
    ],
  },
  {
    id: "webtoapp",
    title: "مواقع تحويل الويب إلى APK",
    badge: "بدون برمجة",
    time: "٣ دقائق",
    intro:
      "مواقع تلفّ رابطك داخل تطبيق أندرويد تلقائيًا. مفيدة إذا أردت APK سريعًا ولم تنجح معك PWABuilder.",
    steps: [
      { t: "افتح أحد المواقع: webintoapp.com أو appsgeyser.com" },
      { t: "أنشئ حسابًا مجانيًا" },
      { t: "اختر نوع المشروع: Web App / Website" },
      { t: "الصق رابط تطبيقك (يجب أن يكون https://)" },
      { t: "اكتب اسم التطبيق وارفع أيقونة ٥١٢×٥١٢" },
      { t: "اضغط Generate / Build وانتظر دقيقة" },
      { t: "نزّل ملف APK مباشرة على هاتفك وثبّته" },
    ],
    notes: [
      "تنبيه: كثير من هذه المواقع تضيف إعلانات أو شعارها داخل التطبيق، وبعضها يطلب رسومًا لإزالتها.",
      "الطريقتان الأولى والثانية أنظف وخالية من الإعلانات.",
    ],
    link: { label: "فتح webintoapp.com", url: "https://webintoapp.com/" },
  },
  {
    id: "termux",
    title: "بناء APK يدويًا (متقدّم)",
    badge: "Termux · للمطوّرين",
    time: "٣٠+ دقيقة",
    intro:
      "بناء حزمة Android كاملة على الهاتف نفسه عبر Termux. ممكن لكنه ثقيل (يحتاج Java وGradle) — لا أنصح به إلا إذا كنت مطوّرًا.",
    steps: [
      { t: "ثبّت تطبيق Termux من F-Droid أو GitHub (نسخة Play قديمة)" },
      {
        t: "ثبّت الأدوات الأساسية",
        copy: "pkg update -y && pkg install openjdk-17 nodejs-lts git -y",
      },
      {
        t: "أنشئ مشروع Capacitor وأضف أندرويد",
        copy: "npm i -g @capacitor/cli && npx cap init salah com.mysalah.times --web-dir=dist && npm i @capacitor/android && npx cap add android",
      },
      {
        t: "ضع ملفات التطبيق في مجلد dist ثم انسخها للمشروع",
        copy: "npx cap copy android && npx cap sync android",
      },
      { t: "اجمع حزمة APK", copy: "cd android && ./gradlew assembleDebug" },
      { t: "ستجد APK في android/app/build/outputs/apk/debug/" },
    ],
    notes: [
      "Android SDK داخل Termux محدود وقد يفشل Gradle في بعض الأجهزة — الطريقة الثانية أكثر موثوقية.",
      "للحصول على نسخة موقّعة للتوزيع: ./gradlew assembleRelease مع ملف keystore خاص بك.",
    ],
  },
];

const HOSTING: Step[] = [
  {
    t: "نفّذ أمر البناء داخل مجلد المشروع",
    copy: "npm install && npm run build",
    d: "ينتج مجلد dist يحتوي التطبيق كاملًا.",
  },
  {
    t: "الأسهل: Netlify Drop",
    d: "اسحب مجلد dist وأفلته في netlify.com/drop — تحصل على رابط https فورًا.",
  },
  {
    t: "أو GitHub Pages",
    d: "ارفع مجلد dist إلى مستودع، ثم Settings → Pages → اختر الفرع.",
  },
  {
    t: "أو Cloudflare Pages / Vercel",
    d: "اربط المستودع واحصل على رابط https مجاني مع سرعة عالية.",
  },
  { t: "احتفظ بالرابط — ستحتاجه في أي طريقة تحويل" },
];

export default function ApkGuide({ settings, onClose }: { settings: Settings; onClose: () => void }) {
  const [tab, setTab] = useState("pwa");
  const [copied, setCopied] = useState<string | null>(null);
  const method = METHODS.find((m) => m.id === tab)!;
  const ar = settings.arabicDigits;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(text);
    window.setTimeout(() => setCopied((c) => (c === text ? null : c)), 1800);
  };

  return (
    <div className="anim-in flex h-full flex-col">
      {/* الرأس */}
      <div className="flex items-center gap-2 border-b border-white/10 bg-black/25 px-3 py-3 backdrop-blur">
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] text-white/70 active:scale-95"
          aria-label="رجوع"
        >
          <IconChevron className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-bold text-white">تحويل التطبيق إلى APK</div>
          <div className="text-[11px] text-white/45">دليل عملي من هاتفك — بدون حاسوب</div>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-4">
        {/* مقدمة */}
        <Card className="overflow-hidden px-4 py-4">
          <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(52,211,153,.18),transparent)]" />
          <div className="relative flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <IconKaaba className="h-6 w-6" />
            </span>
            <p className="text-[12.5px] leading-6 text-white/75">
              التطبيق جاهز كتطبيق ويب قابل للتثبيت (PWA) — يحتوي ملف بيانات وأيقونة وخدمة تخزين مؤقت.
              اختر الطريقة المناسبة لك:
            </p>
          </div>
        </Card>

        {/* اختيار الطريقة */}
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {METHODS.map((m) => (
            <Pill key={m.id} active={m.id === tab} onClick={() => setTab(m.id)}>
              {m.title.split(" ")[0]}
            </Pill>
          ))}
        </div>

        {/* تفاصيل الطريقة */}
        <Card className="overflow-hidden">
          <div className="border-b border-white/[0.07] px-4 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-bold text-white">{method.title}</h3>
              <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200">
                {method.badge}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] leading-6 text-white/55">{method.intro}</p>
            {method.link && (
              <a
                href={method.link.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-[12px] text-emerald-200"
              >
                {method.link.label} ↗
              </a>
            )}
          </div>

          <div className="space-y-2.5 px-4 py-4">
            {method.steps.map((s, i) => (
              <div key={i} className="flex gap-3">
                <span className="tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-[11px] font-bold text-emerald-300">
                  {ar ? String(i + 1).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-6 text-white/85">{s.t}</p>
                  {s.d && <p className="mt-0.5 text-[11.5px] leading-5 text-white/45">{s.d}</p>}
                  {s.copy && (
                    <button
                      onClick={() => copy(s.copy!)}
                      className="mt-2 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-right active:scale-[.99]"
                    >
                      <code dir="ltr" className="tabular min-w-0 flex-1 truncate text-left text-[11px] text-emerald-200">
                        {s.copy}
                      </code>
                      <span className="shrink-0 text-[10px] text-white/50">
                        {copied === s.copy ? "تم النسخ ✓" : "نسخ"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {method.notes && (
            <div className="space-y-1.5 border-t border-white/[0.07] bg-amber-300/[0.05] px-4 py-3">
              {method.notes.map((n, i) => (
                <p key={i} className="flex gap-2 text-[11.5px] leading-5 text-amber-100/70">
                  <span className="shrink-0">•</span>
                  <span>{n}</span>
                </p>
              ))}
            </div>
          )}
        </Card>

        {/* الاستضافة */}
        <div>
          <SectionTitle icon={<IconKaaba className="h-4 w-4" />}>
            الخطوة ١ — انشر التطبيق على رابط HTTPS (مطلوب)
          </SectionTitle>
          <Card className="space-y-2.5 px-4 py-4">
            <p className="text-[12px] leading-6 text-white/55">
              كل الطرق (عدا التثبيت المباشر) تحتاج رابطًا يبدأ بـ https. الطريقة الأسهل من الهاتف:
            </p>
            {HOSTING.map((s, i) => (
              <div key={i} className="flex gap-3">
                <span className="tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[11px] font-bold text-white/70">
                  {ar ? String(i + 1).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-6 text-white/85">{s.t}</p>
                  {s.d && <p className="mt-0.5 text-[11.5px] leading-5 text-white/45">{s.d}</p>}
                  {s.copy && (
                    <button
                      onClick={() => copy(s.copy!)}
                      className="mt-2 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-right active:scale-[.99]"
                    >
                      <code dir="ltr" className="tabular min-w-0 flex-1 truncate text-left text-[11px] text-emerald-200">
                        {s.copy}
                      </code>
                      <span className="shrink-0 text-[10px] text-white/50">
                        {copied === s.copy ? "تم النسخ ✓" : "نسخ"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* تثبيت APK */}
        <div>
          <SectionTitle icon={<IconCheck className="h-4 w-4" />}>الخطوة ٣ — تثبيت ملف APK</SectionTitle>
          <Card className="space-y-2 px-4 py-4">
            {[
              "افتح تطبيق «الملفات» أو «File Manager» على هاتفك.",
              "اذهب إلى مجلد Download واضغط على ملف APK.",
              "سيظهر تحذير: «التطبيق من مصدر غير معروف».",
              "اضغط «الإعدادات» ثم فعّل «السماح من هذا المصدر».",
              "ارجع واضغط «تثبيت» ثم «فتح».",
            ].map((t, i) => (
              <div key={i} className="flex gap-3">
                <span className="tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[11px] font-bold text-white/70">
                  {ar ? String(i + 1).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : i + 1}
                </span>
                <p className="text-[13px] leading-6 text-white/85">{t}</p>
              </div>
            ))}
            <p className="pt-1 text-[11px] leading-5 text-white/40">
              في أندرويد ٨ وأحدث: الإعدادات → التطبيقات → وصول خاص → تثبيت تطبيقات غير معروفة.
            </p>
          </Card>
        </div>

        {/* الإشعارات */}
        <Card className="px-4 py-4">
          <div className="text-[13px] font-semibold text-amber-200">ملاحظة مهمة عن التنبيهات</div>
          <p className="mt-2 text-[12px] leading-6 text-white/60">
            تنبيهات هذا التطبيق تعمل داخل التطبيق نفسه (بدون سيرفر خارجي) — لذا تظهر الأصوات
            والإشعارات عندما يكون التطبيق مفتوحًا أو في الخلفية الحديثة. للحصول على تنبيهات مضمونة
            ووقت الصلاة بالضبط (حتى مع إغلاق التطبيق) استخدم منبّه الـ Silent Mode في هاتفك بعد
            الدقائق، أو أضف إشعارات Web Push عبر سيرفر — أو ابقِ التطبيق مفتوحًا في الخلفية.
          </p>
        </Card>

        {/* ملخص */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4">
          <div className="text-[12px] font-semibold text-emerald-200">توصيتي لك</div>
          <p className="mt-1.5 text-[12px] leading-6 text-white/60">
            ابدأ بالطريقة الأولى (التثبيت المباشر) لتجربة التطبيق فورًا، ثم استخدم PWABuilder
            للحصول على APK حقيقي قابل للمشاركة مع أهل بيتك.
          </p>
        </div>
      </div>
    </div>
  );
}
