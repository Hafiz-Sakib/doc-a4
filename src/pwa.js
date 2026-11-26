import { useSyncExternalStore } from "react";

/* PWA helpers: service-worker registration + install-prompt state.
   `beforeinstallprompt` can fire before React mounts, so it is captured here at import time. */

let deferred = null; // the browser's install prompt (Chrome / Edge / Android)
let installed = false;
const listeners = new Set();
const emit = () => {
  snapshot = compute();
  listeners.forEach((l) => l());
};

const standalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true);

// iPhone / iPad Safari never fires beforeinstallprompt: show manual "Add to Home Screen" steps instead
const isIos = () =>
  typeof navigator !== "undefined" &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

// "native" = one-tap install, "ios" = show instructions, "none" = hide the button
const compute = () => {
  if (installed || standalone()) return "none";
  if (deferred) return "native";
  if (isIos()) return "ios";
  return "none";
};
let snapshot = "none";

if (typeof window !== "undefined") {
  snapshot = compute();
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    emit();
  });
  window
    .matchMedia("(display-mode: standalone)")
    .addEventListener?.("change", emit);
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** "native" | "ios" | "none" */
export const useInstallMode = () =>
  useSyncExternalStore(subscribe, () => snapshot, () => "none");

/** Trigger the browser's install dialog (only valid when mode is "native"). */
export async function promptInstall() {
  if (!deferred) return;
  const p = deferred;
  deferred = null; // a prompt can only be used once
  emit();
  p.prompt();
  try {
    await p.userChoice;
  } catch {
    /* dismissed */
  }
}

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .catch((e) => console.warn("[pwa] service worker failed:", e));
  });
}
