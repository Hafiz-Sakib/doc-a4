import { useState, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PDFDocument } from "pdf-lib";
import heic2any from "heic2any";
import ThemeToggle from "./components/ThemeToggle";
import InstallButton from "./components/InstallButton";
import Footer from "./components/Footer";

// ---- Page geometry, measured directly off the reference LaTeX output ----
// US Letter, default `article` class (no geometry package) — 612 x 792 pt.
const PAGE_W = 612;
const PAGE_H = 792;
const TEXT_WIDTH = 343.72; // matches \includegraphics[width=\textwidth]
const MARGIN_X = (PAGE_W - TEXT_WIDTH) / 2;
const TOP_OFFSET = 124.8; // page top -> top of first image
const GAP = 15.17; // \vspace{0.5cm} as it actually renders

const SAFE_MARGIN = 48; // keep-clear margin (top & bottom) when images must shrink
const PLACEHOLDER_H = PAGE_H * 0.22; // empty-slot box height in the preview

// One layout used by BOTH the preview and the PDF so they always match.
// Images are full text-width unless the pair is too tall for one page; then
// both are scaled down together (aspect ratio kept) and centred so nothing
// spills off the sheet.
function computeLayout(r1, r2) {
  const h1 = TEXT_WIDTH * r1;
  const h2 = TEXT_WIDTH * r2;
  if (TOP_OFFSET + h1 + GAP + h2 <= PAGE_H - SAFE_MARGIN) {
    return { x: MARGIN_X, w: TEXT_WIDTH, top: TOP_OFFSET, h1, h2 };
  }
  const s = (PAGE_H - 2 * SAFE_MARGIN - GAP) / (h1 + h2);
  const w = TEXT_WIDTH * s;
  return {
    x: (PAGE_W - w) / 2,
    w,
    top: SAFE_MARGIN,
    h1: h1 * s,
    h2: h2 * s,
  };
}

const ACCEPT =
  ".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif";

function isHeic(file) {
  const name = (file.name || "").toLowerCase();
  const type = (file.type || "").toLowerCase();
  return (
    name.endsWith(".heic") ||
    name.endsWith(".heif") ||
    type.includes("heic") ||
    type.includes("heif")
  );
}

// Normalize any supported upload (jpg/png/heic/heif) into a browser-renderable
// File the rest of the app can treat uniformly (preview + pdf embed).
async function normalizeFile(file) {
  if (!isHeic(file)) return { file, converted: false };
  const out = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.92,
  });
  const blob = Array.isArray(out) ? out[0] : out;
  const newName =
    (file.name || "photo").replace(/\.(heic|heif)$/i, "") + ".jpg";
  return {
    file: new File([blob], newName, { type: "image/jpeg" }),
    converted: true,
  };
}

function usePreviewUrl(file) {
  return useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
}

function formatBadge(file) {
  if (!file) return null;
  const type = file.type || "";
  if (type.includes("png")) return "PNG";
  if (type.includes("jpeg") || type.includes("jpg")) return "JPG";
  return type.split("/")[1]?.toUpperCase() || "IMG";
}

