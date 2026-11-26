import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Task, DailyJournalEntry, PunishmentRecord, SleepRecord } from '../types';
import { MonthlyScheduler } from './MonthlyScheduler';
import { ProductivityCurve } from './ProductivityCurve';
import { SleepTracker } from './SleepTracker';
import { PunishmentsWidget } from './PunishmentsWidget';
import { 
  Film, 
  TrendingUp, 
  Moon, 
  ShieldAlert, 
  ChevronDown, 
  ChevronUp, 
  Radio, 
  Compass
} from 'lucide-react';

interface CinematicDashboardScrollerProps {
  tasks: Task[];
  journal?: Record<string, DailyJournalEntry>;
  punishments?: PunishmentRecord[];
  sleepRecords: SleepRecord[];
  onToggleCell: (taskId: string, dayKey: string) => void;
  onAddTaskClick: () => void;
  onDeleteTask: (id: string) => void;
  onOpenResetModal: () => void;
  onSaveSleep: (rec: SleepRecord) => void;
  onMarkServed: (id: string) => void;
  activeSection: string;
  onSectionChange: (id: string) => void;
  potatoMode?: boolean;
}

interface ActMeta {
  id: string;
  actNumber: string;
  title: string;
  subtitle: string;
  quote: string;
  ambientTone: string;
  color: string;
  accentGlow: string;
  icon: React.ElementType;
}

const ACTS: ActMeta[] = [
  {
    id: 'section-matrix',
    actNumber: 'ACT I',
    title: 'THE MONOLITHIC RITUAL',
    subtitle: 'High-Velocity Execution Grid',
    quote: '"We are what we repeatedly do. Excellence, then, is not an act, but a habit."',
    ambientTone: 'CYAN OBSIDIAN',
    color: '#22d3ee',
    accentGlow: 'rgba(34, 211, 238, 0.25)',
    icon: Compass,
  },
  {
    id: 'section-curve',
    actNumber: 'ACT II',
    title: 'THE 37.78× SINGULARITY',
    subtitle: 'Exponential Momentum Geometry',
    quote: '"Differential atomic momentum: (1.01)³⁶⁵ yields thirty-seven fold sovereignty."',
    ambientTone: 'JADE SINGULARITY',
    color: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.3)',
    icon: TrendingUp,
  },
  {
    id: 'section-sleep',
    actNumber: 'ACT III',
    title: 'CIRCADIAN DEEP RECOVERY',
    subtitle: 'Sub-Conscious Memory Consolidation',
    quote: '"Sleep is the sovereign biological foundation of neural architecture."',
    ambientTone: 'INDIGO TWILIGHT',
    color: '#818cf8',
    accentGlow: 'rgba(129, 140, 248, 0.25)',
    icon: Moon,
  },
  {
    id: 'section-accountability',
    actNumber: 'ACT IV',
    title: 'THE DISCIPLINE TRIBUNAL',
    subtitle: 'Immutable 48-Hour Breach Law',
    quote: '"Freedom without discipline is self-destruction. The tribunal demands restitution."',
    ambientTone: 'SOVEREIGN VERDICT',
    color: '#f43f5e',
    accentGlow: 'rgba(244, 63, 94, 0.25)',
    icon: ShieldAlert,
  },
];

