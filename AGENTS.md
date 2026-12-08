# Chrono Matrix — Agent Guidelines

Read `CODEX.md` for full architecture details.

- **Single-file app**: All markup, styles, 3D physics, animations, workspace logic, and Firebase integration currently live in `index.html`.
- **Keep mobile (`<= 820px`) clean**: Maintain the 2×2 `.ws-tabs` grid, sticky first column in `.ws-table`, and `z = 5.2` portrait camera framing.
- **GitHub / Vercel**: Remote repo is `https://github.com/Lakshay-exec/chrono-matrix` (`main` branch). Static `index.html` deploys directly on Vercel without a build step.
