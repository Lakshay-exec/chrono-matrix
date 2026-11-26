export type ChronoModuleId =
  | 'ritual-matrix'
  | 'compounding-curve'
  | 'circadian-sleep'
  | 'breach-tribunal'
  | 'daily-journal'
  | 'command-terminal'
  | 'offline-engine'
  | 'open-workspace';

export interface ModuleSlideSpec {
  code: string;
  label: string;
  caption: string;
  demoType:
    | 'matrix-grid'
    | 'matrix-streak'
    | 'matrix-filter'
    | 'matrix-launch'
    | 'curve-vector'
    | 'curve-simulator'
    | 'curve-asymmetry'
    | 'curve-horizon'
    | 'sleep-orbital'
    | 'sleep-stages'
    | 'sleep-presets'
    | 'sleep-debt'
    | 'tribunal-radar'
    | 'tribunal-lock'
    | 'tribunal-sanction'
    | 'tribunal-reset'
    | 'journal-entry'
    | 'journal-history'
    | 'terminal-hud'
    | 'offline-vault';
}

export interface ChronoModuleCaseStudy {
  id: ChronoModuleId;
  index: string;
  title: string;
  shortLabel: string;
  tag: string;
  year: string;
  clientLabel: string;
  engineLabel: string;
  ratioLabel: string;
  targetSectionId: 'section-matrix' | 'section-curve' | 'section-sleep' | 'section-accountability';
  /** Normalized grid position on the 18x9 3D refractive tile wall */
  wallCoord: { col: number; row: number; labelAlign?: 'left' | 'right' };
  /** RGB triad in 0..1 for the WebGL Volumetric Vortex Shader */
  vortexRgb: [number, number, number];
  accentHex: string;
  overviewStatement: string;
  overviewHighlight: string;
  disciplines: string;
  approachCopy: string;
  slides: ModuleSlideSpec[];
}

