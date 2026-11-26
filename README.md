# A4 Maker — Two Images, One Page PDF

> Drop two photos (NID front/back, passport pages, certificates, any ID-style scan) and get **one single-page PDF** with both images stacked neatly. Runs 100% in your browser — nothing is uploaded anywhere.

**Live:** <https://a4-doc.vercel.app/> · **Repo:** <https://github.com/Hafiz-Sakib/doc-a4> · **Author:** <https://hsakib.vercel.app/>

---

## কেন বানানো হয়েছে (Why this exists)

বাংলাদেশে এনআইডি বা পাসপোর্ট ফটোকপি/স্ক্যান করতে গেলে ক্যামেরা স্ক্যানার বা অন্য স্ক্যানার দিয়ে দুই পাশের ছবি যোগ করলে প্রায়ই পেজ অনেক বড় আসে, আর দুইটা ছবি একসাথে করতে গেলে সেটা **২ পেজে** ভেঙে যায়। এতে রেজোলিউশন নষ্ট হয়, প্রিন্ট খরচ বাড়ে, আর অনলাইন আবেদনে "এক পেজের PDF" দিতে সমস্যা হয়।

এই প্রজেক্টে দুইটা ইমেজ অ্যাড করলেই সেগুলো **একটাই পেজে** সুন্দরভাবে বসে যায় এবং একটা রিয়েল PDF হিসেবে ডাউনলোড হয়।

**In English:** scanner apps and camera scanners often produce oversized pages, and putting two ID images together tends to spill onto a second page. This tool places both images on **one page** at a controlled size and exports a real PDF, so you keep the image resolution and avoid a second sheet.

---

## Features

- **Two-slot upload** — click or drag & drop an image into each slot; replace or remove any time.
- **Formats:** JPG / JPEG, PNG, and **HEIC / HEIF** (iPhone photos are converted to JPEG in the browser).
- **Live proof-sheet preview** — a scaled page shows exactly where each image will land before you export.
- **Always one page** — images are placed at full text width; if the pair is too tall for one page, both are scaled down together (aspect ratio kept) so nothing is cut off or pushed to a second page.
- **Real PDF export** — built with `pdf-lib`; the original JPEG/PNG bytes are embedded, not re-compressed.
- **Day / Night mode** — animated switch with a circular reveal that grows from the toggle; your choice is remembered.
- **One screen, no scrolling** — the whole UI fits the viewport on PC, tablet and phone (see *Layout* below); safe-area aware on notched phones.
- **App icon** — a custom A4-sheet + two-photos icon used for the favicon (SVG + ICO + PNG), Apple touch icon and the PWA icons (normal + maskable).
- **Slim footer** — "Built with ❤️ by Mohammad Hafizur Rahman Sakib" credit (plus an on-device note on wider screens) linking to <https://hsakib.vercel.app/>.
- **Installable PWA** — named **A4 Maker** on the home screen; an **ইনস্টল** button next to the day/night toggle installs it on your phone or desktop; works offline after the first visit.
- **Bangla-first header** — the intro copy is in Bangla (Hind Siliguri font).
- **Private** — no server, no upload, no tracking.

---

## How to use

1. Open the app.
2. Add **Image 1** and **Image 2** (click a slot or drop a file on it).
3. Check the **proof sheet** preview.
4. Press **Export PDF** — `single_page_document.pdf` is downloaded.

Tip: crop each side of the document tightly before adding it, so the images come out as large as possible on the page.

---

## Page geometry

The layout was measured directly off a reference LaTeX document (default `article` class, no `geometry` package, one `\includegraphics[width=\textwidth]` per image with `\vspace{0.5cm}` between them).

| Property | Value |
| --- | --- |
| Page size | **US Letter, 612 × 792 pt** |
| Image width | 343.72 pt (LaTeX `\textwidth`) |
| Left / right margin | 134.14 pt each (centred) |
| Top offset | 124.8 pt |
| Gap between images | 15.17 pt (`0.5cm` as LaTeX renders it) |
| Shrink-to-fit margin | 48 pt top & bottom (only used when the pair is too tall) |

Image heights follow each image's own aspect ratio: `height = 343.72 × h / w`.

**Fit rule** (`computeLayout` in `src/App.jsx`): if `top + h1 + gap + h2` fits above the 48 pt bottom margin, the reference layout is used unchanged. Otherwise both images are scaled by the same factor so the pair fills the safe area, and are centred horizontally. The preview and the PDF use the same function, so they always match.

> Want true **A4** (595.28 × 841.89 pt) output? Change `PAGE_W` / `PAGE_H` (and the margins if you like) at the top of `src/App.jsx` — the rest derives from them.

---

## Layout (fits one screen)

- `App.jsx` root is `100dvh` with a flex column: top bar → heading → panel (`flex-1 min-h-0`) → footer. Nothing is taller than the viewport.
- **Wide screens (≥ 640 px):** the two upload slots are stacked on the left and the page preview sits on the right, mirroring how the images stack on the sheet.
- **Phones:** the two slots sit side by side on top, the page preview fills the space below, and **Export PDF** is full width.
- The preview sheet is sized with CSS container-query units (`cqh` / `cqw`), so it always takes the largest size that fits its cell while keeping the page ratio.
- Heading text scales with both viewport width **and** height (`.hero-title`, `.hero-sub` in `index.css`); on short screens the format chips (< 800 px tall) and the sub-heading (< 640 px tall) are hidden to make room.
- Only on very short windows (e.g. a phone in landscape, under ~512 px tall) does the page fall back to a normal scroll rather than crushing the UI. Adjust with `min-h-[32rem]` in `App.jsx`.

