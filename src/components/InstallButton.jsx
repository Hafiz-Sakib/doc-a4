import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { promptInstall, useInstallMode } from "../pwa";

/* "Install" pill that sits next to the day/night toggle.
   - Chrome / Edge / Android: one tap opens the browser's install dialog.
   - iPhone / iPad Safari: shows the manual "Add to Home Screen" steps.
   - Already installed, or browser can't install: renders nothing. */
export default function InstallButton() {
  const mode = useInstallMode();
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (mode === "none") return null;

  return (
    <div ref={wrap} className="relative" lang="bn">
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => (mode === "native" ? promptInstall() : setOpen((v) => !v))}
        aria-haspopup={mode === "ios" ? "dialog" : undefined}
        aria-expanded={mode === "ios" ? open : undefined}
        title="অ্যাপ হিসেবে ইনস্টল করুন"
        className="font-bangla flex h-7 items-center gap-1.5 rounded-full border border-[var(--line-hi)] bg-[var(--paper-panel)] px-3 text-[12px] font-semibold text-[var(--brass)] shadow-[0_8px_30px_-8px_rgba(0,0,0,0.35)] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brass)] hover:bg-[var(--paper-panel-hi)]"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v12" />
          <path d="m7 11 5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
        ইনস্টল
      </motion.button>

      <AnimatePresence>
        {open && mode === "ios" && (
          <motion.div
            role="dialog"
            aria-label="ইনস্টল করার নিয়ম"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="font-bangla absolute right-0 top-full z-30 mt-2 w-[min(17rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--line-hi)] bg-[var(--paper-panel)] p-4 text-left text-[13px] leading-relaxed text-[var(--ink)] shadow-[var(--panel-shadow)]"
          >
            <p className="mb-2 font-semibold text-[var(--brass)]">
              হোম স্ক্রিনে ইনস্টল করুন
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-[var(--ink-soft)]">
              <li>
                Safari-র নিচের <b className="text-[var(--ink)]">Share</b> (⬆︎)
                বাটনে চাপুন
              </li>
              <li>
                <b className="text-[var(--ink)]">Add to Home Screen</b> বেছে নিন
              </li>
              <li>
                ওপরে ডানদিকে <b className="text-[var(--ink)]">Add</b> চাপুন
              </li>
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