export const CHRONO_MODULES: ChronoModuleCaseStudy[] = [
  {
    id: 'ritual-matrix',
    index: '01',
    title: 'Ritual Matrix',
    shortLabel: 'RITUAL MATRIX',
    tag: 'EXECUTION ENGINE',
    year: '2026',
    clientLabel: 'Daily Protocols',
    engineLabel: '0ms IndexedDB',
    ratioLabel: '30D Grid',
    targetSectionId: 'section-matrix',
    wallCoord: { col: 3, row: 1, labelAlign: 'right' },
    vortexRgb: [0.06, 0.56, 0.68], // Deep Obsidian Cyan
    accentHex: '#22d3ee',
    overviewStatement:
      'A high-velocity monochrome grid engineered to eliminate hesitation between daily intention and verified execution.',
    overviewHighlight: 'monochrome grid engineered',
    disciplines: 'Zero-Latency Matrix\nSpring Check Physics',
    approachCopy:
      'Built on client-first IndexedDB state with immediate tactile feedback and harmonic Web Audio chimes. Every daily completion registers instantaneously without cloud spin or gamified confetti clutter—turning consistency into physical cadence across Week and Month lenses.',
    slides: [
      {
        code: '01',
        label: 'EXECUTION MATRIX',
        caption: 'Interactive 7-day & 30-day monochrome habit grid with instant toggle chimes.',
        demoType: 'matrix-grid',
      },
      {
        code: '02',
        label: 'STREAK VELOCITY',
        caption: 'Real-time consecutive chain calculation across active commitments.',
        demoType: 'matrix-streak',
      },
      {
        code: '03',
        label: 'DOMAIN OPTICS',
        caption: 'Instantaneous category isolation across Focus, Fitness, Code, and Mind.',
        demoType: 'matrix-filter',
      },
      {
        code: '04',
        label: 'LIVE WORKSPACE',
        caption: 'Launch directly into your persistent ritual table with local encryption.',
        demoType: 'matrix-launch',
      },
    ],
  },
  {
    id: 'compounding-curve',
    index: '02',
    title: 'Compounding Singularity',
    shortLabel: '1% COMPOUNDING CURVE',
    tag: 'MATHEMATICAL LAW',
    year: '37.78×',
    clientLabel: '(1.01)³⁶⁵ Law',
    engineLabel: 'Exponential Vector',
    ratioLabel: '+3,678%',
    targetSectionId: 'section-curve',
    wallCoord: { col: 7, row: 1, labelAlign: 'right' },
    vortexRgb: [0.04, 0.55, 0.36], // Deep Emerald Horizon
    accentHex: '#10b981',
    overviewStatement:
      'An exponential trajectory synthesizer mapping daily atomic discipline against mathematical decay across 365 days.',
    overviewHighlight: 'exponential trajectory synthesizer',
    disciplines: 'Differential Calculus\nInteractive Simulation',
    approachCopy:
      'Inspired by the mathematical divergence of 1.01³⁶⁵ = 37.78× versus 0.99³⁶⁵ = 0.03×. Features an interactive laser crosshair reticle, adjustable horizon windows (7D to 365D), and a live What-If discipline simulator revealing the exact compounding inflection point.',
    slides: [
      {
        code: '01',
        label: 'TRAJECTORY ORBIT',
        caption: 'Live SVG vector plotting your executed habits against ideal 1% growth.',
        demoType: 'curve-vector',
      },
      {
        code: '02',
        label: 'WHAT-IF SIMULATOR',
        caption: 'Scrub daily discipline from 0% to 100% to forecast annual divergence.',
        demoType: 'curve-simulator',
      },
      {
        code: '03',
        label: 'ASYMMETRY INDEX',
        caption: '37.78× sovereignty vs 0.03× entropy erosion over a full solar cycle.',
        demoType: 'curve-asymmetry',
      },
      {
        code: '04',
        label: 'HORIZON CALIBRATION',
        caption: 'Multi-scale time horizons across 7D, 14D, 30D, 90D, and 365D.',
        demoType: 'curve-horizon',
      },
    ],
  },
  {
    id: 'circadian-sleep',
    index: '03',
    title: 'Circadian Recovery',
    shortLabel: 'CIRCADIAN SLEEP',
    tag: 'BIOLOGICAL ARCH',
    year: '24H',
    clientLabel: 'Neural Restore',
    engineLabel: 'Circadian Clock',
    ratioLabel: '92% Eff.',
    targetSectionId: 'section-sleep',
    wallCoord: { col: 14, row: 1, labelAlign: 'left' },
    vortexRgb: [0.22, 0.28, 0.65], // Indigo Twilight Vortex
    accentHex: '#818cf8',
    overviewStatement:
      'A nocturnal architecture tracker quantifying deep core recovery, REM consolidation, and cumulative sleep debt.',
    overviewHighlight: 'nocturnal architecture tracker',
    disciplines: 'Biological Telemetry\nCircadian Scheduling',
    approachCopy:
      'High-output discipline collapses without neural consolidation. Chrono Matrix models nocturnal duration, efficiency ratios, and midday restorative naps with single-tap monastic protocols (8h Monastic, 7h Tactical, 9h Restore) completely free of wearable vendor lock-in.',
    slides: [
      {
        code: '01',
        label: '24H ORBITAL DIAL',
        caption: 'Interactive 24-hour circadian window visualizer tracking nocturnal consistency.',
        demoType: 'sleep-orbital',
      },
      {
        code: '02',
        label: 'STAGE ARCHITECTURE',
        caption: 'Core Deep, REM memory synthesis, and light phase efficiency balances.',
        demoType: 'sleep-stages',
      },
      {
        code: '03',
        label: 'MONASTIC PRESETS',
        caption: 'Instant 8h Monastic, 7h Tactical, and 9h Restore calibration modes.',
        demoType: 'sleep-presets',
      },
      {
        code: '04',
        label: 'DEBT EQUILIBRIUM',
        caption: 'Rolling 14-day recovery ledger keeping cognitive fatigue near zero.',
        demoType: 'sleep-debt',
      },
    ],
  },
  {
    id: 'breach-tribunal',
    index: '04',
    title: 'Breach Tribunal',
    shortLabel: 'BREACH TRIBUNAL',
    tag: 'SOVEREIGN LAW',
    year: '48H',
    clientLabel: 'Never Miss Twice',
    engineLabel: 'Sanction Lock',
    ratioLabel: '2-Day Rule',
    targetSectionId: 'section-accountability',
    wallCoord: { col: 4, row: 3, labelAlign: 'right' },
    vortexRgb: [0.64, 0.08, 0.14], // Deep Fabian Crimson Vortex!
    accentHex: '#f43f5e',
    overviewStatement:
      'An automated accountability enforcement system guaranteeing that a single lapse never cascades into systemic collapse.',
    overviewHighlight: 'accountability enforcement system',
    disciplines: '48-Hour Scanning\nRestitution Matrix',
    approachCopy:
      'Guided by one iron principle: never miss twice. Missing Day 1 emits a passive caution beacon; missing Day 2 triggers an immediate matrix lockdown requiring a verified stoic penalty—physically reinforcing personal accountability.',
    slides: [
      {
        code: '01',
        label: 'BREACH SCANNER',
        caption: 'Continuous midnight audit scanning for consecutive 48-hour misses.',
        demoType: 'tribunal-radar',
      },
      {
        code: '02',
        label: 'SANCTION LOCK',
        caption: 'Active strike state suspending streak progression until restitution.',
        demoType: 'tribunal-lock',
      },
      {
        code: '03',
        label: 'PENALTY LEDGER',
        caption: 'Assign and verify cold exposure, fasts, or physical restitution sets.',
        demoType: 'tribunal-sanction',
      },
      {
        code: '04',
        label: 'SOVEREIGN RESET',
        caption: 'Clean protocol amnesty or baseline recalibration when rebuilding.',
        demoType: 'tribunal-reset',
      },
    ],
  },
  {
    id: 'daily-journal',
    index: '05',
    title: 'Stoic Reflection',
    shortLabel: 'DAILY JOURNAL',
    tag: 'COGNITIVE LOG',
    year: 'LOCAL',
    clientLabel: 'Encrypted Vault',
    engineLabel: 'Markdown Store',
    ratioLabel: '1-Line Log',
    targetSectionId: 'section-matrix',
    wallCoord: { col: 9, row: 3, labelAlign: 'right' },
    vortexRgb: [0.58, 0.38, 0.06], // Warm Amber Obsidian
    accentHex: '#f59e0b',
    overviewStatement:
      'A frictionless evening debrief protocol capturing single-sentence victories, blockers, and mental state calibration.',
    overviewHighlight: 'evening debrief protocol',
    disciplines: 'Qualitative Telemetry\nPrivate Persistence',
    approachCopy:
      'Anchored directly atop the ritual grid, the Daily Reflection Bar distills verbose journaling into a crisp daily execution note synced privately to IndexedDB and Firebase when authenticated.',
    slides: [
      {
        code: '01',
        label: 'SINGLE-LINE BRIEF',
        caption: 'Low-friction evening debrief logged alongside daily ritual completion.',
        demoType: 'journal-entry',
      },
      {
        code: '02',
        label: 'TEMPORAL ARCHIVE',
        caption: 'Searchable chronology correlating habit adherence with clarity notes.',
        demoType: 'journal-history',
      },
      {
        code: '03',
        label: 'STREAK CORRELATION',
        caption: 'Cross-reference breach days against cognitive friction triggers.',
        demoType: 'matrix-streak',
      },
      {
        code: '04',
        label: 'LOCAL VAULT',
        caption: 'Complete ownership with instant client-side JSON export.',
        demoType: 'offline-vault',
      },
    ],
  },
  {
    id: 'command-terminal',
    index: '06',
    title: 'Command Terminal',
    shortLabel: 'COMMAND TERMINAL',
    tag: 'HUD NAVIGATION',
    year: '⌘K',
    clientLabel: 'Power Workflows',
    engineLabel: 'Zero-Mouse Ops',
    ratioLabel: 'Sub-10ms',
    targetSectionId: 'section-matrix',
    wallCoord: { col: 15, row: 4, labelAlign: 'left' },
    vortexRgb: [0.06, 0.45, 0.62],
    accentHex: '#38bdf8',
    overviewStatement:
      'A keyboard-first executive command palette orchestrating section jumps, layout shifts, and task creation in milliseconds.',
    overviewHighlight: 'keyboard-first executive command',
    disciplines: 'Hotkey Bindings\nHUD Ergonomics',
    approachCopy:
      'Pressing Ctrl+K or ⌘K summons the Chrono Terminal from anywhere inside the workspace—enabling instantaneous creation of habits, theme inversion, and direct navigation across acts without touching the pointer.',
    slides: [
      {
        code: '01',
        label: '⌘K PALETTE',
        caption: 'Instant fuzzy command dispatch across all four system pillars.',
        demoType: 'terminal-hud',
      },
      {
        code: '02',
        label: 'NUMERIC KEYS 1–4',
        caption: 'Switch between Matrix, Curve, Sleep, and Tribunal with single keys.',
        demoType: 'matrix-filter',
      },
      {
        code: '03',
        label: 'AUDIO SYNTHESIS',
        caption: 'Subtle mechanical click feedback mapped to terminal selection.',
        demoType: 'matrix-grid',
      },
      {
        code: '04',
        label: 'WORKSPACE LAUNCH',
        caption: 'Open the full application immediately in Online Sync or Guest Mode.',
        demoType: 'matrix-launch',
      },
    ],
  },
  {
    id: 'offline-engine',
    index: '07',
    title: 'Air-Gapped PWA',
    shortLabel: 'OFFLINE ENGINE',
    tag: 'ZERO TELEMETRY',
    year: 'PWA',
    clientLabel: 'Private Sovereignty',
    engineLabel: 'Client Storage',
    ratioLabel: '100% Free',
    targetSectionId: 'section-curve',
    wallCoord: { col: 3, row: 6, labelAlign: 'right' },
    vortexRgb: [0.14, 0.48, 0.44],
    accentHex: '#2dd4bf',
    overviewStatement:
      'Engineered to operate completely offline as an installable Progressive Web App with zero third-party ad networks or paywalls.',
    overviewHighlight: 'completely offline as an installable',
    disciplines: 'Client Persistence\nPortable Backups',
    approachCopy:
      'Your behavioral trajectory is intimate telemetry. Chrono Matrix executes natively inside your browser engine with zero server requirement, while offering optional encrypted Firebase cloud sync and one-click JSON export bundles.',
    slides: [
      {
        code: '01',
        label: 'LOCAL VAULT',
        caption: 'Zero latency read/write directly in client storage and JSON export.',
        demoType: 'offline-vault',
      },
      {
        code: '02',
        label: 'TRAJECTORY BENCH',
        caption: 'Offline calculation of compounding curves and sleep efficiency.',
        demoType: 'curve-vector',
      },
      {
        code: '03',
        label: 'ZERO TELEMETRY',
        caption: 'No analytics harvesting personal habits or sleep logs.',
        demoType: 'sleep-stages',
      },
      {
        code: '04',
        label: 'GUEST EXECUTION',
        caption: 'Enter immediately without sign-up friction.',
        demoType: 'matrix-launch',
      },
    ],
  },
  {
    id: 'open-workspace',
    index: '08',
    title: 'Launch Workspace',
    shortLabel: 'ENTER LIVE WORKSPACE',
    tag: 'SYSTEM RUNTIME',
    year: 'LIVE',
    clientLabel: 'Chrono Matrix OS',
    engineLabel: 'Full Dashboard',
    ratioLabel: 'Ready',
    targetSectionId: 'section-matrix',
    wallCoord: { col: 13, row: 7, labelAlign: 'left' },
    vortexRgb: [0.12, 0.52, 0.72],
    accentHex: '#22d3ee',
    overviewStatement:
      'Step directly into the operational Chrono Matrix workspace to manage habits, model your curve, log sleep, and satisfy the tribunal.',
    overviewHighlight: 'operational Chrono Matrix workspace',
    disciplines: 'Full-Stack App\nGuest or Cloud Sync',
    approachCopy:
      'Choose offline Guest Mode for instant local execution or authenticate via Google Sign-In to synchronize your matrix seamlessly across desktop and mobile devices.',
    slides: [
      {
        code: '01',
        label: 'WORKSPACE ENTRY',
        caption: 'Enter the full Chrono Matrix daily execution console immediately.',
        demoType: 'matrix-launch',
      },
      {
        code: '02',
        label: 'HABIT MATRIX',
        caption: 'Live 7-day & 30-day execution board with category filtering.',
        demoType: 'matrix-grid',
      },
      {
        code: '03',
        label: 'COMPOUNDING CURVE',
        caption: 'Real-time progress curve & What-If forecasting drawer.',
        demoType: 'curve-simulator',
      },
      {
        code: '04',
        label: 'BREACH GUARD',
        caption: 'Automated 48-hour accountability radar monitoring.',
        demoType: 'tribunal-radar',
      },
    ],
  },
];
