import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Task, ProductivityPoint } from '../types';
import { calculateCompoundingTrajectory } from '../services/storage';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface ProductivityCurveProps {
  tasks: Task[];
  potatoMode: boolean;
}

export const ProductivityCurve: React.FC<ProductivityCurveProps> = ({
  tasks,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<ProductivityPoint | null>(null);

  const data = useMemo(() => {
    return calculateCompoundingTrajectory(tasks, 30);
  }, [tasks]);

  const latestScore = data[data.length - 1]?.score || 100.0;
  const initialScore = data[0]?.score || 100.0;
  const netDelta = Number((latestScore - initialScore).toFixed(1));
  const isPositive = netDelta >= 0;

  const minScore = Math.min(...data.map((d) => d.score), 90);
  const maxScore = Math.max(...data.map((d) => d.score), 115);
  const range = maxScore - minScore || 1;

  const width = 800;
  const height = 260;
  const paddingX = 35;
  const paddingY = 30;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - ((d.score - minScore) / range) * (height - 2 * paddingY);
    return { x, y, data: d };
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

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  const baselineY = height - paddingY - ((100.0 - minScore) / range) * (height - 2 * paddingY);

  return (
    <div className="w-full space-y-4">
      {/* Section Header */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 sm:p-5 rounded-2xl liquid-glass border border-white/10"
      >
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
            1% Compounding Trajectory
          </h2>
          <p className="text-[11px] font-mono opacity-50 mt-0.5 text-white">
            Differential atomic momentum curve: (1.01)³⁶⁵ = 37.78× vs (0.99)³⁶⁵ = 0.03×
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono text-xs font-bold self-start sm:self-auto shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>+3,678% Compounded Gain</span>
        </div>
      </motion.div>

      {/* Minimal Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
            <span>Multiplier</span>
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
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
            <span>Peak Velocity</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="pt-1">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {maxScore.toFixed(1)}
            </span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
            <span>Discipline Rate</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="pt-1">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {Math.round(
                (data.reduce((acc, d) => acc + (d.totalTasks > 0 ? d.tasksCompleted / d.totalTasks : 0), 0) / (data.length || 1)) * 100
              )}%
            </span>
          </div>
        </motion.div>
      </div>

      {/* Minimal SVG Chart Container */}
      <motion.div 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-center justify-between mb-4 text-xs font-mono">
          <span className="text-[10px] uppercase tracking-widest opacity-40 text-white">30-DAY COMPONENT VECTOR</span>
          <div className="flex items-center gap-4 opacity-60 text-white">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 bg-emerald-400 rounded-full inline-block shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> Compounding Trajectory
            </span>
            <span className="flex items-center gap-1.5 opacity-50">
              <span className="w-2.5 h-px border-t border-dashed border-white inline-block" /> Baseline (1.00×)
            </span>
          </div>
        </div>

        <div className="relative w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-48 sm:h-64 overflow-visible"
          >
            <defs>
              <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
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
            <motion.path 
              d={areaD} 
              fill="url(#curveGradient)" 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.35, ease: 'easeOut' }}
            />

            {/* Main Path Stroke Animated */}
            <motion.path
              d={pathD}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 8px rgba(16,185,129,0.7))' }}
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Hover Points with Stagger Scale */}
            {points.map((p, i) => (
              <motion.circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={hoveredPoint?.date === p.data.date ? 6 : 3}
                className="cursor-pointer transition-all fill-emerald-400"
                opacity={hoveredPoint?.date === p.data.date ? 1 : 0.7}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.02 }}
                onMouseEnter={() => setHoveredPoint(p.data)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}
          </svg>

          {/* Point Tooltip */}
          {hoveredPoint && (
            <div className="absolute top-2 right-4 p-3 rounded-2xl liquid-glass text-xs font-mono shadow-2xl border border-white/20 pointer-events-none">
              <div className="opacity-60 text-white">{hoveredPoint.date}</div>
              <div className="font-bold text-emerald-400 mt-0.5 text-sm">
                Score: {hoveredPoint.score} pts
              </div>
              <div className="text-[10px] opacity-70 mt-0.5 text-white">
                Completed: {hoveredPoint.tasksCompleted} / {hoveredPoint.totalTasks} ({hoveredPoint.totalTasks > 0 ? Math.round((hoveredPoint.tasksCompleted / hoveredPoint.totalTasks) * 100) : 0}%)
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
