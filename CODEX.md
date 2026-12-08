# Chrono Matrix — Codex & Agent Guide

> Minimalist, high-craft habit tracking & compounding discipline web app (`Lakshay-exec/chrono-matrix`, branch `main`).

## 1. Current Architecture (Single-File Static Build)
- **Entry**: `index.html` (zero build step; deploys directly on Vercel via `vercel.json`).
- **Libraries (CDN / Import Map)**:
  - `three@0.169.0` + `RoomEnvironment`, `RoundedBoxGeometry`
  - `@dimforge/rapier3d-compat@0.14.0` (`world.numSolverIterations = 16`)
  - `gsap@3.12.5` + `ScrollTrigger@3.12.5`
  - `firebase@11.0.1` (`firebase-app.js`, `firebase-auth.js`, `firebase-firestore.js` loaded dynamically)
- **Fonts**: Fontsource `.woff2` (`Inter Tight`, `Kaushan Script`, `Unbounded`, `Syncopate`, `Michroma`, `Archivo Black`).

## 2. Page Sections & Key Mechanics
1. **Loader & Fixed Header**:
   - Pre-paint inline `<script>` restores `chrono_theme` (`dark` / `light`) to avoid a white flash.
   - Left pill: `Chrono.` wordmark + live digital clock (`#hdr-clock`) + `Anim: ON/OFF` toggle (`window.__CHRONO_ANIM_ON`) + `Dark/Light` toggle (`window.__CHRONO_SET_3D_THEME`).
   - Right pill: `Sign Up` (or signed-in Gmail avatar + email chip) + `Enter Matrix`.
2. **Hero & 3D Physics Charms**:
   - Five smoked liquid-glass + metallic steel charms hanging individually from a horizontal suspension rod (`rodY = 3.15`):
     1. **Book** (`buildBook`): hinged covers + 6 turning pages; click/tap or hard flick opens to a random page spread.
     2. **Stopwatch** (`buildFocusStopwatch`): reverse anticlockwise hands (`secPivot`, `minPivot`).
     3. **Gimbal Hourglass** (`buildHourglass`): transparent non-reflective bulb, 220 falling black sand grains, world-gravity `THREE.Plane` clipping (`renderer.localClippingEnabled = true`), and continuous 180° X-axis flips (`24s` drain / `2s` flip).
     4. **Dumbbell** (`buildDumbbell`): heavier resistance (`density: 2.2`, `pushScale: 0.28`, `linkDensity: 12.0`, `ringDensity: 45.0`).
     5. **Chess King** (`buildChessKing`): 64-segment Staunton profile.
   - `instMesh.frustumCulled = false` is required so chains above `y = 2.0` are never culled.
3. **Daily Work Palette Ticker (`#ticker`)**:
   - Marquee of daily non-negotiable habits (`Deep Work · 90m`, `CODE & SHIP`, `STRENGTH`, etc.) with scroll-velocity boost.
4. **Timeline → Statement FLIP + Daily Quote (`#timeline`, `#statement-wrap`)**:
   - Dark timeline (`AM` / `PM`) with 5 custom canvas-animated productivity tiles, sweeping `#ff5512` playhead, and GSAP FLIP flight into the 5 inline sentence slots on scroll.
   - Daily quote below `#statement-wrap` rotates automatically by `dayOfYear % DAILY_QUOTES.length`.
5. **Interactive 4-Pillar Workspace (`#workspace`)**:
   - Local-first persistence under `localStorage` key `chrono_matrix_v2`, with optional bidirectional Firestore sync (`users/{uid}`) via `window.__CHRONO_PUSH_CLOUD` / `window.__CHRONO_APPLY_CLOUD`.
   - Pillars: **1. Ritual Matrix** (14-day grid, sticky Ritual column on mobile, add/delete), **2. 1% Trajectory** (SVG curve + legend), **3. Circadian Sleep** (logger + delete), **4. Discipline Tribunal** (2-day breach protocol + sanction unlock + reset).

## 3. Local Preview
Serve the folder with any static HTTP server (e.g., `npx serve .` or `python -m http.server 4173`) and open `http://localhost:4173`.
