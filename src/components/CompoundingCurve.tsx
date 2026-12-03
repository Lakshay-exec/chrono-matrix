import { useMemo, useState } from 'react';
import { Ritual } from '../types';
import { getLastNDays } from '../lib/dateUtils';

interface CompoundingCurveProps {
  rituals: Ritual[];
}

export function CompoundingCurve({ rituals }: CompoundingCurveProps) {
  const [horizon, setHorizon] = useState<30 | 90 | 365>(90);
  const [whatIfConsistency, setWhatIfConsistency] = useState<number>(80);

  // Actual 30-day average execution rate
  const actualRate = useMemo(() => {
    if (rituals.length === 0) return 0;
    const days = getLastNDays(30);
    let done = 0;
    let total = 0;
    for (const d of days) {
      for (const r of rituals) {
        if (r.createdAt <= d) {
          total++;
          if (r.history[d] === 'done') done++;
        }
      }
    }
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [rituals]);

  // Compute SVG polyline points for ideal (1.01^n), degeneration (0.99^n), and projected (based on whatIfConsistency)
  const chartData = useMemo(() => {
    const width = 760;
    const height = 280;
    const padX = 42;
    const padY = 24;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const steps = 40;
    const maxMultiplier = Math.pow(1.01, horizon);

    // Map consistency 0..100 -> daily factor between 0.99 and 1.01
    const simDailyFactor = 0.99 + (whatIfConsistency / 100) * 0.02;
    const actualDailyFactor = 0.99 + (actualRate / 100) * 0.02;

    const toPoints = (factor: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const day = (i / steps) * horizon;
        const val = Math.pow(factor, day);
        const x = padX + (i / steps) * innerW;
        const normY = Math.min(1, Math.max(0, val / maxMultiplier));
        const y = padY + innerH - normY * innerH;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return {
      width,
      height,
      padX,
      padY,
      innerW,
      innerH,
      idealPts: toPoints(1.01),
      decayPts: toPoints(0.99),
      simPts: toPoints(simDailyFactor),
      actualPts: toPoints(actualDailyFactor),
      idealEnd: Math.pow(1.01, horizon).toFixed(2),
      decayEnd: Math.pow(0.99, horizon).toFixed(2),
      simEnd: Math.pow(simDailyFactor, horizon).toFixed(2),
      actualEnd: Math.pow(actualDailyFactor, horizon).toFixed(2),
    };
  }, [horizon, whatIfConsistency, actualRate]);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Ideal (1.01^{horizon})</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-emerald-500">
            {chartData.idealEnd}×
          </p>
          <p className="mt-1 text-xs text-zinc-500">1% daily compounding</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Your Pace ({actualRate}%)</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-cyan-500">
            {chartData.actualEnd}×
          </p>
          <p className="mt-1 text-xs text-zinc-500">Based on 30-day execution</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">What-If ({whatIfConsistency}%)</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-zinc-900 dark:text-white">
            {chartData.simEnd}×
          </p>
          <p className="mt-1 text-xs text-zinc-500">Simulated trajectory</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Decay (0.99^{horizon})</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-rose-500">
            {chartData.decayEnd}×
          </p>
          <p className="mt-1 text-xs text-zinc-500">1% daily degeneration</p>
        </div>
      </div>

      {/* Interactive Chart Card */}
      <div className="rounded-2xl border border-zinc-200 bg-white/80 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              The 1% Compounding Trajectory
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              (1.01)³⁶⁵ = 37.78× growth vs. (0.99)³⁶⁵ = 0.03× decay
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-zinc-200 p-1 dark:border-white/[0.08]">
            {([30, 90, 365] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`font-mono-tabular rounded-lg px-3 py-1 text-xs font-medium transition ${
                  horizon === h
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                }`}
              >
                {h}D
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartData.width} ${chartData.height}`}
            className="h-64 w-full min-w-[520px]"
          >
            {/* Horizontal grid lines */}
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const y = chartData.padY + chartData.innerH * (1 - frac);
              return (
                <line
                  key={frac}
                  x1={chartData.padX}
                  x2={chartData.width - chartData.padX}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={0.08}
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Decay Curve */}
            <polyline
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2"
              strokeDasharray="5 5"
              points={chartData.decayPts}
            />

            {/* Simulated Curve */}
            <polyline
              fill="none"
              stroke="#a1a1aa"
              strokeWidth="2"
              strokeDasharray="3 3"
              points={chartData.simPts}
            />

            {/* Actual Pace Curve */}
            <polyline
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.75"
              points={chartData.actualPts}
            />

            {/* Ideal 1.01^n Curve */}
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              points={chartData.idealPts}
            />
          </svg>
        </div>

        {/* What-If Simulator Slider */}
        <div className="mt-6 flex flex-col gap-2 border-t border-zinc-200 pt-5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            What-If Consistency Simulator:{' '}
            <span className="font-mono-tabular text-cyan-500">{whatIfConsistency}%</span> daily execution
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={whatIfConsistency}
            onChange={(e) => setWhatIfConsistency(Number(e.target.value))}
            className="w-full accent-cyan-400 sm:w-64"
          />
        </div>
      </div>
    </div>
  );
}
