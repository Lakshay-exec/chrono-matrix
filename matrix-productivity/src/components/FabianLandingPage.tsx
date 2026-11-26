import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  Check,
  Flame,
  ShieldAlert,
  Clock,
  Sparkles,
  ChevronRight,
  X
} from 'lucide-react';
import {
  playTactileClick,
  playCompletionChime,
  playSceneWhoosh,
  isSoundEnabled,
  setSoundEnabled
} from '../services/audioHaptics';

interface FabianLandingPageProps {
  onGetStarted: () => void;
  onExploreOffline: () => void;
  isLight?: boolean;
  onRealmChange?: (realm: string) => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

interface ProjectCaseStudy {
  id: string;
  number: string;
  tag: string;
  title: string;
  headline: string;
  description: string;
  color: string;
  glowColor: string;
  metrics: { label: string; value: string }[];
  tags: string[];
}

const CASE_STUDIES: ProjectCaseStudy[] = [
  {
    id: 'matrix',
    number: '01',
    tag: 'SYSTEM PROTOCOL',
    title: 'THE 30-DAY RITUAL MATRIX',
    headline: 'High-Velocity Execution Grid // 0ms Latency',
    description:
      'Engineered as a brutalist monochrome grid for unyielding atomic execution. Missing a day records an advisory notice; consecutive breaches summon disciplinary restitution.',
    color: '#22d3ee',
    glowColor: 'rgba(34, 211, 238, 0.25)',
    metrics: [
      { label: 'EXECUTION SPEED', value: '0ms' },
      { label: 'DISCIPLINE RATE', value: '94.2%' },
      { label: 'STORAGE', value: 'AIR-GAPPED' },
    ],
    tags: ['MONOCHROME GRID', 'ATOMIC HABITS', 'LOCAL ENCRYPTION'],
  },
  {
    id: 'curve',
    number: '02',
    tag: 'MATHEMATICAL ENGINE',
    title: 'THE 37.78× SINGULARITY',
    headline: 'Differential Compounding Geometry',
    description:
      'Rooted in non-negotiable exponential laws: (1.01)³⁶⁵ yields thirty-seven fold personal sovereignty, while (0.99)³⁶⁵ decays to 0.03×. Interactive trajectory vector forecasting.',
    color: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.25)',
    metrics: [
      { label: 'ANNUAL VECTOR', value: '37.78×' },
      { label: 'ASYMMETRY', value: '+3,678%' },
      { label: 'DECAY RATE', value: '0.03×' },
    ],
    tags: ['EXPONENTIAL LAW', 'WHAT-IF SIMULATOR', 'MOMENTUM ORBIT'],
  },
  {
    id: 'sleep',
    number: '03',
    tag: 'BIOLOGICAL FOUNDATION',
    title: 'CIRCADIAN DEEP RECOVERY',
    headline: 'Sub-Conscious Neural Architecture',
    description:
      'Sleep is not a passive recess; it is the sovereign biological foundation where neural synapses consolidate memory and restore physical capacity across 24-hour cycles.',
    color: '#818cf8',
    glowColor: 'rgba(129, 140, 248, 0.25)',
    metrics: [
      { label: 'DEEP RESTORE', value: '92%' },
      { label: 'CIRCADIAN CYCLE', value: '24-HOUR' },
      { label: 'SLEEP DEBT', value: '0.0h' },
    ],
    tags: ['CIRCADIAN RING', 'NEURAL CONSOLIDATION', 'MONASTIC PRESETS'],
  },
  {
    id: 'tribunal',
    number: '04',
    tag: 'SOVEREIGN LAW',
    title: 'THE 48-HOUR DISCIPLINE TRIBUNAL',
    headline: 'Immutable Breach Restitution',
    description:
      'The golden rule of sovereignty: never miss twice. A single miss triggers an advisory caution; a second consecutive miss locks the matrix until disciplinary penalty is verified.',
    color: '#f43f5e',
    glowColor: 'rgba(244, 63, 94, 0.25)',
    metrics: [
      { label: 'BREACH LIMIT', value: '48 HOURS' },
      { label: 'SANCTIONS', value: 'ACTIVE' },
      { label: 'SOVEREIGNTY', value: 'IMMUTABLE' },
    ],
    tags: ['48-HOUR LIMIT', 'SANCTION VERDICT', 'RESTITUTION AUDIT'],
  },
];

