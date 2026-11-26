import React, { useState, useRef, useEffect } from 'react';
import { RadialNav } from './RadialNav';
import { LettraKineticPlayground } from './LettraKineticPlayground';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  useInView,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import {
  ArrowRight,
  HardDrive,
  Check,
  X,
  ChevronDown,
  Flame,
  TrendingUp,
  Sparkles,
  Lock,
  Activity,
  Layers,
  Clock,
} from 'lucide-react';

// ─── Props ────────────────────────────────────────────────────────────────────
interface LandingHeroProps {
  onGetStarted: () => void;
  onExploreOffline: () => void;
  isLight: boolean;
  onRealmChange?: (realm: string) => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

// ─── Free MotionSites Hero Loop ───────────────────────────────────────────────
// "Circuit Glow" (ID #8): Silver fine technical lines on pure black.
const MOTIONSITES_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_084718_72a17915-4964-4059-afcd-22d59399b72e.mp4';

// ─── Live UTC Countdown & Clock ───────────────────────────────────────────────
const LiveExecutionClock: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = (n: number) => String(n).padStart(2, '0');
  const h = p(now.getUTCHours());
  const m = p(now.getUTCMinutes());
  const s = p(now.getUTCSeconds());

  // Time remaining until 00:00:00 UTC (Tribunal Audit)
  const remainingHours = 23 - now.getUTCHours();
  const remainingMins = 59 - now.getUTCMinutes();
  const remainingSecs = 59 - now.getUTCSeconds();

  return (
    <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tabular-nums opacity-60">
      <span className="flex items-center gap-1">
        <Clock className="w-3 h-3 text-cyan-400" />
        <span>{h}:{m}:{s} UTC</span>
      </span>
      <span className="opacity-30">·</span>
      <span className="text-amber-400/80 hidden sm:inline">
        Audit in {p(remainingHours)}:{p(remainingMins)}:{p(remainingSecs)}
      </span>
    </div>
  );
};

// ─── Scroll Progress Bar ──────────────────────────────────────────────────────
const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-[100] h-[2px] bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 origin-left"
      style={{ scaleX }}
    />
  );
};