function Slot({ index, label, file, busy, onFile, onClear }) {
  const inputRef = useRef(null);
  const url = usePreviewUrl(file);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <motion.div
        onClick={() => !busy && inputRef.current.click()}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!dragging) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        animate={
          dragging
            ? {
                scale: 1.03,
                boxShadow:
                  "0 0 0 2px rgba(22,163,74,0.6), 0 0 32px 6px rgba(22,163,74,0.35)",
              }
            : { scale: 1, boxShadow: "0 0 0 0 rgba(22,163,74,0)" }
        }
        whileTap={{ scale: busy ? 1 : 0.97 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        className={`relative min-h-0 flex-1 rounded-2xl bg-[var(--paper-panel)] border border-[var(--line)] group overflow-hidden ${
          busy ? "cursor-wait" : "cursor-pointer"
        }`}
      >
        {/* animated corner brackets, ID-slot style */}
        {[
          "top-0 left-0 rounded-tl-2xl border-t-2 border-l-2",
          "top-0 right-0 rounded-tr-2xl border-t-2 border-r-2",
          "bottom-0 left-0 rounded-bl-2xl border-b-2 border-l-2",
          "bottom-0 right-0 rounded-br-2xl border-b-2 border-r-2",
        ].map((pos, i) => (
          <motion.span
            key={i}
            animate={{
              borderColor: dragging
                ? "var(--brass)"
                : hovering
                  ? "var(--gold)"
                  : "var(--brass)",
              opacity: dragging ? 1 : hovering ? 0.9 : 0.55,
            }}
            transition={{ duration: 0.25 }}
            className={`absolute ${pos} w-5 h-5 pointer-events-none`}
          />
        ))}

        {/* scanning sweep while dragging */}
        <AnimatePresence>
          {dragging && (
            <motion.div
              initial={{ x: "-120%" }}
              animate={{ x: "120%" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[var(--brass)]/20 to-transparent pointer-events-none"
            />
          )}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) onFile(e.target.files[0]);
            e.target.value = "";
          }}
        />

        <AnimatePresence mode="wait">
          {busy ? (
            <motion.div
              key="converting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col items-center justify-center gap-2 text-[var(--ink-soft)]"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                className="inline-block w-5 h-5 border-2 border-[var(--brass)]/30 border-t-[var(--brass)] rounded-full"
              />
              <span className="font-mono text-[11px] tracking-widest uppercase">
                Converting HEIC…
              </span>
            </motion.div>
          ) : url ? (
            <motion.img
              key={url}
              src={url}
              alt={label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="w-full h-full object-contain p-2 sm:p-3"
            />
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col items-center justify-center text-[var(--ink-soft)]"
            >
              <svg viewBox="0 0 24 24" className="mb-1 h-5 w-5 text-[var(--brass)] sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="9" cy="10" r="1.6" />
                <path d="m21 16-5-5-8 8" />
              </svg>
              <motion.span
                animate={{ y: hovering ? [0, -4, 0] : 0 }}
                transition={{
                  duration: 1.1,
                  repeat: hovering ? Infinity : 0,
                  ease: "easeInOut",
                }}
                className="font-mono text-xs tracking-widest text-[var(--brass)]"
              >
                {`0${index}`}
              </motion.span>
              <span className="text-xs sm:text-sm mt-0.5">Drop or click</span>
              <span className="font-mono text-[10px] mt-1 text-[var(--ink-soft)]/70">
                JPG · PNG · HEIC
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* format badge, top-left, when filled */}
        <AnimatePresence>
          {url && !busy && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-2 left-2 font-mono text-[10px] tracking-widest px-1.5 py-0.5 rounded bg-[var(--paper)]/80 border border-[var(--line-hi)] text-[var(--gold)]"
            >
              {formatBadge(file)}
            </motion.span>
          )}
        </AnimatePresence>

        {/* clear button, top-right, when filled */}
        <AnimatePresence>
          {url && !busy && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--paper)]/80 border border-[var(--line-hi)] text-[var(--ink-soft)] hover:text-[var(--gold)] flex items-center justify-center leading-none"
              aria-label={`Remove ${label}`}
            >
              ×
            </motion.button>
          )}
        </AnimatePresence>

        {/* replace overlay on hover when filled */}
        <AnimatePresence>
          {url && hovering && !busy && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-[var(--paper)]/60 backdrop-blur-sm"
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--gold)]">
                Replace image
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <p className="shrink-0 font-mono text-[10px] sm:text-[11px] uppercase tracking-widest text-[var(--ink-soft)] mt-1.5 text-center">
        {label}
      </p>
    </div>
  );
}

