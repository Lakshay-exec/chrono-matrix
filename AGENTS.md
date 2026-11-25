# Chrono Matrix — Agent Context & Architecture Guide

See [CODEX.md](file:///c:/Users/kando/Downloads/NEW%20PROJECT/CODEX.md) for full instructions, motion design principles, and component directories.

## Quick Summary for AI Coding Agents:
1. **Never run `git push`** — The user reviews all work locally and will push later.
2. **Root commands:** `npm run dev` and `npm run build` work directly from this repository root.
3. **Core App Source:** Located under `matrix-productivity/src/`.
4. **Animation Standards:** Emil Kowalski motion principles (under 300ms, GPU-accelerated `transform` + `opacity` only, custom spring physics, no layout reflows).
5. **Aesthetics:** Luxury monochrome (`#08080a`), Apple Garamond display typography, glassmorphism micro-borders.
