import { type ReactNode, useMemo } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...c: ClassValue[]) => twMerge(clsx(c));

/* ------------------------------- الأيقونات ------------------------------- */
type I = { className?: string };
const S = ({ className, children, fill = "none" }: I & { children: ReactNode; fill?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {children}
  </svg>
);

export const IconMosque = ({ className }: I) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.2c.9 1.3 1.6 2.4 1.6 3.3 0 .9-.7 1.5-1.6 1.5s-1.6-.6-1.6-1.5c0-.9.7-2 1.6-3.3Z" />
    <path d="M5.2 9.4V21h2.1v-5.2c0-1.3.9-2.2 2-2.2h5.4c1.1 0 2 .9 2 2.2V21h2.1V9.4h1.6V7.6H3.6v1.8h1.6Z" opacity=".55" />
    <path d="M9.7 14.8c0-1 .4-1.6 1.1-1.6h2.4c.7 0 1.1.6 1.1 1.6V21h-4.6v-6.2Z" />
    <path d="M12.6 21v-4.9h-1.2V21Z" fill="#07120f" opacity=".35" />
  </svg>
);

export const IconBell = ({ className }: I) => (
  <S className={className}>
    <path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
    <path d="M10.3 18a2 2 0 0 0 3.4 0" />
    <path d="M4.5 5.5 6.8 7M19.5 5.5 17.2 7" />
  </S>
);

export const IconBellOff = ({ className }: I) => (
  <S className={className}>
    <path d="M8.2 4.6A6 6 0 0 1 18 8c0 5 2 6 2 6h-9" />
    <path d="M6.2 8.4c-.1.9-.2 1.6-.2 2.1 0 5-2 6-2 6h3" />
    <path d="M10.3 18a2 2 0 0 0 3.4 0" />
    <path d="M3 3l18 18" />
  </S>
);

export const IconCompass = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5.2-5 2 2-5.2 5-2Z" />
  </S>
);

export const IconKaaba = ({ className }: I) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.6 20.5 6v12L12 21.4 3.5 18V6L12 2.6Z" opacity=".9" />
    <path d="M3.5 8.6 12 11.9l8.5-3.3v2.1L12 13.9 3.5 10.6Z" fill="#07120f" opacity=".5" />
    <path d="M3.5 6 12 9.3 20.5 6v2.6L12 11.9 3.5 8.6Z" fill="#d9b06a" opacity=".85" />
  </svg>
);

export const IconBeads = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="4.4" r="1.4" />
    <circle cx="17.4" cy="7" r="1.4" />
    <circle cx="19.6" cy="12" r="1.4" />
    <circle cx="17.4" cy="17" r="1.4" />
    <circle cx="12" cy="19.6" r="1.4" />
    <circle cx="6.6" cy="17" r="1.4" />
    <circle cx="4.4" cy="12" r="1.4" />
    <circle cx="6.6" cy="7" r="1.4" />
  </S>
);

export const IconCalendar = ({ className }: I) => (
  <S className={className}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </S>
);

export const IconGear = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v2.4M12 18.8v2.4M4.5 7.6l2 1.2M17.5 15.2l2 1.2M4.5 16.4l2-1.2M17.5 8.8l2-1.2" />
  </S>
);

export const IconPin = ({ className }: I) => (
  <S className={className}>
    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </S>
);

export const IconRefresh = ({ className }: I) => (
  <S className={className}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20 4v4h-4" />
  </S>
);

export const IconChevron = ({ className }: I) => (
  <S className={className}>
    <path d="m9 5 7 7-7 7" />
  </S>
);

export const IconCheck = ({ className }: I) => (
  <S className={className}>
    <path d="m5 13 4.5 4.5L19 6.5" />
  </S>
);

export const IconSun = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.5 1.5M17.3 17.3l1.5 1.5M18.8 5.2l-1.5 1.5M6.7 17.3l-1.5 1.5" />
  </S>
);

export const IconMoon = ({ className }: I) => (
  <S className={className}>
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
  </S>
);

export const IconSunrise = ({ className }: I) => (
  <S className={className}>
    <path d="M3 18h18M5.5 18a6.5 6.5 0 0 1 13 0" />
    <path d="M12 4v5M8.4 7.4 6.6 5.6M15.6 7.4l1.8-1.8" />
  </S>
);

export const IconSunset = ({ className }: I) => (
  <S className={className}>
    <path d="M3 18h18M5.5 18a6.5 6.5 0 0 1 13 0" />
    <path d="M12 9V4M8.4 5.6 6.6 7.4M15.6 5.6l1.8 1.8M9.5 21.5 12 19l2.5 2.5" />
  </S>
);