function ProofSheet({ img1, img2 }) {
  const u1 = usePreviewUrl(img1);
  const u2 = usePreviewUrl(img2);
  const [dims1, setDims1] = useState(null);
  const [dims2, setDims2] = useState(null);

  const ph = PLACEHOLDER_H / TEXT_WIDTH;
  const lay = computeLayout(
    u1 && dims1 ? dims1.h / dims1.w : ph,
    u2 && dims2 ? dims2.h / dims2.w : ph,
  );
  const marginXPct = (lay.x / PAGE_W) * 100;
  const textWidthPct = (lay.w / PAGE_W) * 100;
  const topPct = (lay.top / PAGE_H) * 100;
  const gapPct = (GAP / PAGE_H) * 100;
  const h1Pct = (lay.h1 / PAGE_H) * 100;
  const h2Pct = (lay.h2 / PAGE_H) * 100;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center">
      {/* the sheet is as tall as the cell allows (or as wide, whichever limit hits first), page ratio kept */}
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-center"
        style={{ containerType: "size" }}
      >
      <div
        className="relative flex-none overflow-hidden bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_24px_-8px_rgba(0,0,0,0.5)] border border-[var(--line)] rounded-sm"
        style={{
          aspectRatio: `${PAGE_W} / ${PAGE_H}`,
          height: `min(100cqh, calc(100cqw * ${PAGE_H} / ${PAGE_W}))`,
        }}
      >
        <div
          className="absolute bg-[var(--paper)]/70 outline outline-1 outline-dashed outline-[var(--line-hi)] flex items-center justify-center overflow-hidden"
          style={{
            left: `${marginXPct}%`,
            width: `${textWidthPct}%`,
            top: `${topPct}%`,
            height: `${h1Pct}%`,
          }}
        >
          {u1 ? (
            <img
              src={u1}
              alt=""
              className="w-full h-full object-fill"
              onLoad={(e) =>
                setDims1({
                  w: e.target.naturalWidth,
                  h: e.target.naturalHeight,
                })
              }
            />
          ) : (
            <span className="font-mono text-[9px] text-[var(--ink-soft)]">
              image 1
            </span>
          )}
        </div>
        <div
          className="absolute bg-[var(--paper)]/70 outline outline-1 outline-dashed outline-[var(--line-hi)] flex items-center justify-center overflow-hidden"
          style={{
            left: `${marginXPct}%`,
            width: `${textWidthPct}%`,
            top: `${topPct + h1Pct + gapPct}%`,
            height: `${h2Pct}%`,
          }}
        >
          {u2 ? (
            <img
              src={u2}
              alt=""
              className="w-full h-full object-fill"
              onLoad={(e) =>
                setDims2({
                  w: e.target.naturalWidth,
                  h: e.target.naturalHeight,
                })
              }
            />
          ) : (
            <span className="font-mono text-[9px] text-[var(--ink-soft)]">
              image 2
            </span>
          )}
        </div>
      </div>
      </div>
      <p className="shrink-0 text-center font-mono text-[9px] sm:text-[10px] tracking-widest text-[var(--ink-soft)] mt-1.5">
        LETTER · 612 × 792 PT
      </p>
    </div>
  );
}

