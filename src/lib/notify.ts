import type { ReminderMode } from "./settings";

/* ------------------------- صلاحيات الإشعارات ------------------------- */
export const notifSupported = () => typeof window !== "undefined" && "Notification" in window;

export const permission = (): NotificationPermission | "unsupported" =>
  notifSupported() ? Notification.permission : "unsupported";

export async function requestPermission(): Promise<NotificationPermission | "unsupported"> {
  if (!notifSupported()) return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function fireNotification(title: string, body: string, tag: string) {
  if (!notifSupported() || Notification.permission !== "granted") return;
  try {
    new Notification(title, {
      body,
      tag,
      icon: undefined,
      badge: undefined,
      silent: true,
      dir: "rtl",
      lang: "ar",
    });
  } catch {
    /* بعض المتصفحات تتطلب Service Worker */
  }
}

/* ------------------------------ الصوت ------------------------------ */
let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function unlockAudio() {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  g.gain.value = 0.0001;
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + 0.02);
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, gain = 0.18) {
  const osc = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "sine";
  osc2.type = "triangle";
  osc.frequency.value = freq;
  osc2.frequency.value = freq * 2.002;
  const g2 = ac.createGain();
  g2.gain.value = 0.25;
  g.gain.setValueAtTime(0, ac.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + start + dur);
  osc.connect(g);
  osc2.connect(g2).connect(g);
  g.connect(ac.destination);
  const t = ac.currentTime + start;
  osc.start(t);
  osc2.start(t);
  osc.stop(t + dur + 0.05);
  osc2.stop(t + dur + 0.05);
}

export function playAlert(mode: ReminderMode) {
  if (mode === "silent") return;
  const ac = audio();
  if (!ac) return;
  if (mode === "chime") {
    tone(ac, 659.25, 0, 0.55);
    tone(ac, 880.0, 0.18, 0.6);
    tone(ac, 1174.66, 0.36, 0.9, 0.14);
    return;
  }
  // نغمة قريبة من مقام الأذان (مرتّبة تصاعدياً ثم هبوطاً)
  const seq: [number, number][] = [
    [293.66, 0.5], [349.23, 0.45], [440.0, 0.55], [587.33, 0.8],
    [523.25, 0.5], [440.0, 0.45], [392.0, 0.6], [440.0, 0.5], [349.23, 0.9],
  ];
  let t = 0;
  for (const [f, d] of seq) {
    tone(ac, f, t, d + 0.15, 0.16);
    t += d * 0.92;
  }
}

export function vibrateNow() {
  try {
    if ("vibrate" in navigator) navigator.vibrate([280, 120, 280]);
  } catch {
    /* تجاهل */
  }
}

/* ------------------- منع تكرار التنبيه في نفس اليوم ------------------- */
const KEY = "pray.fired.v1";

function readFired(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function alreadyFired(tag: string) {
  return readFired()[tag] === true;
}

export function markFired(tag: string, today: string) {
  try {
    const prev = readFired();
    const cleaned: Record<string, true> = {};
    Object.keys(prev).forEach((k) => {
      if (k.startsWith(today)) cleaned[k] = true;
    });
    cleaned[tag] = true;
    localStorage.setItem(KEY, JSON.stringify(cleaned));
  } catch {
    /* تجاهل */
  }
}
