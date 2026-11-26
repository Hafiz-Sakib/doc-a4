import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

/* Day / night theme (timing + animation idea taken from the motionBreaw reference project).
   - <html> carries the "dark" class; the CSS variables in index.css follow it.
   - Visitors start in day mode. Only an explicit choice (saved in localStorage) switches to night.
   - A tiny inline script in index.html applies the saved choice before first paint, so there is no flash. */

const KEY = "a4-theme";
const root = typeof document !== "undefined" ? document.documentElement : null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const isDark = () => !!root && root.classList.contains("dark");

/* Switch length (ms) and easing: soft start, long gentle settle */
export const SWITCH_MS = 1300;
const SWITCH_EASE = "cubic-bezier(.5,.05,.25,1)";

const PAGE_BG = { light: "#eef3f7", dark: "#001b2a" };

function paint(dark) {
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? PAGE_BG.dark : PAGE_BG.light);
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch {
    /* storage blocked: the choice just won't persist */
  }
  emit();
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** const dark = useDark(); re-renders whenever the theme flips. */
export const useDark = () => useSyncExternalStore(subscribe, isDark, () => false);

/**
 * Flip the theme. With the View Transitions API the new theme grows out of `origin`
 * (the toggle button): to night a circle grows out of the button, to day it shrinks back into it.
 * Elsewhere the colours cross-fade. Reduced-motion users get an instant switch.
 */
export function toggleTheme(origin) {
  const next = !isDark();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    paint(next);
    return;
  }

  if (typeof document.startViewTransition === "function" && origin) {
    const r = origin.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const st = root.style;
    st.setProperty("--vt-x", `${x}px`);
    st.setProperty("--vt-y", `${y}px`);
    st.setProperty("--vt-reach", `${reach}px`);
    st.setProperty("--vt-ms", `${SWITCH_MS}ms`);
    st.setProperty("--vt-ease", SWITCH_EASE);
    root.dataset.themeSwitch = next ? "to-dark" : "to-light";
    const vt = document.startViewTransition(() => {
      flushSync(() => paint(next));
    });
    vt.ready.catch((e) => console.warn("[theme] view transition skipped:", e));
    vt.finished.finally(() => {
      delete root.dataset.themeSwitch;
      ["--vt-x", "--vt-y", "--vt-reach", "--vt-ms", "--vt-ease"].forEach((k) =>
        st.removeProperty(k),
      );
    });
    return;
  }

  // Fallback: colours ease over ~1s
  root.classList.add("theme-fade");
  paint(next);
  setTimeout(() => root.classList.remove("theme-fade"), 1100);
}