export default function App() {
  const [img1, setImg1] = useState(null);
  const [img2, setImg2] = useState(null);
  const [converting1, setConverting1] = useState(false);
  const [converting2, setConverting2] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = useCallback(async (slot, rawFile) => {
    setError("");
    const setImg = slot === 1 ? setImg1 : setImg2;
    const setConverting = slot === 1 ? setConverting1 : setConverting2;
    try {
      setConverting(true);
      const { file } = await normalizeFile(rawFile);
      setImg(file);
    } catch (e) {
      console.error(e);
      setError(
        `Image ${slot} could not be read (${rawFile.name || "unknown file"}). Try a JPG, PNG, or HEIC photo.`,
      );
    } finally {
      setConverting(false);
    }
  }, []);

  async function readImage(file) {
    const bytes = await file.arrayBuffer();
    const dims = await new Promise((resolve, reject) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        resolve({ w: img.naturalWidth, h: img.naturalHeight });
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(objUrl);
        reject(err);
      };
      img.src = objUrl;
    });
    return { bytes, dims, type: file.type };
  }

  async function embed(pdfDoc, bytes, type) {
    return type.includes("png")
      ? pdfDoc.embedPng(bytes)
      : pdfDoc.embedJpg(bytes);
  }

  async function generatePDF() {
    setError("");
    if (!img1 || !img2) {
      setError("Both slots need an image before the page can be assembled.");
      return;
    }
    setBusy(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

      const [a, b] = await Promise.all([readImage(img1), readImage(img2)]);
      const [emb1, emb2] = await Promise.all([
        embed(pdfDoc, a.bytes, a.type),
        embed(pdfDoc, b.bytes, b.type),
      ]);

      const lay = computeLayout(a.dims.h / a.dims.w, b.dims.h / b.dims.w);

      const y1 = PAGE_H - lay.top - lay.h1;
      const y2 = y1 - GAP - lay.h2;

      page.drawImage(emb1, {
        x: lay.x,
        y: y1,
        width: lay.w,
        height: lay.h1,
      });
      page.drawImage(emb2, {
        x: lay.x,
        y: y2,
        width: lay.w,
        height: lay.h2,
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "single_page_document.pdf";
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      setError("The page could not be assembled: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  const bothReady = img1 && img2;
  const anyConverting = converting1 || converting2;

  return (
    <div className="h-[100dvh] w-full overflow-y-auto overflow-x-hidden">
      <div className="mx-auto flex h-full min-h-[32rem] w-full max-w-4xl flex-col px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6">
        {/* top bar: brand + install + theme */}
        <div className="flex h-10 shrink-0 items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/favicon.svg" alt="" className="h-7 w-7 rounded-lg" />
            <span className="font-display text-xl uppercase leading-none tracking-wide text-[var(--ink)]">
              A4 Maker
            </span>
          </div>
          <div className="relative z-20 flex items-center gap-2">
            <InstallButton />
            <ThemeToggle />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="shrink-0 pb-2 pt-1 text-center sm:pb-3"
        >
          <div lang="bn" className="font-bangla">
            <p className="mb-0.5 text-xs font-semibold text-[var(--gold)] sm:text-sm">
              এক পৃষ্ঠার PDF
            </p>
            <h1 className="hero-title font-bold text-[var(--ink)]">
              আপনার NID, পাসপোর্ট ও লিগাল ডকুমেন্ট নিয়ে আসুন এক পৃষ্ঠায়
            </h1>
            <p className="hero-sub mx-auto mt-1.5 max-w-2xl text-[var(--ink-soft)]">
              দুইটা ছবি দিন, দুই পাশই বসে যাবে একটাই পেজে। স্ক্যানারে পেজ বড় হওয়া
              বা ২ পেজে ভেঙে যাওয়ার ঝামেলা নেই। সবকিছু আপনার ফোন বা কম্পিউটারেই
              হয়, কিছু আপলোড হয় না।
            </p>
          </div>
          <div className="hero-chips flex flex-wrap items-center justify-center gap-2 mt-2.5">
            {["JPG", "PNG", "HEIC", "HEIF"].map((f) => (
              <span
                key={f}
                className="font-mono text-[10px] tracking-widest px-2 py-0.5 rounded-full border border-[var(--line-hi)] text-[var(--ink-soft)]"
              >
                {f}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex min-h-0 flex-1 flex-col bg-[var(--paper-panel)] border border-[var(--line)] rounded-2xl p-3 sm:p-5 shadow-[var(--panel-shadow)]"
        >
          {/* step indicator */}
          <div className="mb-2 flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-widest uppercase sm:mb-3">
            <span className={img1 ? "text-[var(--brass)]" : "text-[var(--ink-soft)]"}>
              1 · Upload
            </span>
            <span className="text-[var(--line-hi)]">—</span>
            <span className={bothReady ? "text-[var(--brass)]" : "text-[var(--ink-soft)]"}>
              2 · Preview
            </span>
            <span className="text-[var(--line-hi)]">—</span>
            <span className="text-[var(--ink-soft)]">3 · Export</span>
          </div>

          {/* work area: fills whatever height is left. Phone: two slots on top, sheet below. Wider: slots stacked left, sheet right. */}
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-3">
            <div className="flex min-h-0 min-w-0 flex-col sm:col-start-1 sm:row-start-1">
              <Slot
                index={1}
                label="Image 1"
                file={img1}
                busy={converting1}
                onFile={(f) => handleFile(1, f)}
                onClear={() => setImg1(null)}
              />
            </div>
            <div className="flex min-h-0 min-w-0 flex-col sm:col-start-1 sm:row-start-2">
              <Slot
                index={2}
                label="Image 2"
                file={img2}
                busy={converting2}
                onFile={(f) => handleFile(2, f)}
                onClear={() => setImg2(null)}
              />
            </div>
            <div className="col-span-2 flex min-h-0 min-w-0 flex-col sm:col-span-1 sm:col-start-2 sm:row-span-2 sm:row-start-1">
              <ProofSheet img1={img1} img2={img2} />
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-2 shrink-0 text-xs text-center text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/40 rounded-lg px-3 py-1.5"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="mt-3 flex shrink-0 justify-center">
            <motion.button
              onClick={generatePDF}
              disabled={busy || anyConverting}
              whileHover={{
                scale: busy || anyConverting ? 1 : 1.04,
                boxShadow: "0 6px 28px rgba(22,163,74,0.5)",
              }}
              whileTap={{ scale: busy || anyConverting ? 1 : 0.96 }}
              className="font-mono text-xs tracking-widest uppercase bg-gradient-to-r from-[var(--brass-dark)] to-[var(--brass)] disabled:opacity-40 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl transition-colors w-full sm:w-auto"
            >
              {busy ? (
                <span className="inline-flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="inline-block w-3 h-3 border-2 border-white/40 border-t-white rounded-full"
                  />
                  Assembling…
                </span>
              ) : anyConverting ? (
                "Converting…"
              ) : (
                <span className="inline-flex items-center justify-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 3v12" />
                    <path d="m7 11 5 5 5-5" />
                    <path d="M5 20h14" />
                  </svg>
                  Export PDF
                </span>
              )}
            </motion.button>
          </div>
        </motion.div>

        <Footer />
      </div>
    </div>
  );
}