export const CinematicDashboardScroller: React.FC<CinematicDashboardScrollerProps> = ({
  tasks,
  journal,
  punishments = [],
  sleepRecords,
  onToggleCell,
  onAddTaskClick,
  onDeleteTask,
  onOpenResetModal,
  onSaveSleep,
  onMarkServed,
  activeSection,
  onSectionChange,
  potatoMode = false,
}) => {
  const [currentActIdx, setCurrentActIdx] = useState(() => {
    const idx = ACTS.findIndex((a) => a.id === activeSection);
    return idx >= 0 ? idx : 0;
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrollCooldown, setScrollCooldown] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync prop changes
  useEffect(() => {
    const idx = ACTS.findIndex((a) => a.id === activeSection);
    if (idx >= 0 && idx !== currentActIdx) {
      setCurrentActIdx(idx);
    }
  }, [activeSection]);

  // Live cinematic timecode counter
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const diff = Date.now() - start;
      const ms = Math.floor((diff % 1000) / 41); // 24 FPS frames
      const s = Math.floor((diff / 1000) % 60);
      const m = Math.floor((diff / 60000) % 60);
      const h = Math.floor(diff / 3600000);
      const p = (n: number) => String(n).padStart(2, '0');
      setTimecode(`${p(h)}:${p(m)}:${p(s)}:${p(ms)}`);
    }, 41);
    return () => clearInterval(interval);
  }, []);

  const changeAct = useCallback(
    (newIdx: number) => {
      if (newIdx < 0 || newIdx >= ACTS.length || isTransitioning) return;
      setIsTransitioning(true);
      setCurrentActIdx(newIdx);
      onSectionChange(ACTS[newIdx].id);

      // Brief cinematic shutter effect
      setTimeout(() => {
        setIsTransitioning(false);
      }, 700);
    },
    [isTransitioning, onSectionChange]
  );

  // Wheel scrub navigation between movie acts
  const handleWheel = (e: React.WheelEvent) => {
    if (scrollCooldown || isTransitioning) return;
    if (Math.abs(e.deltaY) < 40) return;

    // Check if the inner content has reached its top or bottom scroll boundary
    const activeScrollEl = containerRef.current?.querySelector('.cinematic-inner-scroll');
    if (activeScrollEl) {
      const isAtTop = activeScrollEl.scrollTop <= 4;
      const isAtBottom =
        activeScrollEl.scrollTop + activeScrollEl.clientHeight >= activeScrollEl.scrollHeight - 6;

      if (e.deltaY > 50 && isAtBottom) {
        if (currentActIdx < ACTS.length - 1) {
          setScrollCooldown(true);
          changeAct(currentActIdx + 1);
          setTimeout(() => setScrollCooldown(false), 800);
        }
      } else if (e.deltaY < -50 && isAtTop) {
        if (currentActIdx > 0) {
          setScrollCooldown(true);
          changeAct(currentActIdx - 1);
          setTimeout(() => setScrollCooldown(false), 800);
        }
      }
    } else {
      // Direct act scrub
      if (e.deltaY > 50 && currentActIdx < ACTS.length - 1) {
        setScrollCooldown(true);
        changeAct(currentActIdx + 1);
        setTimeout(() => setScrollCooldown(false), 800);
      } else if (e.deltaY < -50 && currentActIdx > 0) {
        setScrollCooldown(true);
        changeAct(currentActIdx - 1);
        setTimeout(() => setScrollCooldown(false), 800);
      }
    }
  };

  const currentAct = ACTS[currentActIdx];

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      className="relative flex-1 w-full min-h-0 flex flex-col overflow-hidden select-none bg-[#08080a]"
      style={{ perspective: '1200px' }}
    >
      {/* ─── 1. Cinematic Anamorphic Horizon Lighting ─── */}
      <div 
        className="absolute top-0 left-0 right-0 h-[2px] z-40 transition-all duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, ${currentAct.color}, transparent)`,
          boxShadow: `0 0 16px ${currentAct.color}`,
        }}
      />
      <div 
        className="absolute bottom-0 left-0 right-0 h-[2px] z-40 transition-all duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, ${currentAct.color}, transparent)`,
          boxShadow: `0 0 16px ${currentAct.color}`,
        }}
      />

      {/* ─── 2. Volumetric Stage Atmosphere Spotlight ─── */}
      <motion.div
        key={currentAct.id}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
      >
        <div 
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full blur-[120px] opacity-20 transition-all duration-1000"
          style={{ background: currentAct.color }}
        />
        <div 
          className="absolute -bottom-32 right-1/4 w-[500px] h-[350px] rounded-full blur-[140px] opacity-15 transition-all duration-1000"
          style={{ background: currentAct.color }}
        />
      </motion.div>

      {/* ─── 3. Director's Cinematic Telemetry HUD ─── */}
      <div className="shrink-0 w-full px-4 sm:px-6 py-2.5 z-30 flex items-center justify-between border-b border-white/[0.06] bg-black/40 backdrop-blur-md text-[10px] sm:text-[11px] font-mono">
        {/* Left: Recording Beacon & Timecode */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
            <span className="font-bold tracking-wider uppercase text-[10px]">REC</span>
          </div>
          <span className="text-white/30 hidden sm:inline">|</span>
          <div className="flex items-center gap-1.5 text-white/70">
            <Film className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold tracking-widest text-cyan-300 tabular-nums">{timecode}</span>
            <span className="opacity-40 text-[9px] uppercase hidden sm:inline">24 FPS</span>
          </div>
        </div>

        {/* Center: Active Act Title Capsule */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 shadow-inner">
          <span className="font-bold text-white tracking-widest uppercase">{currentAct.actNumber}</span>
          <span className="text-white/30">·</span>
          <span className="font-serif-app italic tracking-wide text-white/90 hidden xs:inline">{currentAct.title}</span>
          <span 
            className="w-1.5 h-1.5 rounded-full" 
            style={{ backgroundColor: currentAct.color, boxShadow: `0 0 6px ${currentAct.color}` }}
          />
        </div>

        {/* Right: Ambient Tone & Scene Switcher */}
        <div className="flex items-center gap-2">
          <span className="opacity-40 uppercase hidden md:inline text-[9px]">ATMOSPHERE:</span>
          <span 
            className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border"
            style={{ 
              color: currentAct.color, 
              borderColor: `${currentAct.color}40`, 
              backgroundColor: `${currentAct.color}15` 
            }}
          >
            {currentAct.ambientTone}
          </span>

          {/* Quick Act Jump Controls */}
          <div className="flex items-center gap-1 ml-1">
            <button
              onClick={() => changeAct(currentActIdx - 1)}
              disabled={currentActIdx === 0}
              className="p-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-20 disabled:cursor-not-allowed text-white/70 hover:text-white transition-all cursor-pointer"
              title="Previous Act"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => changeAct(currentActIdx + 1)}
              disabled={currentActIdx === ACTS.length - 1}
              className="p-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-20 disabled:cursor-not-allowed text-white/70 hover:text-white transition-all cursor-pointer"
              title="Next Act"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ─── 4. Main 3D Camera Stage (The Movie Scene) ─── */}
      <div className="flex-1 w-full min-h-0 relative flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Floating Right Film-Strip Act Scrubber */}
        <div className="hidden xl:flex absolute right-4 top-1/2 -translate-y-1/2 flex-col items-end gap-3 z-30 pointer-events-auto">
          {ACTS.map((act, idx) => {
            const isCur = idx === currentActIdx;
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => changeAct(idx)}
                className={`group flex items-center gap-2.5 text-right transition-all duration-300 cursor-pointer ${
                  isCur ? 'scale-105' : 'opacity-40 hover:opacity-80'
                }`}
              >
                <div className="flex flex-col items-end">
                  <span className={`text-[10px] font-mono tracking-wider ${isCur ? 'font-bold text-white' : 'text-white/60'}`}>
                    {act.actNumber}
                  </span>
                  <span className="text-[9px] font-serif-app italic text-white/50 max-w-[120px] truncate">
                    {act.subtitle}
                  </span>
                </div>
                <div 
                  className={`w-7 h-7 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                    isCur 
                      ? 'bg-white text-black font-bold shadow-[0_0_15px_rgba(255,255,255,0.4)] border-white' 
                      : 'bg-white/[0.03] text-white/60 border-white/10 group-hover:border-white/30'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* The Animated Act Canvas */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentAct.id}
            initial={{ opacity: 0, scale: 0.93, y: 35, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, y: -30, filter: 'blur(8px)' }}
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-full h-full max-w-6xl mx-auto flex flex-col justify-start relative z-10"
          >
            {/* Act Introduction Card Banner */}
            <motion.div 
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="shrink-0 mb-3 px-4 py-2.5 rounded-2xl liquid-glass border border-white/10 flex items-center justify-between text-xs font-mono"
            >
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-md bg-white text-black font-bold text-[10px] tracking-wider uppercase">
                  SCENE 0{currentActIdx + 1}
                </span>
                <p className="font-serif-app italic text-white/70 text-xs sm:text-sm truncate">
                  {currentAct.quote}
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2 opacity-50 text-[10px]">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                <span>SCROLL WHEEL TO SCRUB SCENE</span>
              </div>
            </motion.div>

            {/* Inner Module Scroll Container */}
            <div 
              className="cinematic-inner-scroll flex-1 w-full overflow-y-auto overflow-x-hidden pr-1 pb-4"
              style={{ scrollbarGutter: 'stable' }}
            >
              {currentAct.id === 'section-matrix' && (
                <div className="space-y-4">
                  <MonthlyScheduler
                    tasks={tasks}
                    journal={journal}
                    punishments={punishments}
                    onToggleCell={onToggleCell}
                    onAddTaskClick={onAddTaskClick}
                    onDeleteTask={onDeleteTask}
                    onNavigateToTribunal={() => changeAct(3)}
                    onOpenResetModal={onOpenResetModal}
                    potatoMode={potatoMode}
                  />
                </div>
              )}

              {currentAct.id === 'section-curve' && (
                <div className="space-y-4">
                  <ProductivityCurve
                    tasks={tasks}
                    potatoMode={potatoMode}
                  />
                </div>
              )}

              {currentAct.id === 'section-sleep' && (
                <div className="space-y-4">
                  <SleepTracker
                    records={sleepRecords}
                    onSaveRecord={onSaveSleep}
                  />
                </div>
              )}

              {currentAct.id === 'section-accountability' && (
                <div className="space-y-4">
                  <PunishmentsWidget
                    punishments={punishments}
                    onMarkServed={onMarkServed}
                    onOpenResetModal={onOpenResetModal}
                  />
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ─── 5. Bottom Cinema Scrub Bar ─── */}
      <div className="shrink-0 w-full px-4 sm:px-6 py-2 border-t border-white/[0.06] bg-black/50 backdrop-blur-xl z-30 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="opacity-40 uppercase text-[10px]">SCENE PROGRESSION:</span>
          <div className="flex items-center gap-2">
            {ACTS.map((act, i) => (
              <button
                key={act.id}
                onClick={() => changeAct(i)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  i === currentActIdx
                    ? 'w-10 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                    : 'w-4 bg-white/20 hover:bg-white/50'
                }`}
                title={`Jump to ${act.actNumber}: ${act.title}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-white/40">
            {currentActIdx + 1} OF {ACTS.length} SCENES
          </span>
          <button
            onClick={() => changeAct((currentActIdx + 1) % ACTS.length)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white text-black font-bold text-xs font-mono transition-all hover:bg-white/90 shadow-sm cursor-pointer"
          >
            <span>Next Scene</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
