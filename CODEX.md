# Chrono Matrix — Codex CLI Developer Guide & Agent Instructions

This document provides system context, architectural guidelines, and animation principles for **Codex CLI** (and other coding agents) working in this repository.

---

## ⚠️ Critical Rule: Git Push Policy
> **DO NOT RUN `git push`!**  
> When the user asks you to improve animations, polish the UI, or add features:
> 1. Edit code locally.
> 2. Verify with `npm run build` (ensure zero TypeScript or Vite errors).
> 3. Leave the commits/changes local. The user will review and push manually or via Antigravity later.

---

## 1. Project Overview & Quick Start

Chrono Matrix is an air-gapped, minimalist monochrome habit tracking and compounding discipline architecture.

* **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons.
* **Working Directory:** You can run npm scripts directly from this root directory:
  * `npm run dev` — Starts Vite development server (`http://localhost:5173`)
  * `npm run build` — Type-checks and builds production bundle in `matrix-productivity/dist`
  * `npm run preview` — Previews production build (`http://localhost:4173`)
* **Source Root:** All application source code lives inside [`matrix-productivity/src/`](file:///c:/Users/kando/Downloads/NEW%20PROJECT/matrix-productivity/src/).

---

## 2. Architecture & Component Map

| Component | File Path | Description |
|---|---|---|
| **App Shell & Routing** | `matrix-productivity/src/App.tsx` | View state router (`landing`, `app`, `auth`, `download`, `privacy`, `terms`), keyboard listener (`1`-`4`), cloud sync. |
| **Scroll-Animated Landing** | `matrix-productivity/src/components/LandingHeroV2.tsx` | Aceternity-inspired scroll landing: kinetic blur typography, infinite ticker, live momentum gauge, 4-pillar sticky deck, lamp CTA. |
| **Celestial Radial Nav** | `matrix-productivity/src/components/RadialNav.tsx` | Floating glowing orb that fans out 4 celestial nodes with laser connector lines on click. |
| **Cosmic Background** | `matrix-productivity/src/components/CosmicBackground.tsx` | Real astronomical starfield (O, A, G, M spectral classes, JWST diffraction spikes) + morphing galaxies. Visible in dark and light modes. |
| **Navbar & Segmented Tabs** | `matrix-productivity/src/components/Navbar.tsx` | Sticky luxury nav with Linear/Raycast segmented module tabs, metrics capsule, theme toggle, and potato mode switch. |
| **Fluid Deck Viewport** | `matrix-productivity/src/components/FluidDeck.tsx` | 100% viewport container hosting the 4 core pillars with direction-aware slide physics. |
| **1. Ritual Matrix** | `matrix-productivity/src/components/MonthlyScheduler.tsx` | 30-day monochrome habit grid, 7-day week view, daily velocity telemetry ribbon, 1-tap checks. |
| **2. 1% Compounding Curve** | `matrix-productivity/src/components/ProductivityCurve.tsx` | Dynamic SVG vector curve plotting $(1.01)^{365} = 37.78\times$ atomic habit compounding. |
| **3. Circadian Sleep** | `matrix-productivity/src/components/SleepTracker.tsx` | Sleep latency & efficiency telemetry, stage architecture breakdown, manual calibration & Google Fit vote poll. |
| **4. Discipline Tribunal** | `matrix-productivity/src/components/PunishmentsWidget.tsx` | Automated 2-day breach enforcement locking missed rituals until a designated stoic sanction is served. |
| **Global Styles & CSS** | `matrix-productivity/src/index.css` | Custom keyframes (`border-beam`, `shimmerSweep`, `beaconPing`, `aurora-bg`), glass card effects, potato mode overrides. |

---

## 3. Animation & Design Engineering Standards (Emil Kowalski + Aceternity)

When improving animations or styling in this project, **strictly follow these rules**:

### A. GPU Acceleration Only
* **Allowed:** Animate `transform` (`scale`, `translate`, `rotate`) and `opacity` only.
* **Banned:** NEVER animate layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`). Animate `clip-path` or scale transforms instead.

### B. Timing & Easing (Emil Kowalski Rules)
* **Under 300ms Rule:** UI micro-interactions (buttons, toggles, popovers, tabs) must execute in **under 300ms**.
* **Spring Physics:**
  ```ts
  // Tactile button / tab press:
  { type: 'spring', stiffness: 500, damping: 30, mass: 0.8 }

  // Page / card transitions:
  { type: 'spring', stiffness: 300, damping: 25, mass: 1 }

  // Modal / popup entrance:
  { type: 'spring', stiffness: 400, damping: 20, mass: 0.6 }
  ```
* **Relative Translates:** Use percentage values (e.g. `translateY(-100%)`) rather than hardcoded pixel heights to guarantee responsiveness across devices.

### C. Continuous Scroll Flow (No Dead Zones)
* Do **not** create oversized multi-viewport sticky scroll containers (e.g. `300vh` or `280vh`) that fade content to `opacity: 0` before unpinning.
* Maintain a continuous, fluid storytelling layout where every scroll movement reveals or transforms meaningful UI.

### D. Dark Luxury Monochrome Aesthetic
* **Dark Background:** `#08080a` (never flat `#000000`).
* **Light Background:** `#fbfbfd` (never stark `#ffffff`).
* **Borders:** Thin specular lines: `border: 1px solid rgba(255, 255, 255, 0.08)`.
* **Accent Colors:** Use sparingly: Cyan (`#22d3ee`), Emerald (`#10b981`), Amber (`#f59e0b`), Rose (`#f43f5e`).
* **Typography:** Apple Garamond (editorial serif headlines), Helvetica (clean UI sans), Blacksword (signature accents), Monospace for numbers and telemetry.

### E. Accessibility & Potato Mode
* Always preserve `@media (prefers-reduced-motion: reduce)`.
* Support `potatoMode` (when active, intensive canvas particles, blurs, and continuous floating loops are turned off for low-power devices).

---

## 4. Verification Checklist Before Declaring Done

1. [ ] Did you test the build with `npm run build`? It must compile with 0 TypeScript errors.
2. [ ] Are transitions smooth at 60fps on both mobile and desktop?
3. [ ] Are all animations under 300ms (or justified scroll effects)?
4. [ ] Did you respect the Git Push policy? (Do **NOT** push to remote).
