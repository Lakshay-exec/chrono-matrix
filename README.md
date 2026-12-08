# Chrono Matrix

> **Minimalist monochrome habit tracking & compounding discipline architecture.**
> Zero distractions. Zero paywalls. Mathematically compounded consistency.

## What's Inside
- **3D Interactive Hero**: Five smoked liquid-glass & metallic steel productivity objects (Book, Reverse Chronometer, Gimbal Hourglass with world-gravity sand & auto-flip, Dumbbell, Chess King) hanging on Rapier 3D physics chains.
- **Daily Work Palette Ticker**: Scroll-reactive marquee of daily non-negotiable habits.
- **Timeline → Statement FLIP & Daily Quote**: Interactive dark timeline with 5 custom animated productivity tiles that fly into the 3-line statement on scroll, paired with a daily-rotating discipline quote.
- **4-Pillar Workspace (`#workspace`)**:
  1. **Ritual Matrix** — 14-day habit grid, streaks, and instant toggle/delete.
  2. **1% Trajectory** — Interactive $(1.01)^n$ vs $(0.99)^n$ compounding curve.
  3. **Circadian Sleep** — Sleep duration & quality logger.
  4. **Discipline Tribunal** — Automated 2-day breach protocol & sanction verification.
- **Cloud Sync (Optional)**: Firebase Google Sign-In & Firestore `users/{uid}` sync (paste your `firebaseConfig` JSON in the **Sign Up** modal).

## Local Preview
Run any static server in this folder:
```bash
python -m http.server 4173
```
Then open `http://localhost:4173`.