export const IconVolume = ({ className }: I) => (
  <S className={className}>
    <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" />
    <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" />
  </S>
);

export const IconVibrate = ({ className }: I) => (
  <S className={className}>
    <rect x="9" y="4" width="6" height="16" rx="2" />
    <path d="M4 9v6M6.5 10.5v3M20 9v6M17.5 10.5v3" />
  </S>
);

export const IconCrosshair = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </S>
);

export const IconClock = ({ className }: I) => (
  <S className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3.2 2" />
  </S>
);

export const IconMinus = ({ className }: I) => (
  <S className={className}>
    <path d="M5 12h14" />
  </S>
);

export const IconPlus = ({ className }: I) => (
  <S className={className}>
    <path d="M12 5v14M5 12h14" />
  </S>
);

export const IconStar = ({ className }: I) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.6l2.1 5.3 5.7.4-4.4 3.7 1.4 5.5-4.8-3-4.8 3 1.4-5.5L4.2 8.3l5.7-.4L12 2.6Z" />
  </svg>
);

/* ------------------------------ خلفية زخرفية ------------------------------ */
export function Starfield() {
  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: (i * 37) % 100,
        top: (i * 61) % 100,
        s: 1 + ((i * 7) % 3),
        d: (i % 8) * 0.9,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-emerald-100"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.s,
            height: s.s,
            animation: `twinkle ${5 + (i % 4)}s ease-in-out ${s.d}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function MosqueSkyline({ className }: I) {
  return (
    <svg viewBox="0 0 400 140" className={className} fill="currentColor" preserveAspectRatio="none">
      <path d="M0 140V96h24v-12h6v-9c0-9 8-14 14-17l4-2 4 2c6 3 14 8 14 17v9h6v12h26V74h6v-9c0-11 10-17 19-21l5-3 5 3c9 4 19 10 19 21v9h6v22h34V70h6v-9c0-12 11-18 21-22l6-3 6 3c10 4 21 10 21 22v9h6v26h28v-22h6v-9c0-10 9-16 17-19l4-2 4 2c8 3 17 9 17 19v9h6v22h30v44H0Z" />
      <path d="M188 26c0 0-8 6-8 12h16c0-6-8-12-8-12Z" />
      <path d="M288 30c0 0-8 6-8 12h16c0-6-8-12-8-12Z" />
    </svg>
  );
}

/* ------------------------------ عناصر واجهة ------------------------------ */
export function Toggle({
  checked,
  onChange,
  label,
  hint,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-right transition active:scale-[.98]"
    >
      {icon && (
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
            checked ? "bg-emerald-400/20 text-emerald-300" : "bg-white/5 text-white/40",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-white/90">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-5 text-white/45">{hint}</span>}
      </span>
      <span
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition",
          checked ? "bg-emerald-400" : "bg-white/15",
        )}
      >
        <span
          className={cn(
            "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all",
            checked ? "right-1" : "right-6",
          )}
        />
      </span>
    </button>
  );
}

export function Card({
  className,
  children,
  glow,
}: {
  className?: string;
  children: ReactNode;
  glow?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative rounded-3xl border border-white/10 glass",
        glow && "shadow-[0_0_50px_-18px_rgba(52,211,153,.55)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2 px-1 text-[13px] font-semibold tracking-wide text-emerald-200/80">
      {icon}
      <span>{children}</span>
    </div>
  );
}

export function Pill({
  active,
  children,
  onClick,
  className,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition active:scale-95",
        active
          ? "bg-emerald-400 text-emerald-950 shadow-[0_6px_18px_-8px_rgba(52,211,153,.9)]"
          : "bg-white/5 text-white/60 hover:bg-white/10",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        aria-label="إغلاق"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"
      />
      <div className="anim-in relative max-h-[85%] overflow-y-auto rounded-t-[2rem] border-t border-white/10 bg-[#0a1a15]/95 px-4 pt-3 pb-8 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/20" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60"
          >
            إغلاق
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Row({
  label,
  value,
  onClick,
  icon,
  sub,
}: {
  label: string;
  value?: ReactNode;
  onClick?: () => void;
  icon?: ReactNode;
  sub?: string;
}) {
  const Comp: any = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] px-3 py-3 text-right transition hover:bg-white/[0.06] active:scale-[.99]"
    >
      {icon && <span className="text-emerald-300/80">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium text-white/90">{label}</span>
        {sub && <span className="mt-0.5 block truncate text-xs text-white/40">{sub}</span>}
      </span>
      {value && <span className="shrink-0 text-sm text-white/60">{value}</span>}
      {onClick && <IconChevron className="h-4 w-4 shrink-0 rotate-180 text-white/25" />}
    </Comp>
  );
}