---

## Day / Night mode

- The toggle sits top-right. The page starts in **day mode**; only an explicit choice switches to night, and it is saved in `localStorage` (`a4-theme`).
- A tiny inline script in `index.html` applies the saved theme **before first paint**, so there is no flash on reload.
- Colours are CSS variables in `src/index.css`: `:root` is day, `:root.dark` is night (the original dark palette). `<meta name="theme-color">` follows the theme too.
- **Switch animation** (idea from the *motionBreaw* portfolio): with the View Transitions API the new theme grows as a circle out of the toggle (to night) or shrinks back into it (to day). Duration **1300 ms**, easing `cubic-bezier(.5, .05, .25, 1)`; the knob, sun/moon glyph and stars glide on the same curve.
- Fallbacks: browsers without View Transitions get a ~1 s colour cross-fade; users with `prefers-reduced-motion` get an instant switch.

Tune the timing in one place: `SWITCH_MS` in `src/theme.js`.

---

## Install as an app (PWA)

- **Android / Chrome / Edge:** tap **ইনস্টল** (top-right, beside the theme toggle) and confirm. The app lands on your home screen / app list and opens full-screen.
- **iPhone / iPad (Safari):** Apple has no install prompt, so the same button shows the steps: **Share → Add to Home Screen → Add**.
- The button hides itself once the app is installed (or when the browser cannot install it).
- **Offline:** `public/sw.js` caches the app shell and fonts on the first visit, so the app opens without internet. Pages are fetched fresh when online. Bump `VERSION` in `sw.js` to force devices to refresh their cache.
- **Manifest** (`public/manifest.webmanifest`): name / short name **A4 Maker**, Bangla description, `standalone` display, normal + **maskable** icons (`maskable-192x192.png`, `maskable-512x512.png`) so Android crops the icon cleanly.
- The service worker only registers in production builds (`npm run build` / `npm run preview`), not in `npm run dev`. PWA install needs HTTPS (Vercel provides it) or `localhost`.

---

## Tech stack

| Purpose | Library |
| --- | --- |
| UI | React 19 |
| Build tool | Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + CSS variables |
| Animation | Framer Motion |
| PDF generation | `pdf-lib` |
| HEIC/HEIF → JPEG | `heic2any` |
| Lint | oxlint |

---

## Project structure

```
doc-a4/
├─ public/                    # favicon.svg/.ico/.png, PWA icons (incl. maskable), manifest.webmanifest, sw.js
├─ scripts/
│  └─ generate-icons.py       # regenerates every icon (Pillow + numpy)
├─ src/
│  ├─ components/
│  │  ├─ ThemeToggle.jsx      # animated day/night switch
│  │  ├─ InstallButton.jsx    # PWA install button (native prompt / iOS steps)
│  │  └─ Footer.jsx           # slim footer with author link
│  ├─ App.jsx                 # slots, proof-sheet preview, layout fit, PDF export
│  ├─ theme.js                # theme state, persistence, view-transition logic
│  ├─ pwa.js                  # install-prompt capture + service-worker registration
│  ├─ index.css               # design tokens (day/night), animations, base styles
│  └─ main.jsx                # React entry
├─ index.html                 # meta, fonts, no-flash theme script
└─ vite.config.js
```

---

## Icons

All icons come from one design (navy→green gradient, white A4 sheet with two photo frames, gold "A4" badge).

- `public/favicon.svg` is hand-written SVG; the PNG/ICO files are produced by `python3 scripts/generate-icons.py`.
- `android-chrome-*` are the regular PWA icons, `maskable-*` have extra padding so Android's circle/squircle crop never cuts the artwork, `apple-touch-icon.png` is for iOS.

---

## Getting started

Requires Node.js 18+.

```bash
git clone https://github.com/Hafiz-Sakib/doc-a4.git
cd doc-a4
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

### Deploy

It is a static site — deploy `dist/` anywhere (Vercel, Netlify, GitHub Pages). On Vercel: import the repo, framework preset **Vite**, build command `npm run build`, output directory `dist`.

---

## How the export works

1. Each file is read as bytes and measured (`naturalWidth` / `naturalHeight`).
2. HEIC/HEIF files were already converted to JPEG when added, so every image is JPG or PNG at export time.
3. `computeLayout()` returns the x position, width, top offset and both heights.
4. `pdf-lib` creates a 612 × 792 pt page, embeds both images (`embedJpg` / `embedPng`) and draws them at the computed positions.
5. The PDF is saved to a Blob and downloaded through a temporary link — all in the browser.

---

## Notes & limitations

- Exactly **two** images per page, by design.
- Accepted inputs are JPG, PNG, HEIC and HEIF. Other formats (WebP, TIFF, PDF) are not supported.
- HEIC conversion happens locally and can take a moment for large photos; the slot shows a spinner meanwhile.
- Very large photos make larger PDFs, because the original image data is embedded as-is.
- Print at **100% / "actual size"** if you need the physical size to match the preview.

---

## Credits

Built by [Mohammad Hafizur Rahman Sakib](https://hsakib.vercel.app/). The day/night switching animation and timing, and the footer idea, are adapted from the motionBrew portfolio project.
