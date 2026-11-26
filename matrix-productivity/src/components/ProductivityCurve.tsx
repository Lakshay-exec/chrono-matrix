import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Task, ProductivityPoint } from '../types';
import { calculateCompoundingTrajectory } from '../services/storage';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles, 
  CheckCircle2, 
  Sliders, 
  Calculator
} from 'lucide-react';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { playTactileClick } from '../services/audioHaptics';

interface ProductivityCurveProps {
  tasks: Task[];
  potatoMode: boolean;
}

type TimeHorizon = 7 | 14 | 30 | 90 | 365;

export const ProductivityCurve: React.FC<ProductivityCurveProps> = ({
  tasks,
}) => {
  const [horizon, setHorizon] = useState<TimeHorizon>(30);
  const [isSimulatorMode, setIsSimulatorMode] = useState(false);
  const [simulatedDisciplineRate, setSimulatedDisciplineRate] = useState(100); // 0 - 100%
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Compute curve data: either real logged trajectory or simulated compounding projection
  const data: ProductivityPoint[] = useMemo(() => {
    if (isSimulatorMode) {
      // Mathematical compounding simulation: base 100
      // Daily factor = (1 + (simulatedRate / 100 - 0.5) * 0.02)
      // e.g. at 100% => 1.01 daily (+1%), at 0% => 0.99 daily (-1%), at 50% => 1.00 daily
      const dailyFactor = 1 + ((simulatedDisciplineRate - 50) / 50) * 0.01;
      const pts: ProductivityPoint[] = [];
      let currentMultiplier = 1.0;
      const now = new Date();

      for (let i = 0; i < horizon; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        
        pts.push({
          date: ds,
          score: Number((currentMultiplier * 100).toFixed(2)),
          tasksCompleted: Math.round((simulatedDisciplineRate / 100) * 4),
          totalTasks: 4,
        });
        currentMultiplier *= dailyFactor;
      }
      return pts;
    }

    return calculateCompoundingTrajectory(tasks, horizon);
  }, [tasks, horizon, isSimulatorMode, simulatedDisciplineRate]);

  const latestScore = data[data.length - 1]?.score || 100.0;
  const initialScore = data[0]?.score || 100.0;
  const netDelta = Number((latestScore - initialScore).toFixed(1));
  const isPositive = netDelta >= 0;

  const minScore = Math.min(...data.map((d) => d.score), 80);
  const maxScore = Math.max(...data.map((d) => d.score), 120);
  const range = maxScore - minScore || 1;

  const width = 800;
  const height = 280;
  const paddingX = 40;
  const paddingY = 35;

  const points = data.map((d, i) => {
    const x = paddingX + (i / Math.max(data.length - 1, 1)) * (width - 2 * paddingX);
    const y = height - paddingY - ((d.score - minScore) / range) * (height - 2 * paddingY);
    return { x, y, data: d, index: i };
  });

  const pathD = points.reduce((acc, curr, idx) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    const prev = points[idx - 1];
    const cpx1 = prev.x + (curr.x - prev.x) / 2;
    const cpy1 = prev.y;
    const cpx2 = prev.x + (curr.x - prev.x) / 2;
    const cpy2 = curr.y;
    return `${acc} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${curr.x} ${curr.y}`;
  }, '');

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  const baselineY = height - paddingY - ((100.0 - minScore) / range) * (height - 2 * paddingY);

  // SVG Mouse Move for continuous crosshair tracking
  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * width;
    
    // Find closest point by X coordinate
    let closestIdx = 0;
    let minDistance = Infinity;
    points.forEach((p, idx) => {
      const dist = Math.abs(p.x - mouseX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });
    setHoveredIndex(closestIdx);
  };

  const activeHoverPoint = hoveredIndex !== null ? points[hoveredIndex] : points[points.length - 1];

  return (
    <div className="w-full space-y-4">
      {/* ─── 1. Header with Simulator Toggle & Interactive Horizon Tabs ─── */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl liquid-glass border border-white/10"
      >
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
              1% Compounding Trajectory
            </h2>
            {isSimulatorMode && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                SIMULATION ACTIVE
              </span>
            )}
          </div>
          <p className="text-[11px] font-mono opacity-50 mt-0.5 text-white">
            {isSimulatorMode 
              ? `Interactive Horizon Projection: Modeling ${simulatedDisciplineRate}% Daily Execution Target`
              : 'Empirical velocity curve linked to actual local check-in records'}
          </p>
        </div>

        {/* Interactive Controls Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Simulator Mode Toggle */}
          <button
            onClick={() => {
              playTactileClick();
              setIsSimulatorMode(!isSimulatorMode);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
              isSimulatorMode
                ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                : 'bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/[0.08] border border-white/10'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{isSimulatorMode ? 'Exit Simulator' : 'What-If Simulator'}</span>
          </button>

          {/* Time Horizon Segmented Tabs */}
          <div className="flex items-center p-0.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono">
            {([7, 14, 30, 90, 365] as TimeHorizon[]).map((h) => (
              <button
                key={h}
                onClick={() => {
                  playTactileClick();
                  setHorizon(h);
                }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  horizon === h
                    ? 'bg-white text-black font-bold shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {h === 365 ? '365D Proj' : `${h}D`}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ─── 2. Interactive Simulator Drawer (When Simulator Mode Active) ─── */}
      <AnimatePresence>
        {isSimulatorMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 sm:p-5 rounded-2xl liquid-glass border border-amber-500/25 bg-amber-500/[0.03] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-amber-300">
                  <Sliders className="w-4 h-4" />
                  <span className="font-bold">Model Daily Discipline Rate:</span>
                  <span className="text-sm font-bold text-white px-2 py-0.5 rounded-md bg-white/[0.08]">
                    {simulatedDisciplineRate}%
                  </span>
                </div>
                <div className="text-[11px] text-white/60">
                  {simulatedDisciplineRate >= 80 ? (
                    <span className="text-emerald-400 font-semibold">Parabolic compounding zone (1.01^N)</span>
                  ) : simulatedDisciplineRate >= 50 ? (
                    <span className="text-amber-300 font-semibold">Linear baseline maintenance</span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Entropic decay zone (0.99^N)</span>
                  )}
                </div>
              </div>

              {/* Tactile Range Slider */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-rose-400">0% (Decay)</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={simulatedDisciplineRate}
                  onChange={(e) => {
                    setSimulatedDisciplineRate(Number(e.target.value));
                    playTactileClick();
                  }}
                  className="flex-1 accent-amber-400 cursor-pointer h-2 bg-white/10 rounded-lg"
                />
                <span className="text-[10px] font-mono text-emerald-400">100% (37.78×)</span>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10px] font-mono text-white/40 uppercase">Quick Presets:</span>
                {[
                  { label: '100% Spartan Sovereign', val: 100 },
                  { label: '85% Elite Compounding', val: 85 },
                  { label: '50% Stagnant Neutral', val: 50 },
                  { label: '25% Severe Breach', val: 25 },
                ].map((p) => (
                  <button
                    key={p.val}
                    onClick={() => {
                      setSimulatedDisciplineRate(p.val);
                      playTactileClick();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10px] font-mono text-white/70 hover:text-white transition-all cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── 3. Minimal 3D Tilt Stat Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <InteractiveTiltCard glowColor="rgba(16, 185, 129, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>{isSimulatorMode ? 'Projected Multiplier' : 'Multiplier'}</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
                {(latestScore / 100).toFixed(2)}×
              </span>
              <span className="text-xs font-mono">
                {isPositive ? (
                  <span className="text-emerald-400 font-semibold inline-flex items-center">
                    <ArrowUpRight className="w-3 h-3" />+{netDelta}%
                  </span>
                ) : (
                  <span className="text-rose-400 font-semibold inline-flex items-center">
                    <ArrowDownRight className="w-3 h-3" />{netDelta}%
                  </span>
                )}
              </span>
            </div>
          </div>
        </InteractiveTiltCard>

        <InteractiveTiltCard glowColor="rgba(251, 191, 36, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>Peak Velocity</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
                {maxScore.toFixed(1)}
              </span>
            </div>
          </div>
        </InteractiveTiltCard>

        <InteractiveTiltCard glowColor="rgba(34, 211, 238, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>Discipline Rate</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
                {isSimulatorMode
                  ? `${simulatedDisciplineRate}%`
                  : `${Math.round(
                      (data.reduce((acc, d) => acc + (d.totalTasks > 0 ? d.tasksCompleted / d.totalTasks : 0), 0) / (data.length || 1)) * 100
                    )}%`}
              </span>
            </div>
          </div>
        </InteractiveTiltCard>
      </div>

      {/* ─── 4. Interactive Magnetic SVG Chart with Crosshair Laser ─── */}
      <InteractiveTiltCard glowColor="rgba(16, 185, 129, 0.2)">
        <div className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest opacity-40 text-white">
                {horizon}-DAY VECTOR TRAJECTORY
              </span>
              <span className="text-[10px] text-cyan-400/80 hidden sm:inline">
                • Move mouse over chart to track daily points
              </span>
            </div>
            <div className="flex items-center gap-4 opacity-60 text-white">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-emerald-400 rounded-full inline-block shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> 
                {isSimulatorMode ? 'Simulated Horizon' : 'Compounding Vector'}
              </span>
              <span className="flex items-center gap-1.5 opacity-50">
                <span className="w-2.5 h-px border-t border-dashed border-white inline-block" /> Baseline (1.00×)
              </span>
            </div>
          </div>

          <div className="relative w-full overflow-hidden">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${height}`}
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setHoveredIndex(null)}
              className="w-full h-52 sm:h-72 overflow-visible cursor-crosshair select-none"
            >
              <defs>
                <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="crosshairGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
                  <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Baseline 100 dashed guide */}
              <line
                x1={paddingX}
                y1={baselineY}
                x2={width - paddingX}
                y2={baselineY}
                stroke="white"
                strokeDasharray="4 4"
                strokeOpacity="0.2"
                strokeWidth="1"
              />

              {/* Area Fill */}
              {areaD && (
                <motion.path 
                  d={areaD} 
                  fill="url(#curveGradient)" 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                />
              )}

              {/* Main Glowing Neon Path */}
              {pathD && (
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={isSimulatorMode ? '#fbbf24' : '#10b981'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ 
                    filter: isSimulatorMode 
                      ? 'drop-shadow(0 0 10px rgba(251,191,36,0.8))' 
                      : 'drop-shadow(0 0 10px rgba(16,185,129,0.8))' 
                  }}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                />
              )}

              {/* Vertical Laser Crosshair tracking active point */}
              {activeHoverPoint && (
                <g>
                  <line
                    x1={activeHoverPoint.x}
                    y1={paddingY}
                    x2={activeHoverPoint.x}
                    y2={height - paddingY}
                    stroke="url(#crosshairGradient)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  {/* Glowing Target Reticle */}
                  <circle
                    cx={activeHoverPoint.x}
                    cy={activeHoverPoint.y}
                    r={7}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                    className="animate-ping opacity-75"
                  />
                  <circle
                    cx={activeHoverPoint.x}
                    cy={activeHoverPoint.y}
                    r={5}
                    fill="#ffffff"
                    stroke="#22d3ee"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Point Nodes */}
              {points.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={hoveredIndex === i ? 6 : 2.5}
                  className="transition-all fill-emerald-400"
                  opacity={hoveredIndex === i ? 1 : 0.4}
                />
              ))}
            </svg>

            {/* Pinned Telemetry Pill HUD above the crosshair */}
            {activeHoverPoint && (
              <div className="absolute top-2 right-4 p-3.5 rounded-2xl liquid-glass text-xs font-mono shadow-2xl border border-white/20 pointer-events-none space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="opacity-60 text-white">{activeHoverPoint.data.date}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                    {(activeHoverPoint.data.score / 100).toFixed(2)}× Multiplier
                  </span>
                </div>
                <div className="font-bold text-white text-base">
                  Score: <span className="text-emerald-400">{activeHoverPoint.data.score}</span> pts
                </div>
                <div className="text-[10px] opacity-70 text-white">
                  Rituals: {activeHoverPoint.data.tasksCompleted} / {activeHoverPoint.data.totalTasks} ({activeHoverPoint.data.totalTasks > 0 ? Math.round((activeHoverPoint.data.tasksCompleted / activeHoverPoint.data.totalTasks) * 100) : 0}%)
                </div>
              </div>
            )}
          </div>
        </div>
      </InteractiveTiltCard>
    </div>
  );
};
