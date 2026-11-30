<div align="center">

<img src="public/favicon.svg" alt="A4 Maker icon" width="96" height="96" />

# A4 Maker

### দুইটা ছবি, একটাই পেজ, একটাই PDF.
**Two images. One page. One PDF.**

NID-এর সামনে-পেছন, পাসপোর্টের পেজ, সার্টিফিকেট — যা-ই হোক, দুইটা ছবি দিন আর পান **একটাই পেজের PDF**।
সবকিছু চলে আপনার ব্রাউজারেই — কিছুই আপলোড হয় না।

<br />

[![Live Demo](https://img.shields.io/badge/Live-a4--doc.vercel.app-0ea5e9?style=for-the-badge&logo=vercel&logoColor=white)](https://a4-doc.vercel.app/)
[![Repo](https://img.shields.io/badge/GitHub-doc--a4-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Hafiz-Sakib/doc-a4)
[![Author](https://img.shields.io/badge/Author-hsakib.vercel.app-16a34a?style=for-the-badge)](https://hsakib.vercel.app/)

![React](https://img.shields.io/badge/React_19-20232a?style=flat-square&logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055ff?style=flat-square&logo=framer&logoColor=white)
![PWA](https://img.shields.io/badge/Installable-PWA-5a0fc8?style=flat-square&logo=pwa&logoColor=white)
![Privacy](https://img.shields.io/badge/No_upload-100%25_private-22c55e?style=flat-square)

</div>

---

## 📑 Table of Contents

- [কেন বানানো হয়েছে](#-কেন-বানানো-হয়েছে--why-this-exists)
- [Features](#-features)
- [কীভাবে ব্যবহার করবেন](#-কীভাবে-ব্যবহার-করবেন--how-to-use)
- [Page Geometry](#-page-geometry)
- [Responsive Layout](#-responsive-layout)
- [Day / Night Mode](#-day--night-mode)
- [PWA হিসেবে ইনস্টল](#-pwa-হিসেবে-ইনস্টল--install-as-an-app)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Icons](#-icons)
- [Getting Started](#-getting-started)
- [Export কীভাবে কাজ করে](#-export-কীভাবে-কাজ-করে--how-the-export-works)
- [Notes & Limitations](#-notes--limitations)
- [Credits](#-credits)

---

## 💡 কেন বানানো হয়েছে · Why this exists

বাংলাদেশে এনআইডি বা পাসপোর্ট ফটোকপি/স্ক্যান করতে গেলে স্ক্যানার দিয়ে দুই পাশের ছবি যোগ করলে প্রায়ই পেজ অনেক বড় আসে, আর দুইটা ছবি একসাথে করতে গেলে সেটা **২ পেজে** ভেঙে যায়। এতে রেজোলিউশন নষ্ট হয়, প্রিন্ট খরচ বাড়ে, আর অনলাইন আবেদনে "এক পেজের PDF" দিতে সমস্যা হয়।

**A4 Maker** দুইটা ছবি নিয়ে সেগুলোকে **একটাই পেজে** সুন্দরভাবে বসিয়ে দেয় এবং একটা রিয়েল PDF হিসেবে ডাউনলোড করার সুযোগ দেয়।

> **In English:** Scanner apps often produce oversized pages, and putting two ID images together tends to spill onto a second page. This tool places both images on **one page** at a controlled size and exports a real PDF, so you keep the image resolution and avoid a second sheet.

---

## ✨ Features

| | Feature | Details |
| :-: | --- | --- |
| 🖼️ | **Two-slot upload** | Click বা drag & drop করুন প্রতিটি slot-এ; যেকোনো সময় replace বা remove করা যায়। |
| 📂 | **Formats** | JPG / JPEG, PNG, এবং **HEIC / HEIF** (iPhone-এর ছবি ব্রাউজারেই JPEG-এ convert হয়)। |
| 👀 | **Live proof-sheet preview** | Export-এর আগেই দেখুন কোন ছবি পেজের কোথায় বসবে। |
| 📄 | **Always one page** | ছবি পুরো text-width-এ বসে। দুইটা মিলে বেশি লম্বা হলে aspect ratio ঠিক রেখে দুটোকেই একসাথে ছোট করা হয়, কিছুই কাটা পড়ে না। |
| 🧾 | **Real PDF export** | `pdf-lib` দিয়ে তৈরি; আসল JPEG/PNG bytes embed হয়, নতুন করে compress হয় না। |
| 🌗 | **Day / Night mode** | Toggle থেকে circular reveal animation; আপনার পছন্দ মনে রাখে। |
| 📱 | **One screen, no scrolling** | PC, tablet, phone — পুরো UI এক viewport-এ আঁটে; notched phone-এর safe-area মেনে চলে। |
| 🎨 | **Custom app icon** | A4 শিট + দুইটা ছবির icon — favicon (SVG + ICO + PNG), Apple touch icon, PWA icon (normal + maskable)। |
| 📲 | **Installable PWA** | Home screen-এ নাম **A4 Maker**; **ইনস্টল** বাটন; প্রথম visit-এর পর offline-এও চলে। |
| 🇧🇩 | **Bangla-first header** | Intro copy বাংলায় (Hind Siliguri font)। |
| 🔒 | **Private** | No server, no upload, no tracking. |
| 💚 | **Slim footer** | "Built with ❤️ by Mohammad Hafizur Rahman Sakib" credit, <https://hsakib.vercel.app/>-এ link করা। |

---

## 🚀 কীভাবে ব্যবহার করবেন · How to use

1. **App খুলুন** → <https://a4-doc.vercel.app/>
2. **Image 1** আর **Image 2** যোগ করুন (slot-এ click করুন বা file drop করুন)।
3. **Proof sheet** preview দেখে নিন।
4. **Export PDF** চাপুন → `single_page_document.pdf` ডাউনলোড হবে।

> 💡 **Tip:** ছবি যোগ করার আগে ডকুমেন্টের প্রতিটি পাশ ভালোভাবে crop করে নিন, তাহলে পেজে ছবি যতটা সম্ভব বড় আসবে।

---

## 📐 Page Geometry

Layout মাপা হয়েছে একটি reference LaTeX document থেকে (default `article` class, কোনো `geometry` package নেই, প্রতি ছবির জন্য `\includegraphics[width=\textwidth]`, দুই ছবির মাঝে `\vspace{0.5cm}`)।

| Property | Value |
| --- | --- |
| Page size | **US Letter, 612 × 792 pt** |
| Image width | 343.72 pt (LaTeX `\textwidth`) |
| Left / right margin | 134.14 pt each (centred) |
| Top offset | 124.8 pt |
| Gap between images | 15.17 pt (`0.5cm` as LaTeX renders it) |
| Shrink-to-fit margin | 48 pt top & bottom (only when the pair is too tall) |

প্রতিটি ছবির উচ্চতা তার নিজের aspect ratio অনুযায়ী হয়: `height = 343.72 × h / w`

<details>
<summary><b>🧮 Fit rule (computeLayout)</b></summary>

<br />

`src/App.jsx`-এর `computeLayout`:

- যদি `top + h1 + gap + h2` নিচের 48 pt margin-এর উপরে আঁটে, তাহলে reference layout অপরিবর্তিত থাকে।
- না আঁটলে দুই ছবিকেই **একই factor-এ** ছোট করা হয় যাতে জোড়াটা safe area ভরে ফেলে, এবং horizontally centre করা হয়।
- Preview আর PDF **একই function** ব্যবহার করে, তাই দুটো সবসময় মিলে যায়।

</details>

<details>
<summary><b>📏 সত্যিকারের A4 চান?</b></summary>

<br />

`src/App.jsx`-এর উপরে `PAGE_W` / `PAGE_H` বদলে দিন (**A4 = 595.28 × 841.89 pt**), দরকার হলে margin-ও। বাকি সবকিছু এগুলো থেকেই হিসাব হয়।

</details>

---

## 🖥️ Responsive Layout

পুরো UI সবসময় এক screen-এ আঁটে।

- `App.jsx`-এর root হলো `100dvh` flex column: top bar → heading → panel (`flex-1 min-h-0`) → footer। কোনো কিছুই viewport-এর চেয়ে লম্বা নয়।
- **Wide screens (≥ 640 px):** দুইটা upload slot বাঁ দিকে stack করা, page preview ডান দিকে — ঠিক যেমন ছবিগুলো শিটে stack হয়।
- **Phones:** দুইটা slot উপরে পাশাপাশি, নিচের জায়গায় page preview, আর **Export PDF** পুরো প্রস্থে।
- Preview sheet-এর size CSS container-query unit (`cqh` / `cqw`) দিয়ে, তাই page ratio ঠিক রেখে সবচেয়ে বড় যে size আঁটে সেটাই নেয়।
- Heading-এর text viewport-এর width **ও** height দুটো অনুযায়ীই scale করে (`index.css`-এ `.hero-title`, `.hero-sub`)। ছোট screen-এ জায়গা বাঁচাতে format chip (উচ্চতা < 800 px) আর sub-heading (উচ্চতা < 640 px) লুকিয়ে যায়।
- শুধু খুব ছোট window-তে (যেমন landscape phone, ~512 px-এর কম) UI চেপে না দিয়ে normal scroll-এ ফিরে যায়। `App.jsx`-এর `min-h-[32rem]` দিয়ে বদলানো যায়।

---

## 🌗 Day / Night Mode

- Toggle থাকে উপরে ডানে। Page শুরু হয় **day mode**-এ; আপনি নিজে বদলালে তবেই night হয়, আর পছন্দটা `localStorage`-এ (`a4-theme`) সেভ থাকে।
- `index.html`-এর ছোট inline script **প্রথম paint-এর আগেই** saved theme বসিয়ে দেয়, তাই reload-এ কোনো flash হয় না।
- Colour গুলো `src/index.css`-এ CSS variable: `:root` = day, `:root.dark` = night। `<meta name="theme-color">`-ও theme-এর সাথে বদলায়।

### 🎬 Switch animation

*motionBrew* portfolio-র idea থেকে নেওয়া। View Transitions API দিয়ে নতুন theme toggle থেকে একটা বৃত্তের মতো বড় হয় (night-এ যেতে) বা toggle-এ ফিরে সংকুচিত হয় (day-তে ফিরতে)।

| Setting | Value |
| --- | --- |
| Duration | **1300 ms** |
| Easing | `cubic-bezier(.5, .05, .25, 1)` |
| Synced elements | knob, sun/moon glyph, stars (একই curve-এ) |

**Fallbacks**

| Situation | Behaviour |
| --- | --- |
| View Transitions নেই | ~1 s colour cross-fade |
| `prefers-reduced-motion` | Instant switch |

> ⏱️ Timing বদলাতে চাইলে একটাই জায়গা: `src/theme.js`-এর `SWITCH_MS`।

---

## 📲 PWA হিসেবে ইনস্টল · Install as an app

| Platform | How |
| --- | --- |
| **Android / Chrome / Edge** | উপরে ডানে theme toggle-এর পাশে **ইনস্টল** চাপুন এবং confirm করুন। App home screen / app list-এ যাবে, full-screen-এ খুলবে। |
| **iPhone / iPad (Safari)** | Apple-এর install prompt নেই, তাই একই বাটন ধাপ দেখায়: **Share → Add to Home Screen → Add** |

- App ইনস্টল হয়ে গেলে (বা browser install করতে না পারলে) বাটন নিজেই লুকিয়ে যায়।
- **Offline:** `public/sw.js` প্রথম visit-এ app shell আর font cache করে, তাই internet ছাড়াও app খোলে। Online থাকলে page fresh আসে। Device-এ cache refresh করাতে চাইলে `sw.js`-এর `VERSION` বাড়ান।
- **Manifest** (`public/manifest.webmanifest`): name / short name **A4 Maker**, বাংলা description, `standalone` display, normal + **maskable** icon (`maskable-192x192.png`, `maskable-512x512.png`) যাতে Android icon সুন্দরভাবে crop করে।
- Service worker শুধু production build-এ (`npm run build` / `npm run preview`) register হয়, `npm run dev`-এ নয়। PWA install-এর জন্য HTTPS (Vercel দেয়) বা `localhost` লাগে।

---

## 🧰 Tech Stack

| Purpose | Library |
| --- | --- |
| UI | **React 19** |
| Build tool | **Vite** |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) + CSS variables |
| Animation | **Framer Motion** |
| PDF generation | **`pdf-lib`** |
| HEIC/HEIF → JPEG | **`heic2any`** |
| Lint | **oxlint** |

---

## 🗂️ Project Structure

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

## 🎨 Icons

সব icon একই design থেকে: navy → green gradient, সাদা A4 শিটে দুইটা photo frame, আর সোনালি "A4" badge।

- `public/favicon.svg` হাতে লেখা SVG; PNG/ICO ফাইলগুলো তৈরি হয় `python3 scripts/generate-icons.py` দিয়ে।
- `android-chrome-*` হলো regular PWA icon, `maskable-*`-এ বাড়তি padding আছে যাতে Android-এর circle/squircle crop-এ artwork না কাটে, আর `apple-touch-icon.png` iOS-এর জন্য।

---

## 🏁 Getting Started

> Requires **Node.js 18+**

```bash
git clone https://github.com/Hafiz-Sakib/doc-a4.git
cd doc-a4
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server চালু করে |
| `npm run build` | `dist/`-এ production build |
| `npm run preview` | Production build locally চালায় |
| `npm run lint` | oxlint চালায় |

### ☁️ Deploy

এটা একটা static site — `dist/` যেকোনো জায়গায় deploy করা যায় (Vercel, Netlify, GitHub Pages)।

**Vercel-এ:** repo import করুন → framework preset **Vite** → build command `npm run build` → output directory `dist`।

---

## ⚙️ Export কীভাবে কাজ করে · How the export works

```text
 ① Read bytes + measure  →  ② HEIC already → JPEG  →  ③ computeLayout()
                                                              │
 ⑤ Blob → temp link → download  ←  ④ pdf-lib: 612×792 page, embed & draw
```

1. প্রতিটি ফাইল bytes হিসেবে পড়া হয় এবং মাপা হয় (`naturalWidth` / `naturalHeight`)।
2. HEIC/HEIF ফাইল যোগ করার সময়ই JPEG-এ convert হয়ে গেছে, তাই export-এর সময় সব ছবি JPG বা PNG।
3. `computeLayout()` x position, width, top offset আর দুই ছবির উচ্চতা ফেরত দেয়।
4. `pdf-lib` একটা 612 × 792 pt page বানায়, দুই ছবি embed করে (`embedJpg` / `embedPng`) এবং হিসাব করা জায়গায় আঁকে।
5. PDF একটা Blob-এ save হয় এবং temporary link দিয়ে download হয় — সবকিছু browser-এই।

---

## ⚠️ Notes & Limitations

- ডিজাইনের কারণেই ঠিক **দুইটা** ছবি প্রতি পেজে।
- শুধু JPG, PNG, HEIC, HEIF চলে। অন্য format (WebP, TIFF, PDF) supported নয়।
- HEIC convert locally হয় এবং বড় ছবিতে একটু সময় লাগতে পারে; তখন slot-এ spinner দেখায়।
- খুব বড় ছবি দিলে PDF-ও বড় হয়, কারণ আসল image data যেমন আছে তেমনই embed হয়।
- Physical size preview-এর সাথে মেলাতে চাইলে **100% / "actual size"**-এ print করুন।

---

## 🙌 Credits

Built with ❤️ by [**Mohammad Hafizur Rahman Sakib**](https://hsakib.vercel.app/).

Day/night switching animation, timing এবং footer idea [*motionBrew*](https://hsakib.vercel.app/) portfolio project থেকে adapted।

<div align="center">

<br />

**⭐ কাজে লাগলে repo-তে একটা star দিয়ে যান!**

</div>