// ─── Blur-Rise Text Reveal ───────────────────────────────────────────────────
interface BlurRevealProps {
  text: string;
  className?: string;
  delay?: number;
  splitBy?: 'char' | 'word';
}
const BlurReveal: React.FC<BlurRevealProps> = ({
  text,
  className = '',
  delay = 0,
  splitBy = 'char',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px -10% 0px' });
  const tokens = splitBy === 'word' ? text.split(' ') : text.split('');
  return (
    <span ref={ref} className={`inline ${className}`}>
      {tokens.map((tk, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
          animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
          transition={{
            duration: 0.8,
            delay: delay + i * (splitBy === 'word' ? 0.06 : 0.025),
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {tk === ' ' ? '\u00A0' : tk}
          {splitBy === 'word' && i < tokens.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
};

// ─── Animated CountUp ─────────────────────────────────────────────────────────
interface CountUpProps {
  to: number;
  suffix?: string;
  decimals?: number;
  duration?: number;
}
const CountUp: React.FC<CountUpProps> = ({ to, suffix = '', decimals = 0, duration = 1.6 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(parseFloat((eased * to).toFixed(decimals)));
      if (p < 1) requestAnimationFrame(tick);
      else setVal(to);
    };
    requestAnimationFrame(tick);
  }, [inView, to, duration, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}{suffix}
    </span>
  );
};

// ─── MotionSites Signature Manifesto Word-by-Word Scroll Reveal ──────────────
const MANIFESTO_WORDS = [
  'We', 'believe', 'unyielding', 'discipline', 'is', 'forged', 'through',
  'mathematical', 'compounding,', 'not', 'fleeting', 'motivation.',
  'Every', 'ritual', 'is', 'a', 'deliberate', 'apparatus', 'engineered', 'to',
  'conquer', 'entropy,', 'compound', 'atomic', 'momentum,', 'and', 'secure',
  'relentless', 'personal', 'sovereignty.'
];

const ManifestoWordSpan: React.FC<{
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}> = ({ word, index, total, progress }) => {
  const start = (index / total) * 0.85;
  const end = Math.min(1, start + 0.14);
  const opacity = useTransform(progress, [start - 0.04, start, end], [0.18, 0.22, 1]);
  const color = useTransform(progress, [start - 0.04, start, end], ['#52525b', '#71717a', '#ffffff']);
  const isKeyWord = ['discipline', 'mathematical', 'compounding,', 'entropy,', 'momentum,', 'sovereignty.'].includes(word);

  return (
    <motion.span
      style={{ opacity, color }}
      className={`inline-block mr-[0.32em] tracking-tight ${isKeyWord ? 'font-semibold' : 'font-normal'}`}
    >
      {word}
    </motion.span>
  );
};

const MotionSitesManifesto: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.82', 'end 0.35'],
  });

  return (
    <section ref={containerRef} className="py-24 sm:py-36 px-6 sm:px-12 relative overflow-hidden border-t border-white/[0.08] bg-[#060608]">
      <div className="max-w-4xl mx-auto text-left space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-white/10 text-[9px] font-mono tracking-[0.25em] opacity-70 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 beacon-pulse" />
          <span>THE CHRONO MANIFESTO</span>
        </div>

        <p className="text-2xl sm:text-4xl md:text-5xl font-sans-app leading-[1.25] tracking-[-0.03em] select-none">
          {MANIFESTO_WORDS.map((w, i) => (
            <ManifestoWordSpan
              key={i}
              word={w}
              index={i}
              total={MANIFESTO_WORDS.length}
              progress={scrollYProgress}
            />
          ))}
        </p>

        <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono opacity-50">
          <span className="font-serif-app italic text-sm sm:text-base opacity-90">
            Rooted in atomic exponential laws: (1.01)³⁶⁵ = 37.78× vs (0.99)³⁶⁵ = 0.03×.
          </span>
          <span className="text-[10px] tracking-widest uppercase">
            PROTOCOL ZERO · ENFORCED LOCALLY
          </span>
        </div>
      </div>
    </section>
  );
};

// ─── Momentum Gauge SVG ───────────────────────────────────────────────────────
const MomentumGauge: React.FC<{ percent: number }> = ({ percent }) => {
  const p = Math.max(0, Math.min(1, percent / 100));
  const value = (1 + 36.78 * p).toFixed(2);
  const totalSweep = 220;
  const startAngleDeg = 160;
  const endAngleDeg = startAngleDeg + totalSweep * p;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const cx = 100, cy = 100, r = 72;

  const arcPath = (fromDeg: number, toDeg: number) => {
    const sx = cx + r * Math.cos(toRad(fromDeg));
    const sy = cy + r * Math.sin(toRad(fromDeg));
    const ex = cx + r * Math.cos(toRad(toDeg));
    const ey = cy + r * Math.sin(toRad(toDeg));
    const large = toDeg - fromDeg > 180 ? 1 : 0;
    return `M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`;
  };

  const needleAngle = startAngleDeg + totalSweep * p;
  const nx = cx + 56 * Math.cos(toRad(needleAngle));
  const ny = cy + 56 * Math.sin(toRad(needleAngle));

  return (
    <svg viewBox="0 0 200 160" className="w-40 sm:w-48 mx-auto" aria-label={`Momentum ${value}×`}>
      <path
        d={arcPath(startAngleDeg, startAngleDeg + totalSweep)}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {p > 0.01 && (
        <path
          d={arcPath(startAngleDeg, endAngleDeg)}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.5))' }}
        />
      )}
      <line
        x1={cx}
        y1={cy}
        x2={nx}
        y2={ny}
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={5} fill="white" fillOpacity="0.9" />
      <text
        x={cx}
        y={cy + 36}
        textAnchor="middle"
        fontSize="18"
        fontWeight="bold"
        fill="#22d3ee"
        fontFamily="monospace"
      >
        {value}×
      </text>
      <text
        x={cx}
        y={cy - 82}
        textAnchor="middle"
        fontSize="7"
        fill="white"
        fillOpacity="0.3"
        fontFamily="monospace"
        letterSpacing="3"
      >
        MOMENTUM COEFFICIENT
      </text>
    </svg>
  );
};

// ─── Infinite Horizontal Ticker ───────────────────────────────────────────────
const TICKER_ITEMS = [
  '1% COMPOUNDING', '37.78× ANNUAL TRAJECTORY', '0ms OFFLINE LATENCY',
  '100% FREE FOREVER', '2-DAY BREACH TRIBUNAL', 'CIRCADIAN RECOVERY',
  'AIR-GAPPED PWA', 'LOCAL-FIRST ARCHITECTURE', 'ZERO TELEMETRY',
  'MATHEMATICAL DISCIPLINE', 'MONOCHROME RIGOR',
];

const InfiniteTicker: React.FC = () => {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="ticker-wrapper overflow-hidden relative select-none py-2.5 border-y border-white/[0.06]">
      <div className="ticker-fade-left absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none" />
      <div className="ticker-fade-right absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none" />
      <motion.div
        className="inline-flex gap-0"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 25, ease: 'linear', repeat: Infinity }}
        style={{ width: 'max-content' }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="text-[10px] font-mono tracking-[0.25em] opacity-40 uppercase whitespace-nowrap px-8">
            {item}
            <span className="opacity-25 ml-8">·</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
};

// ─── Lamp Effect (Volumetric Lighting) ────────────────────────────────────────
const LampEffect: React.FC = () => (
  <div className="absolute inset-0 flex flex-col items-center pointer-events-none overflow-hidden" aria-hidden>
    <motion.div
      initial={{ width: '6rem', opacity: 0.4 }}
      animate={{ width: '32rem', opacity: 1 }}
      transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-0 h-px"
      style={{ background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.7), transparent)' }}
    />
    <div
      className="absolute top-0 left-1/2 -translate-x-1/2 w-px"
      style={{
        height: '45%',
        background: 'linear-gradient(to bottom, rgba(34,211,238,0.5) 0%, transparent 100%)',
        filter: 'blur(1.5px)',
      }}
    />
    <div
      className="absolute top-0 left-1/2 -translate-x-1/2"
      style={{
        width: '44rem',
        height: '20rem',
        background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(34,211,238,0.14) 0%, transparent 70%)',
        filter: 'blur(36px)',
      }}
    />
  </div>
);