export const FabianLandingPage: React.FC<FabianLandingPageProps> = ({
  onGetStarted,
  onExploreOffline,
}) => {
  // Audio Gate (Fabian Tjoe-A-On signature entry choice)
  const [hasEntered, setHasEntered] = useState(false);
  const [soundActive, setSoundActive] = useState(() => isSoundEnabled());

  // Carousel State
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeModalProject, setActiveModalProject] = useState<ProjectCaseStudy | null>(null);

  // Live UTC Clock
  const [utcTime, setUtcTime] = useState('00:00:00');
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const p = (n: number) => String(n).padStart(2, '0');
      setUtcTime(`${p(now.getUTCHours())}:${p(now.getUTCMinutes())}:${p(now.getUTCSeconds())}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // 3D Parallax Mouse Tracking for Current Card
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 180, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 180, damping: 25 });
  const cardRotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const cardRotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleStageMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Carousel Navigation
  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev < CASE_STUDIES.length - 1 ? prev + 1 : 0));
    playTactileClick();
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : CASE_STUDIES.length - 1));
    playTactileClick();
  }, []);

  // Keyboard navigation (Left / Right arrows)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape' && activeModalProject) setActiveModalProject(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [nextSlide, prevSlide, activeModalProject]);

  // Audio Choice Entry
  const handleEnterExperience = (withAudio: boolean) => {
    setSoundEnabled(withAudio);
    setSoundActive(withAudio);
    setHasEntered(true);
    if (withAudio) {
      playSceneWhoosh();
      playCompletionChime();
    } else {
      playTactileClick();
    }
  };

  const toggleSound = () => {
    const next = !soundActive;
    setSoundActive(next);
    setSoundEnabled(next);
    if (next) playCompletionChime();
  };

  // Interactive Mock Habit state for Card 01
  const [habitChecks, setHabitChecks] = useState<boolean[]>([true, true, true, true, true, false, true]);
  const toggleHabitCheck = (i: number) => {
    setHabitChecks((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
    playTactileClick();
  };

  // Interactive What-If Slider for Card 02
  const [disciplineRate, setDisciplineRate] = useState(85);
  const calculatedTrajectory = (1 + 36.78 * (disciplineRate / 100)).toFixed(2);

  const currentProject = CASE_STUDIES[activeIndex];

  return (
    <div className="relative w-full min-h-screen bg-[#070709] text-[#ececed] font-sans-app overflow-x-hidden selection:bg-white selection:text-black">
      
      {/* ═══════════════════════════════════════════════════════════════════════
          1. AUDIO ENTRY GATE — Fabian Tjoe-A-On Signature Welcome Modal
      ═══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(20px)' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050507]/95 backdrop-blur-3xl px-6"
          >
            {/* Corner Crosshairs */}
            <span className="absolute top-8 left-8 text-white/30 font-mono text-sm pointer-events-none">+</span>
            <span className="absolute top-8 right-8 text-white/30 font-mono text-sm pointer-events-none">+</span>
            <span className="absolute bottom-8 left-8 text-white/30 font-mono text-sm pointer-events-none">+</span>
            <span className="absolute bottom-8 right-8 text-white/30 font-mono text-sm pointer-events-none">+</span>

            <div className="max-w-lg w-full text-center space-y-8 p-8 rounded-3xl border border-white/10 bg-[#0a0a0d]/80 shadow-[0_30px_100px_rgba(0,0,0,0.9)] relative overflow-hidden">
              {/* Glowing Ambient Core */}
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/15 rounded-full blur-[80px] pointer-events-none" />

              <div className="space-y-3 relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-[10px] font-mono tracking-[0.25em] text-white/70 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>[ EXPERIENCE INITIALIZATION ]</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  <span>CHRONO MATRIX</span>
                  <span className="block font-serif-app italic font-normal text-white/70 text-2xl sm:text-3xl mt-1">
                    Analog Heart, Digital Rigor.
                  </span>
                </h1>

                <p className="text-xs sm:text-sm font-serif-app italic text-white/60 leading-relaxed max-w-sm mx-auto">
                  An air-gapped sovereign apparatus engineered for mathematical atomic compounding. Built with custom Web Audio haptics and 3D kinetic interaction.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2 relative z-10">
                <button
                  onClick={() => handleEnterExperience(true)}
                  className="w-full py-4 rounded-2xl bg-white text-black font-mono font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all cursor-pointer shadow-xl shadow-white/10 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Volume2 className="w-4 h-4 text-cyan-600" />
                  <span>[ ENTER WITH AUDIO ENABLED ]</span>
                </button>

                <button
                  onClick={() => handleEnterExperience(false)}
                  className="w-full py-3.5 rounded-2xl border border-white/15 bg-white/[0.03] text-white/70 hover:text-white hover:border-white/30 font-mono text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer hover:bg-white/[0.06]"
                >
                  <VolumeX className="w-4 h-4 text-white/40" />
                  <span>[ CONTINUE IN SILENCE ]</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-[9px] font-mono text-white/40 pt-2 border-t border-white/[0.06]">
                <span>ENCRYPTED LOCAL STORAGE</span>
                <span>UTC {utcTime}</span>
                <span>PROTOCOL V2.4</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. HUD FRAMEWORK — Fabian Tjoe-A-On High-Precision Engineering Grid
      ═══════════════════════════════════════════════════════════════════════ */}
      {/* 4 Corner Crosshairs */}
      <div className="fixed top-4 left-4 z-40 text-white/30 font-mono text-xs pointer-events-none select-none">+</div>
      <div className="fixed top-4 right-4 z-40 text-white/30 font-mono text-xs pointer-events-none select-none">+</div>
      <div className="fixed bottom-4 left-4 z-40 text-white/30 font-mono text-xs pointer-events-none select-none">+</div>
      <div className="fixed bottom-4 right-4 z-40 text-white/30 font-mono text-xs pointer-events-none select-none">+</div>

      {/* TOP HUD BAR */}
      <header className="fixed top-0 left-0 right-0 z-40 h-14 sm:h-16 border-b border-white/[0.08] bg-[#070709]/80 backdrop-blur-xl flex items-center justify-between px-6 sm:px-10 font-mono text-xs">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold tracking-[0.2em] text-white uppercase text-[11px] sm:text-xs">
            [CHRONO MATRIX]
          </span>
          <span className="hidden md:inline-block text-[9px] opacity-40 uppercase">
            // INTERACTIVE INSTALLATION
          </span>
        </div>

        {/* Center Live Coordinates & Timecode */}
        <div className="hidden lg:flex items-center gap-4 text-[10px] text-white/50 tracking-wider">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span className="text-white/80 tabular-nums">UTC {utcTime}</span>
          </span>
          <span>·</span>
          <span>LATENCY: 0MS LOCAL</span>
          <span>·</span>
          <span className="text-emerald-400">STATUS: NOMINAL</span>
        </div>

        {/* Right Tools & Sound */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            title={soundActive ? "Mute Generative Audio" : "Enable Generative Audio"}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 hover:border-white/25 bg-white/[0.04] text-[10px] text-white/80 transition-all cursor-pointer"
          >
            {soundActive ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5 text-white/40" />}
            <span className="hidden sm:inline">{soundActive ? '[SOUND: ON]' : '[SOUND: OFF]'}</span>
          </button>

          <button
            onClick={onExploreOffline}
            className="hidden sm:flex items-center gap-1 text-[11px] opacity-50 hover:opacity-100 transition-opacity cursor-pointer text-white underline underline-offset-4 decoration-white/20"
          >
            <span>[GUEST]</span>
          </button>

          <button
            onClick={onGetStarted}
            className="px-4 py-1.5 rounded-full bg-white text-black font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 hover:bg-zinc-200 transition-all cursor-pointer shadow-md"
          >
            <span>[INITIALIZE]</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          3. MAIN 3D SHOWCASE CAROUSEL — Fabian Tjoe-A-On Central Showcase
      ═══════════════════════════════════════════════════════════════════════ */}
      <main className="relative min-h-screen pt-20 pb-24 flex flex-col justify-center items-center px-4 sm:px-8 overflow-hidden">
        {/* Subtle Background Radial Atmosphere */}
        <div 
          className="absolute inset-0 pointer-events-none transition-colors duration-1000 opacity-20"
          style={{
            background: `radial-gradient(circle 650px at 50% 50%, ${currentProject.color} 0%, transparent 70%)`
          }}
        />

        {/* Section Header */}
        <div className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 z-10">
          <div className="space-y-1">
            <div className="text-[10px] font-mono tracking-[0.25em] text-white/50 uppercase">
              SELECTED SYSTEM PILLARS [0{activeIndex + 1} / 0{CASE_STUDIES.length}]
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white flex items-center gap-3">
              <span>{currentProject.title}</span>
              <span 
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: currentProject.color, boxShadow: `0 0 10px ${currentProject.color}` }}
              />
            </h2>
          </div>

          {/* Carousel Arrows */}
          <div className="flex items-center gap-2">
            <button
              onClick={prevSlide}
              className="p-3 rounded-full border border-white/10 hover:border-white/30 bg-white/[0.03] text-white/70 hover:text-white transition-all cursor-pointer hover:scale-105 active:scale-95"
              title="Previous Case Study (Arrow Left)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSlide}
              className="p-3 rounded-full border border-white/10 hover:border-white/30 bg-white/[0.03] text-white/70 hover:text-white transition-all cursor-pointer hover:scale-105 active:scale-95"
              title="Next Case Study (Arrow Right)"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3D Tilted Interactive Card Stage */}
        <div
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="relative w-full max-w-6xl mx-auto min-h-[480px] sm:min-h-[520px] flex items-center justify-center select-none"
          style={{ perspective: '1200px' }}
        >
          {/* Peeking Left Neighbor (Perspective rotation) */}
          <div 
            onClick={prevSlide}
            className="hidden lg:block absolute -left-24 w-[340px] h-[440px] rounded-3xl border border-white/[0.06] bg-black/40 backdrop-blur-md opacity-25 hover:opacity-50 transition-all cursor-pointer pointer-events-auto"
            style={{
              transform: 'perspective(1200px) rotateY(25deg) translateZ(-140px)',
            }}
          />

          {/* Peeking Right Neighbor (Perspective rotation) */}
          <div 
            onClick={nextSlide}
            className="hidden lg:block absolute -right-24 w-[340px] h-[440px] rounded-3xl border border-white/[0.06] bg-black/40 backdrop-blur-md opacity-25 hover:opacity-50 transition-all cursor-pointer pointer-events-auto"
            style={{
              transform: 'perspective(1200px) rotateY(-25deg) translateZ(-140px)',
            }}
          />

          {/* Active Center 3D Case Study Panel */}
          <motion.div
            key={currentProject.id}
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -20 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              rotateX: cardRotateX,
              rotateY: cardRotateY,
              transformStyle: 'preserve-3d',
              boxShadow: `0 35px 120px -20px rgba(0,0,0,0.9), inset 0 0 60px -20px ${currentProject.glowColor}`,
            }}
            className="relative w-full max-w-4xl rounded-3xl border border-white/15 bg-[#0a0a0e]/90 backdrop-blur-2xl p-6 sm:p-10 z-20 overflow-hidden"
          >
            {/* Top Chrome / Number Bar */}
            <div className="flex items-center justify-between pb-5 border-b border-white/[0.08] mb-6 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-widest uppercase">
                  [{currentProject.tag} // {currentProject.number}]
                </span>
                <span className="hidden sm:inline text-white/30">|</span>
                <span className="hidden sm:inline text-white/60 font-serif-app italic">
                  {currentProject.headline}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {currentProject.tags.map((t, i) => (
                  <span
                    key={i}
                    className="hidden md:inline-block px-2.5 py-0.5 rounded-full border border-white/10 bg-white/[0.04] text-[9px] text-white/60 tracking-wider"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Main Interactive Stage per Card */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
              
              {/* Left: Editorial Narrative & Metrics */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
                    {currentProject.headline}
                  </h3>
                  <p className="text-sm font-serif-app italic text-white/70 leading-relaxed">
                    {currentProject.description}
                  </p>
                </div>

                {/* Technical Metric Blocks (Fabian HUD style) */}
                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  {currentProject.metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-white/[0.08] bg-white/[0.02] space-y-1 font-mono"
                    >
                      <div className="text-[9px] text-white/40 tracking-wider uppercase truncate">
                        {m.label}
                      </div>
                      <div 
                        className="text-sm sm:text-base font-bold truncate"
                        style={{ color: currentProject.color }}
                      >
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inspect Protocol Button */}
                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={() => {
                      setActiveModalProject(currentProject);
                      playCompletionChime();
                    }}
                    className="px-5 py-2.5 rounded-xl border border-white/20 bg-white/[0.05] hover:bg-white text-white hover:text-black font-mono text-xs font-bold tracking-wider uppercase flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>[INSPECT PROTOCOL]</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onGetStarted}
                    className="text-xs font-mono text-white/50 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Launch System →
                  </button>
                </div>
              </div>

              {/* Right: Real Live Interactive Widget Preview */}
              <div className="relative p-5 rounded-2xl border border-white/10 bg-black/50 shadow-inner">
                {/* Embedded Widget for Matrix */}
                {currentProject.id === 'matrix' && (
                  <div className="space-y-4 font-mono">
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10">
                      <span className="text-white/80 font-bold uppercase text-[10px]">
                        LIVE RITUAL PROTOCOL
                      </span>
                      <span className="text-amber-400 font-bold flex items-center gap-1 text-[10px]">
                        <Flame className="w-3 h-3 fill-amber-400" />
                        <span>14D ACTIVE STREAK</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-white/90 font-sans-app font-semibold">
                        Deep Cognitive Sprint (90m)
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        {habitChecks.map((chk, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => toggleHabitCheck(i)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                              chk
                                ? 'bg-white text-black font-bold shadow-md shadow-white/20 scale-105'
                                : 'border border-white/15 text-white/30 hover:border-white/40'
                            }`}
                            title={`Day ${i + 1}`}
                          >
                            {chk ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '·'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 text-[10px] text-white/40 flex justify-between items-center">
                      <span>Click to toggle days</span>
                      <span className="text-cyan-400 font-bold">100% Verified</span>
                    </div>
                  </div>
                )}

                {/* Embedded Widget for Curve */}
                {currentProject.id === 'curve' && (
                  <div className="space-y-4 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="text-white/80 font-bold text-[10px] uppercase">
                        WHAT-IF SIMULATOR
                      </span>
                      <span className="text-emerald-400 font-bold">{calculatedTrajectory}× Trajectory</span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] text-white/60">
                        <span>Discipline Parameter</span>
                        <span className="text-white font-bold">{disciplineRate}%</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="100"
                        value={disciplineRate}
                        onChange={(e) => {
                          setDisciplineRate(Number(e.target.value));
                          playTactileClick();
                        }}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                    </div>

                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[10px] space-y-1">
                      <div className="flex justify-between text-white/60">
                        <span>Differential Asymmetry:</span>
                        <span className="text-emerald-300 font-bold">+3,678%</span>
                      </div>
                      <div className="text-white/40 font-serif-app italic text-[11px]">
                        (1.01)³⁶⁵ = 37.78× vs (0.99)³⁶⁵ = 0.03×
                      </div>
                    </div>
                  </div>
                )}

                {/* Embedded Widget for Sleep */}
                {currentProject.id === 'sleep' && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10 text-[10px]">
                      <span className="text-white/80 font-bold uppercase">CIRCADIAN RESTORE</span>
                      <span className="text-indigo-400 font-bold">92% Neural Target</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10">
                        <div className="text-white/40 text-[9px]">DEEP CORE</div>
                        <div className="text-indigo-300 font-bold text-sm">4h 15m</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10">
                        <div className="text-white/40 text-[9px]">REM STAGE</div>
                        <div className="text-purple-300 font-bold text-sm">2h 10m</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-white/40 font-serif-app italic text-center">
                      Monastic 22:30 → 06:30 Target Architecture
                    </div>
                  </div>
                )}

                {/* Embedded Widget for Tribunal */}
                {currentProject.id === 'tribunal' && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10 text-[10px]">
                      <span className="text-rose-400 font-bold uppercase flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-rose-500" />
                        <span>SANCTION MATRIX</span>
                      </span>
                      <span className="text-white/40">48H RULE</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] space-y-1">
                      <div className="text-rose-300 font-bold flex justify-between">
                        <span>CONSECUTIVE MISS 02</span>
                        <span>LOCKED</span>
                      </div>
                      <div className="text-white/60 text-[10px] font-serif-app italic">
                        Accountability protocol requires immediate restitution.
                      </div>
                    </div>
                    <div className="text-[10px] text-white/40 text-center">
                      Zero Tolerance · 100% Enforced Locally
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="flex items-center gap-3 mt-8 z-10">
          {CASE_STUDIES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setActiveIndex(idx);
                playTactileClick();
              }}
              className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                idx === activeIndex
                  ? 'w-8 bg-white shadow-md shadow-white/40'
                  : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              title={`Jump to Case Study 0${idx + 1}`}
            />
          ))}
        </div>
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. PHILOSOPHY & ABOUT SECTION — "Analog Heart, Digitalism"
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 sm:px-12 border-t border-white/[0.08] bg-[#050507] relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-[10px] font-mono tracking-[0.25em] text-white/60 uppercase">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>[ THE MANIFESTO // PROTOCOL ZERO ]</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            <span>Analog discipline.</span>{' '}
            <span className="font-serif-app italic font-normal text-white/60 block sm:inline">
              Uncompromising digitalism.
            </span>
          </h2>

          <p className="text-base sm:text-lg font-serif-app italic text-white/70 leading-relaxed max-w-2xl">
            We reject gamified distractions, subscription traps, and cloud telemetry. Chrono Matrix operates as an air-gapped sovereign machine — rooted in the immutable exponential law that micro-consistency forges astronomical outcomes: (1.01)³⁶⁵ = 37.78×.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/[0.06] font-mono">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white">37.78×</div>
              <div className="text-[10px] text-white/40 uppercase mt-1">Annual Asymmetry</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-cyan-400">0ms</div>
              <div className="text-[10px] text-white/40 uppercase mt-1">Local Latency</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-emerald-400">100%</div>
              <div className="text-[10px] text-white/40 uppercase mt-1">Client-Side PWA</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-rose-400">48h</div>
              <div className="text-[10px] text-white/40 uppercase mt-1">Breach Lockdown</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. BOTTOM HUD FOOTER — Fabian Tjoe-A-On Signature Framing
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="border-t border-white/[0.08] bg-[#070709] px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-white/50">
        <div className="flex items-center gap-3">
          <span className="text-white font-bold tracking-widest">[CHRONO MATRIX]</span>
          <span>·</span>
          <span>SOVEREIGN OPERATING SYSTEM</span>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={onExploreOffline}
            className="hover:text-white transition-colors cursor-pointer"
          >
            [LAUNCH GUEST MODE]
          </button>

          <button
            onClick={onGetStarted}
            className="px-4 py-2 rounded-xl bg-white text-black font-bold hover:bg-zinc-200 transition-all cursor-pointer shadow-lg"
          >
            [ENTER MATRIX]
          </button>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. DETAILED CASE-STUDY PROTOCOL MODAL
      ═══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {activeModalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-2xl p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-[#0c0c10] p-6 sm:p-8 space-y-6 shadow-2xl font-mono text-xs"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="font-bold text-white text-sm">
                  [{activeModalProject.title} // DEEP PROTOCOL]
                </span>
                <button
                  onClick={() => setActiveModalProject(null)}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="font-serif-app italic text-sm text-white/80 leading-relaxed">
                  {activeModalProject.description}
                </p>

                <div className="space-y-2 pt-2">
                  <div className="text-[10px] uppercase text-white/40">Architectural Specifications</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-white/40 block text-[9px]">ENCRYPTION ARCHITECTURE</span>
                      <span className="text-white font-bold">AES-256 Local IndexedDB</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-white/40 block text-[9px]">EXECUTION LATENCY</span>
                      <span className="text-cyan-400 font-bold">0ms Sub-millisecond</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-white/40 block text-[9px]">TELEMETRY PIPELINE</span>
                      <span className="text-emerald-400 font-bold">Zero Cloud Tracking</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-white/40 block text-[9px]">RESTITUTION ENFORCEMENT</span>
                      <span className="text-rose-400 font-bold">48-Hour Hard Gate</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button
                  onClick={() => setActiveModalProject(null)}
                  className="px-4 py-2 rounded-xl border border-white/10 hover:border-white/30 text-white/60 hover:text-white cursor-pointer"
                >
                  [CLOSE]
                </button>
                <button
                  onClick={() => {
                    setActiveModalProject(null);
                    onGetStarted();
                  }}
                  className="px-5 py-2 rounded-xl bg-white text-black font-bold hover:bg-zinc-200 cursor-pointer shadow-lg"
                >
                  [INITIALIZE APPARATUS]
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
