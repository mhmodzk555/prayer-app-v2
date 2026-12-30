import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

/* ---------------- بيانات تطبيق الويب القابل للتثبيت (PWA) ----------------
   نستخدم الملفات الحقيقية إن كانت متوفرة (manifest / أيقونة / service worker)،
   وإن لم تكن موجودة نستخدم بديلًا مضمّنًا حتى يبقى التطبيق قابلًا للتثبيت. */
const svgIcon =
  "data:image/svg+xml;base64," +
  btoa(
    unescape(
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b1c18"/><g fill="#34d399"><circle cx="256" cy="120" r="18"/><path d="M150 300h212v132H150z" opacity=".85"/><path d="M110 250h44v182h-44zM358 250h44v182h-44z" opacity=".55"/></g><path d="M150 300h212v20H150z" fill="#d9b06a"/></svg>`,
      ),
    ),
  );

async function setupPwa() {
  const head = document.head;
  const addLink = (rel: string, href: string, extra?: Record<string, string>) => {
    const l = document.createElement("link");
    l.rel = rel;
    l.href = href;
    if (extra) Object.entries(extra).forEach(([k, v]) => l.setAttribute(k, v));
    head.appendChild(l);
  };

  const reachable = async (url: string) => {
    try {
      const r = await fetch(url, { method: "HEAD" });
      return r.ok;
    } catch {
      return false;
    }
  };

  const real = await reachable("manifest.webmanifest");
  if (real) {
    addLink("manifest", "manifest.webmanifest");
    addLink("icon", "icon-512.png", { type: "image/png" });
    addLink("apple-touch-icon", "icon-512.png");
  } else {
    const manifest = {
      name: "مواقيت الصلاة — منبّه المواعيد والقبلة",
      short_name: "مواقيت الصلاة",
      description: "مواقيت الصلاة والتنبيه والقبلة والأذكار — يعمل بدون إنترنت",
      start_url: ".",
      scope: ".",
      display: "standalone",
      orientation: "portrait",
      background_color: "#07120f",
      theme_color: "#07120f",
      dir: "rtl",
      lang: "ar",
      icons: [
        { src: svgIcon, sizes: "512x512", type: "image/svg+xml", purpose: "any" },
        { src: svgIcon, sizes: "192x192", type: "image/svg+xml", purpose: "maskable" },
      ],
    };
    addLink("manifest", URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" })));
    addLink("icon", svgIcon);
  }

  // تسجيل خدمة التخزين المؤقت (يشترط https أو localhost)
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    try {
      await navigator.serviceWorker.register("sw.js", { scope: "./" });
    } catch {
      /* لا مشكلة — التطبيق يعمل بلا خدمة */
    }
  }
}

void setupPwa();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