// ─── Architectural Pillars Data ───────────────────────────────────────────────
const PILLARS = [
  {
    id: 'matrix',
    num: '01',
    tag: 'DAILY EXECUTION ENGINE',
    title: 'The 30-Day Ritual Matrix',
    desc: 'High-contrast monochrome habit grid. One-tap execution with zero friction, zero loading delay, and instantaneous local streak calculation.',
    color: 'from-cyan-500/15 to-blue-500/5',
    accentColor: 'text-cyan-400',
    badgeColor: 'border-cyan-500/30 text-cyan-300',
    glowColor: 'rgba(34,211,238,0.12)',
    component: (
      <div className="space-y-3 font-mono text-xs mt-2">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold text-white">Deep Focus Sprint</span>
          </div>
          <span className="text-[10px] opacity-60">Target: 90m Daily</span>
        </div>
        <div className="flex items-center justify-between gap-1 sm:gap-2">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] opacity-40">{day}</span>
              <div
                className={`w-full aspect-square max-w-[36px] rounded-lg flex items-center justify-center transition-all ${
                  i < 6
                    ? 'bg-white text-black font-bold shadow-md shadow-white/10'
                    : 'border border-dashed border-white/20 text-white/30'
                }`}
              >
                {i < 6 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '·'}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-[11px] opacity-75 pt-1">
          <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
            <Flame className="w-3.5 h-3.5 fill-amber-400" /> 14-Day Streak
          </span>
          <span className="text-emerald-400 font-semibold">85.7% Velocity</span>
        </div>
      </div>
    ),
  },
  {
    id: 'curve',
    num: '02',
    tag: 'MATHEMATICAL MOMENTUM',
    title: 'The 1% Compounding Trajectory',
    desc: 'Watch atomic habit compounding unfold in real time. Calculated via differential habit weightings: (1.01)³⁶⁵ = 37.78× vs (0.99)³⁶⁵ = 0.03×.',
    color: 'from-emerald-500/15 to-teal-500/5',
    accentColor: 'text-emerald-400',
    badgeColor: 'border-emerald-500/30 text-emerald-300',
    glowColor: 'rgba(16,185,129,0.12)',
    component: (
      <div className="relative h-32 w-full rounded-xl bg-white/[0.02] border border-white/10 p-3 overflow-hidden font-mono text-xs">
        <div className="flex items-center justify-between text-[10px] opacity-50">
          <span>Day 1 (1.00×)</span>
          <span className="text-emerald-400 font-bold">Day 365 (37.78×)</span>
        </div>
        <svg className="absolute inset-0 w-full h-full p-2 overflow-visible" preserveAspectRatio="none" viewBox="0 0 300 100">
          <defs>
            <linearGradient id="cgPillar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M 10 85 Q 120 80, 200 45 T 290 12 L 290 95 L 10 95 Z" fill="url(#cgPillar)" />
          <path d="M 10 85 Q 120 80, 200 45 T 290 12" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="290" cy="12" r="4" fill="#10b981" className="animate-ping opacity-75" />
          <circle cx="290" cy="12" r="3" fill="#ffffff" />
        </svg>
        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
          <TrendingUp className="w-3.5 h-3.5" /> +3,678% Compounded Gain
        </div>
      </div>
    ),
  },
  {
    id: 'tribunal',
    num: '03',
    tag: 'DISCIPLINARY SANCTION',
    title: 'Automated 2-Day Breach Tribunal',
    desc: 'Never miss twice. If you miss a commitment two days in a row, the tribunal locks your matrix until you serve a designated stoic sanction.',
    color: 'from-rose-500/15 to-orange-500/5',
    accentColor: 'text-rose-400',
    badgeColor: 'border-rose-500/30 text-rose-300',
    glowColor: 'rgba(244,63,94,0.12)',
    component: (
      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-2 font-mono text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-400 font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>SANCTION MANDATE ACTIVE</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-semibold">BREACH II</span>
        </div>
        <p className="text-[11px] opacity-80 leading-relaxed italic text-rose-100">
          "Morning Cardio missed for 48 consecutive hours. Matrix ritual frozen."
        </p>
        <div className="flex items-center justify-between pt-1 border-t border-rose-500/20 text-[10px]">
          <span className="opacity-70">Sanction: 45m Digital Blackout + 30 Burpees</span>
          <span className="text-rose-400 font-semibold">Serve to Unlock →</span>
        </div>
      </div>
    ),
  },
  {
    id: 'sleep',
    num: '04',
    tag: 'CIRCADIAN TELEMETRY',
    title: 'Circadian Sleep & Recovery Engine',
    desc: 'Precision sleep latency and circadian alignment tracking. Correlative telemetry linking sleep architecture to habit execution velocity.',
    color: 'from-indigo-500/15 to-purple-500/5',
    accentColor: 'text-indigo-400',
    badgeColor: 'border-indigo-500/30 text-indigo-300',
    glowColor: 'rgba(129,140,248,0.12)',
    component: (
      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-2 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="opacity-60">23:15 — 07:05</span>
          <span className="text-indigo-400 font-bold">7h 50m (96% Efficiency)</span>
        </div>
        <div className="w-full h-3 rounded-full bg-white/10 flex overflow-hidden">
          <div className="h-full bg-indigo-500 w-[22%]" />
          <div className="h-full bg-blue-400 w-[53%]" />
          <div className="h-full bg-purple-400 w-[25%]" />
        </div>
        <div className="flex justify-between text-[10px] opacity-50">
          <span>Deep: 1h 44m</span>
          <span>Core: 4h 08m</span>
          <span>REM: 1h 58m</span>
        </div>
      </div>
    ),
  },
];

// ─── Mock Ritual Rows ─────────────────────────────────────────────────────────
const MOCK_ROWS = [
  { name: 'Deep Cognitive Sprint (90m)', cls: 'High Leverage', dot: 'bg-cyan-400', checks: [1, 1, 1, 1, 1, 1, 0] },
  { name: 'Cardiovascular / Heavy Lift', cls: 'Biological Foundation', dot: 'bg-emerald-400', checks: [1, 1, 1, 1, 1, 1, 1] },
  { name: 'Cold Exposure (10m)', cls: 'Hormonal Reset', dot: 'bg-sky-400', checks: [1, 0, 1, 1, 0, 1, 1] },
  { name: 'Stoic Evening Reflection', cls: 'Cognitive Architecture', dot: 'bg-purple-400', checks: [1, 1, 1, 0, 1, 1, 1] },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export const LandingHeroV2: React.FC<LandingHeroProps> = ({
  onGetStarted,
  onExploreOffline,
  onRealmChange,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  // Realm change on scroll
  useEffect(() => {
    if (!onRealmChange) return;
    const sections = [
      { id: 'lhv2-hero', realm: 'hero' },
      { id: 'landing-pillar-matrix', realm: 'section-matrix' },
      { id: 'landing-pillar-curve', realm: 'section-curve' },
      { id: 'landing-pillar-tribunal', realm: 'section-accountability' },
      { id: 'landing-pillar-sleep', realm: 'section-sleep' },
    ];
    const obs: IntersectionObserver[] = [];
    sections.forEach(({ id, realm }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const o = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) onRealmChange(realm);
        },
        { threshold: 0.25 }
      );
      o.observe(el);
      obs.push(o);
    });
    return () => obs.forEach((o) => o.disconnect());
  }, [onRealmChange]);

  // Interactive Momentum Gauge state
  const [gaugePercent, setGaugePercent] = useState(72);
  const gaugeValue = (1 + 36.78 * (gaugePercent / 100)).toFixed(2);

  // Interactive specimen rows state
  const [heroChecks, setHeroChecks] = useState<Record<number, boolean[]>>({
    0: [true, true, true, true, true, true, false],
    1: [true, true, true, true, true, true, true],
    2: [true, false, true, true, false, true, true],
    3: [true, true, true, false, true, true, true],
  });

  const toggleHeroCheck = (rowIdx: number, dayIdx: number) => {
    setHeroChecks((prev) => {
      const row = [...(prev[rowIdx] || [false, false, false, false, false, false, false])];
      row[dayIdx] = !row[dayIdx];
      return { ...prev, [rowIdx]: row };
    });
  };

  const FAQS = [
    {
      q: 'Is Chrono Matrix truly 100% free?',
      a: 'Yes, permanently. Zero paywalls, zero subscription tiers, zero user telemetry. All features are permanently unlocked locally on your device.',
    },
    {
      q: 'How does the 1% Mathematical Compounding trajectory work?',
      a: 'Rooted in differential atomic habit equations: 1.01^365 = 37.78× vs 0.99^365 = 0.03×. Consistent daily execution exponentially curves your momentum trajectory upward.',
    },
    {
      q: 'What is the 2-Day Breach Tribunal sanction?',
      a: 'The golden rule of discipline: never miss twice. Missing Day 1 triggers an advisory warning. Missing Day 2 locks your habit matrix until an accountability penalty is served.',
    },
    {
      q: 'Can I operate completely offline without creating an account?',
      a: 'Yes. Chrono Matrix is an air-gapped, local-first Progressive Web App. Launch Guest Mode to store everything encrypted in your local browser IndexedDB with 0ms latency.',
    },
  ];

  return (
    <div className="w-full bg-[#040405] text-[#ededed] p-2 sm:p-4 md:p-6 lg:p-8 font-sans-app overflow-x-hidden selection:bg-white selection:text-black">
      <ScrollProgressBar />

      {/* ════════════════════════════════════════════════════════════════
          INSET STAGE FRAME — MotionSites Luxury Frame Architecture
      ════════════════════════════════════════════════════════════════ */}
      <div className="relative w-full max-w-[1536px] mx-auto rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-white/[0.08] bg-[#08080a] overflow-hidden inset-stage-frame">

        {/* ════════════════════════════════════════════════════════════════
            NAVBAR — Floating Segmented Liquid Glass Header
        ════════════════════════════════════════════════════════════════ */}
        <header className="sticky top-0 z-50 px-5 sm:px-8 py-3.5 backdrop-blur-xl bg-[#08080a]/85 border-b border-white/[0.06] flex items-center justify-between">
          {/* Brand mark */}
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 beacon-pulse" />
            <span className="text-xs sm:text-sm font-mono font-bold tracking-[0.2em] uppercase text-white">
              Chrono Matrix
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full border border-white/10 text-[9px] font-mono opacity-50 uppercase">
              V2.4 Architecture
            </span>
          </div>

          {/* Quick jump pills (desktop) */}
          <nav className="hidden lg:flex items-center gap-1.5 p-1 rounded-full liquid-glass border border-white/10 text-[11px] font-mono">
            {[
              { id: 'landing-pillar-matrix', label: 'Ritual Matrix' },
              { id: 'landing-pillar-curve', label: '1% Trajectory' },
              { id: 'landing-pillar-tribunal', label: 'Breach Tribunal' },
              { id: 'landing-pillar-sleep', label: 'Circadian' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  const el = document.getElementById(item.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-3.5 py-1 rounded-full opacity-60 hover:opacity-100 hover:bg-white/10 transition-all cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Actions & live telemetry */}
          <div className="flex items-center gap-3">
            <LiveExecutionClock />
            <button
              onClick={onExploreOffline}
              className="hidden sm:flex items-center gap-1.5 text-xs font-mono opacity-50 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
              <span>Guest Mode</span>
            </button>
            <button
              onClick={onGetStarted}
              className="px-4 sm:px-5 py-2 rounded-full btn-solid-invert text-xs font-mono font-bold tracking-wide flex items-center gap-2 btn-press btn-shimmer cursor-pointer shadow-lg"
            >
              <span>Launch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* ════════════════════════════════════════════════════════════════
            HERO SECTION — Lettra-Inspired 3D Kinetic Typography & Specimen Studio
        ════════════════════════════════════════════════════════════════ */}
        <section id="lhv2-hero" className="relative min-h-[95vh] flex flex-col justify-between pt-8 sm:pt-12 pb-12 overflow-hidden">
          {/* MotionSites Video Foundation (Circuit Glow loop) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
            <video
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-25 filter contrast-125"
            >
              <source src={MOTIONSITES_VIDEO_URL} type="video/mp4" />
            </video>
            {/* Edge-blend scrim: guarantees 100% text contrast and seamless bottom transition */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#08080a]/90 via-[#08080a]/60 to-[#08080a]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#08080a_85%)]" />
          </div>

          {/* Lettra Floating Sticker Badges Cluster */}
          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-12 pt-2 pb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-black text-[10px] font-mono font-bold tracking-wider uppercase shadow-xl hover:scale-105 transition-transform cursor-pointer"
                style={{ transform: 'rotate(-2deg)' }}
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-500 fill-cyan-500" />
                <span>LETTRA 3D KINETIC TYPE ENGINE</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass border border-cyan-400/30 text-cyan-300 text-[10px] font-mono tracking-wider uppercase shadow-lg hover:scale-105 transition-transform"
                style={{ transform: 'rotate(1.5deg)' }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span>0ms Local Latency</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass border border-emerald-400/30 text-emerald-300 text-[10px] font-mono tracking-wider uppercase shadow-lg hover:scale-105 transition-transform"
                style={{ transform: 'rotate(-1deg)' }}
              >
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span>(1.01)³⁶⁵ = 37.78× Law</span>
              </motion.div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40 hidden lg:inline">
                INTERACTIVE TYPE SPECIMEN
              </span>
              <span className="px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-[9px] font-mono text-white/60">
                DRAG & SCRUB TO DISTORT
              </span>
            </div>
          </div>

          {/* MAIN KINETIC CENTERPIECE (Lettra-Inspired Playground) */}
          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-12 mb-8">
            <LettraKineticPlayground
              initialText="CHRONO MATRIX"
              showControls={true}
            />
          </div>

          {/* SECONDARY ROW: Editorial Manifesto + Interactive Ritual Matrix */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-14 items-center max-w-7xl mx-auto w-full px-6 sm:px-12 py-4">

            {/* LEFT: Editorial Rigor & CTAs */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-white/10 text-[10px] font-mono tracking-[0.25em] opacity-80 uppercase">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span>THE AIR-GAPPED DISCIPLINE APPARATUS</span>
                </div>
                
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.08]">
                  <BlurReveal text="Mathematical rigor." delay={0.1} splitBy="word" />{' '}
                  <span className="font-serif-app italic font-normal text-white/70 block sm:inline">
                    <BlurReveal text="Zero distractions." delay={0.25} splitBy="word" />
                  </span>
                </h2>
              </div>

              <p className="text-sm sm:text-base font-serif-app italic opacity-70 max-w-lg leading-relaxed text-[#d4d4d8]">
                An uncompromising ritual operating system for compounding exponential momentum. Built on mathematical truth: (1.01)³⁶⁵ = 37.78×. Zero ads, zero paywalls, zero cloud latency.
              </p>

              {/* Live Status Telemetry */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono opacity-60">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 beacon-pulse" />
                  <span>SYSTEM OPERATIONAL</span>
                </div>
                <span>·</span>
                <span>AIR-GAPPED PWA</span>
                <span>·</span>
                <span className="text-cyan-300">WEB AUDIO HAPTICS</span>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                <button
                  onClick={onGetStarted}
                  className="group w-full sm:w-auto px-8 py-4 rounded-full btn-solid-invert font-semibold text-sm tracking-wide flex items-center justify-center gap-3 btn-press btn-shimmer cursor-pointer shadow-2xl"
                >
                  <span>Initialize Chrono Matrix</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={onExploreOffline}
                  className="text-xs font-mono opacity-60 hover:opacity-100 transition-opacity flex items-center gap-2 cursor-pointer underline underline-offset-4 decoration-white/20"
                >
                  <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Launch Offline Guest Mode</span>
                </button>
              </div>
            </div>

            {/* RIGHT: Interactive Ritual Matrix in 3D Tilt Card */}
            <div className="relative">
              <InteractiveTiltCard
                glowColor="rgba(34, 211, 238, 0.16)"
                maxTilt={6}
                className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/15 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)]"
              >
                {/* Window Chrome */}
                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-white/10 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="font-bold tracking-widest text-[10px] uppercase ml-2 opacity-80 text-white">
                      CHRONO MATRIX · PROTOCOL V2.4
                    </span>
                  </div>
                  <span className="text-amber-400 font-bold flex items-center gap-1 text-[10px]">
                    <Flame className="w-3.5 h-3.5 fill-amber-400" />
                    <span>14d Active Streak</span>
                  </span>
                </div>

                {/* Ritual specimen rows */}
                <div className="space-y-2.5">
                  {MOCK_ROWS.map((row, ri) => (
                    <div
                      key={ri}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-white/20 transition-all gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${row.dot}`} />
                        <div>
                          <div className="font-mono font-semibold text-[11px] sm:text-xs truncate text-white">
                            {row.name}
                          </div>
                          <div className="text-[9px] opacity-40 font-mono">{row.cls}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 self-end sm:self-auto shrink-0">
                        {(heroChecks[ri] || row.checks).map((c, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => toggleHeroCheck(ri, i)}
                            title={`Toggle Day ${i + 1}`}
                            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                              c
                                ? 'bg-white text-black font-bold shadow-md shadow-white/15 scale-105'
                                : 'border border-white/15 text-white/30 hover:border-white/40'
                            }`}
                          >
                            {c ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <span className="text-[9px]">·</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Specimen Telemetry Footer */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Momentum: 1.01³⁶⁵ = 37.8×</span>
                  </span>
                  <span className="opacity-40 text-[10px]">100% Client-Side Storage</span>
                </div>
              </InteractiveTiltCard>
            </div>
          </div>

          {/* Ticker tape bar */}
          <InfiniteTicker />
        </section>

        {/* ════════════════════════════════════════════════════════════════
            THE SIGNATURE — MotionSites Word-Fill Manifesto Section
        ════════════════════════════════════════════════════════════════ */}
        <MotionSitesManifesto />

        {/* ════════════════════════════════════════════════════════════════
            SECTION — COMPOUNDING ENGINE & INTERACTIVE TELEMETRY
        ════════════════════════════════════════════════════════════════ */}
        <section className="py-24 sm:py-32 px-6 sm:px-12 border-t border-white/[0.08] relative overflow-hidden bg-[#070709]">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-14 items-center">

            {/* LEFT: Compounding Interactive Gauge */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="text-[10px] font-mono tracking-[0.3em] opacity-40 uppercase">
                  THE COMPOUNDING ENGINE
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.05] text-white">
                  <span className="block opacity-60 font-serif-app italic font-normal text-2xl sm:text-4xl text-[#d4d4d8]">
                    Designed for
                  </span>
                  <span>unyielding consistency.</span>
                </h2>
              </div>
              <p className="text-sm opacity-65 font-serif-app italic leading-relaxed max-w-sm text-[#d4d4d8]">
                Rooted in atomic habit compounding: (1.01)³⁶⁵ = 37.78× vs (0.99)³⁶⁵ = 0.03×. Every checkmark accelerates momentum; missed commitments trigger disciplinary sanctions.
              </p>

              {/* Interactive Momentum Gauge with Slider */}
              <div className="p-6 rounded-3xl liquid-glass border border-white/12 space-y-4 max-w-md">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="opacity-60">Calculated Compound:</span>
                  <span className="text-emerald-400 font-bold text-sm">{gaugeValue}× Annual Gain</span>
                </div>
                <MomentumGauge percent={gaugePercent} />
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={gaugePercent}
                    onChange={(e) => setGaugePercent(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <span className="font-mono text-xs font-bold w-12 text-right">{gaugePercent}%</span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono opacity-40">
                  <span>Day 1 (1.00×)</span>
                  <span>Day 180 (6.00×)</span>
                  <span>Day 365 (37.78×)</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Exponential Vector Trajectory Curve */}
            <div className="space-y-4">
              <div className="text-[10px] font-mono tracking-[0.3em] opacity-40 uppercase">
                VECTOR MOMENTUM TELEMETRY
              </div>
              <div className="relative h-72 sm:h-80 w-full rounded-3xl liquid-glass border border-white/15 p-6 overflow-hidden font-mono text-xs">
                <div className="flex items-center justify-between text-[11px] opacity-70 z-10 relative">
                  <span className="flex items-center gap-1.5 text-white">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Live Compounding Orbit
                  </span>
                  <span className="text-emerald-400 font-bold">+3,678% Net Differential</span>
                </div>

                {/* Exponential SVG curve */}
                <svg className="absolute inset-0 w-full h-full p-6 overflow-visible" preserveAspectRatio="none" viewBox="0 0 300 120">
                  <defs>
                    <linearGradient id="cgHeroCurve" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d="M 10 105 Q 120 100, 200 55 T 290 15 L 290 115 L 10 115 Z" fill="url(#cgHeroCurve)" />
                  <path d="M 10 105 Q 120 100, 200 55 T 290 15" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="290" cy="15" r="5" fill="#10b981" className="animate-ping opacity-75" />
                  <circle cx="290" cy="15" r="3.5" fill="#ffffff" />
                </svg>

                <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-[11px] z-10 pt-4 border-t border-white/10">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Relentless Daily Elevation
                  </span>
                  <span className="opacity-50 text-[10px]">Zero Friction Local Execution</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION — 4 PILLARS STACKING DECK
        ════════════════════════════════════════════════════════════════ */}
        <section className="relative px-6 sm:px-12 py-28 max-w-5xl mx-auto">
          <div className="text-left space-y-3 mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass border border-white/12 text-[10px] font-mono tracking-[0.25em] uppercase opacity-70">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>ARCHITECTURAL SYSTEMS</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
              <span>Four pillars.</span>{' '}
              <span className="font-serif-app italic font-normal opacity-60 text-[#d4d4d8]">
                Infinite compound.
              </span>
            </h2>
          </div>

          <div className="space-y-10 sm:space-y-14">
            {PILLARS.map((pillar, index) => (
              <div
                key={pillar.id}
                id={`landing-pillar-${pillar.id}`}
                className="sticky top-24"
                style={{ zIndex: index + 10 }}
              >
                <div
                  className={`liquid-glass rounded-3xl p-6 sm:p-10 border border-white/15 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl bg-gradient-to-br ${pillar.color} relative overflow-hidden`}
                  style={{ boxShadow: `0 24px 70px -15px rgba(0,0,0,0.9), inset 0 0 60px -20px ${pillar.glowColor}` }}
                >
                  {/* Number ghost */}
                  <div
                    className="absolute -right-4 -top-4 text-[8rem] sm:text-[12rem] font-bold opacity-[0.04] font-mono select-none pointer-events-none leading-none"
                    aria-hidden
                  >
                    {pillar.num}
                  </div>

                  <div className="flex items-start justify-between pb-5 border-b border-white/10 mb-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider border ${pillar.badgeColor}`}>
                      {pillar.tag}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="space-y-3">
                      <h3 className={`text-xl sm:text-2xl font-bold tracking-tight ${pillar.accentColor}`}>
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm opacity-70 leading-relaxed font-serif-app italic text-[#d4d4d8]">
                        {pillar.desc}
                      </p>
                    </div>
                    <div className="w-full">{pillar.component}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION — QUANTITATIVE PROOF METRICS
        ════════════════════════════════════════════════════════════════ */}
        <section className="px-6 sm:px-12 py-24 border-t border-white/[0.08] bg-[#060608]">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-2">
              <div className="text-[10px] font-mono tracking-[0.3em] opacity-40 uppercase">
                PROOF OF MATHEMATICAL LEVERAGE
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Engineered for zero distraction.
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 font-mono">
              {[
                { val: 37.78, suffix: '×', label: 'Annual 1% Gain', color: 'text-emerald-400', dec: 2 },
                { val: 0, suffix: 'ms', label: 'Offline Latency', color: 'text-white', dec: 0 },
                { val: 100, suffix: '%', label: 'Permanently Free', color: 'text-cyan-400', dec: 0 },
                { val: 0, suffix: '', label: 'Cloud Dependencies', color: 'text-purple-400', dec: 0 },
              ].map((m, i) => (
                <div
                  key={i}
                  className="p-6 sm:p-8 rounded-3xl liquid-glass border border-white/10 space-y-2 text-center"
                >
                  <div className={`text-4xl sm:text-5xl font-bold tracking-tight ${m.color}`}>
                    <CountUp to={m.val} suffix={m.suffix} decimals={m.dec} />
                  </div>
                  <div className="text-[10px] uppercase tracking-wider opacity-45">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION — COMPARISON MATRIX & ACCORDION FAQ
        ════════════════════════════════════════════════════════════════ */}
        <section className="px-6 sm:px-12 py-16 border-t border-white/[0.08]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-center">
              <button
                onClick={() => setShowComparison(!showComparison)}
                className="text-xs font-mono opacity-70 hover:opacity-100 px-6 py-3 rounded-full liquid-glass border border-white/15 transition-all flex items-center gap-2.5 cursor-pointer"
              >
                <span>{showComparison ? 'Collapse' : 'Inspect'} Full System Specs vs Competitors</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${showComparison ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <AnimatePresence>
              {showComparison && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden space-y-8"
                >
                  <div className="liquid-glass rounded-2xl overflow-x-auto border border-white/15">
                    <table className="w-full text-left text-xs font-mono min-w-[540px]">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.03]">
                          <th className="py-3 px-4 opacity-50">Feature Capability</th>
                          <th className="py-3 px-4 font-bold text-white bg-white/[0.06]">Chrono Matrix</th>
                          <th className="py-3 px-4 opacity-50">Notion</th>
                          <th className="py-3 px-4 opacity-50">Habitica</th>
                          <th className="py-3 px-4 opacity-50">Streaks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.07]">
                        {[
                          ['100% Free / Zero Paywalls', 'Free Forever', 'Free / $10/mo', '$5/mo', '$5.99'],
                          ['1% Compounding Trajectory Curve', 'Built-in (37.78×)', null, null, null],
                          ['Automated 2-Day Breach Sanctions', 'Tribunal Lock', null, 'Health loss', null],
                          ['Air-Gapped Offline PWA', 'Instant Guest Mode', null, null, 'iOS only'],
                        ].map(([cap, cm, n, h, s]) => (
                          <tr key={cap as string}>
                            <td className="py-3 px-4 font-semibold text-white">{cap}</td>
                            <td className="py-3 px-4 text-emerald-400 font-bold bg-white/[0.06]">
                              <Check className="w-3.5 h-3.5 inline mr-1 stroke-[3]" />
                              {cm}
                            </td>
                            <td className="py-3 px-4 opacity-60">{n || <X className="w-3.5 h-3.5 inline text-rose-400" />}</td>
                            <td className="py-3 px-4 opacity-60">{h || <X className="w-3.5 h-3.5 inline text-rose-400" />}</td>
                            <td className="py-3 px-4 opacity-60">
                              {s ? (
                                <>
                                  <Check className="w-3.5 h-3.5 inline text-emerald-400 mr-1" />
                                  {s}
                                </>
                              ) : (
                                <X className="w-3.5 h-3.5 inline text-rose-400" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-3">
                    <div className="text-[10px] font-mono uppercase tracking-wider opacity-40 text-center mb-4">
                      FREQUENTLY ASKED QUESTIONS
                    </div>
                    {FAQS.map((faq, idx) => (
                      <div key={idx} className="liquid-glass rounded-2xl border border-white/10 overflow-hidden">
                        <button
                          onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                          className="w-full py-4 px-6 text-left flex items-center justify-between text-xs sm:text-sm font-semibold opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          <span className="text-white">{faq.q}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                              openFaq === idx ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence>
                          {openFaq === idx && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-6 pb-4 text-xs opacity-70 leading-relaxed font-serif-app italic border-t border-white/5 pt-3 text-[#d4d4d8]">
                                {faq.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            CLOSING SECTION — Architectural Lamp CTA
        ════════════════════════════════════════════════════════════════ */}
        <section className="relative px-6 sm:px-12 py-32 sm:py-40 border-t border-white/[0.08] text-center overflow-hidden bg-[#060608]">
          <LampEffect />

          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full liquid-glass border border-white/15 text-[10px] font-mono tracking-[0.2em] uppercase opacity-80">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>READY TO COMPOUND</span>
            </div>

            <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[0.95] text-white">
              <span>Stop starting</span>
              <br />
              <span className="font-serif-app italic font-normal opacity-75 text-3xl sm:text-5xl text-[#f4f4f5]">
                over.
              </span>
            </h2>

            <p className="text-sm opacity-60 font-serif-app italic max-w-sm mx-auto leading-relaxed text-[#d4d4d8]">
              100% free forever. No credit cards, no subscriptions. Zero telemetry leaves your machine.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
              <button
                onClick={onGetStarted}
                className="group w-full sm:w-auto px-10 py-4 rounded-full btn-solid-invert font-semibold text-sm tracking-wide flex items-center justify-center gap-3 btn-press btn-shimmer cursor-pointer shadow-2xl"
              >
                <span>Initialize Chrono Matrix</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={onExploreOffline}
                className="text-xs font-mono opacity-50 hover:opacity-100 transition-opacity flex items-center gap-2 cursor-pointer underline underline-offset-4 decoration-white/20"
              >
                <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                <span>Explore as Guest</span>
              </button>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            FOOTER — Editorial Colophon
        ════════════════════════════════════════════════════════════════ */}
        <footer className="px-6 sm:px-12 py-7 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono opacity-50 gap-3">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">CHRONO MATRIX</span>
            <span className="opacity-30">·</span>
            <span>Mathematical Habit Architecture</span>
            <span className="opacity-30">·</span>
            <span>Local-First Air-Gapped</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onOpenPrivacy} className="hover:underline hover:opacity-100 cursor-pointer">
              Privacy Policy
            </button>
            <span className="opacity-30">·</span>
            <button onClick={onOpenTerms} className="hover:underline hover:opacity-100 cursor-pointer">
              Terms of Service
            </button>
          </div>
        </footer>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          FLOATING RADIAL NAVIGATION HUB
      ════════════════════════════════════════════════════════════════ */}
      <RadialNav
        onScrollToSection={(id) => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />
    </div>
  );
};
