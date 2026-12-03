import { useMemo, useState } from 'react';
import { Activity, Moon, Plus, Trash2 } from 'lucide-react';
import { SleepQuality, SleepRecord } from '../types';
import { computeSleepDuration, formatShortDate, getLastNDays, toDateKey } from '../lib/dateUtils';

interface SleepTrackerProps {
  records: SleepRecord[];
  onAddRecord: (record: Omit<SleepRecord, 'id'>) => void;
  onDeleteRecord: (id: string) => void;
}

const QUALITIES: SleepQuality[] = ['Deep', 'Restful', 'Fragmented', 'Restless'];

export function SleepTracker({ records, onAddRecord, onDeleteRecord }: SleepTrackerProps) {
  const [date, setDate] = useState(toDateKey());
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [quality, setQuality] = useState<SleepQuality>('Restful');
  const [isNap, setIsNap] = useState(false);
  const [steps, setSteps] = useState('');
  const [activeMinutes, setActiveMinutes] = useState('');
  const [notes, setNotes] = useState('');

  const last14Days = useMemo(() => getLastNDays(14), []);

  const avgDuration = useMemo(() => {
    const mainSleeps = records.filter((r) => !r.isNap);
    if (mainSleeps.length === 0) return '0.0';
    const sum = mainSleeps.reduce((acc, r) => acc + r.durationHours, 0);
    return (sum / mainSleeps.length).toFixed(1);
  }, [records]);

  const totalSteps = useMemo(
    () => records.reduce((acc, r) => acc + (r.steps ?? 0), 0),
    [records]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const durationHours = computeSleepDuration(bedTime, wakeTime);
    onAddRecord({
      date,
      bedTime,
      wakeTime,
      durationHours,
      quality,
      isNap,
      steps: steps ? Number(steps) : undefined,
      activeMinutes: activeMinutes ? Number(activeMinutes) : undefined,
      notes: notes.trim() || undefined,
    });
    setNotes('');
    setSteps('');
    setActiveMinutes('');
  };

  const dailyHoursMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of records) {
      map[r.date] = (map[r.date] ?? 0) + r.durationHours;
    }
    return map;
  }, [records]);

  return (
    <div className="space-y-6">
      {/* Top Telemetry */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Avg Sleep Duration</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-zinc-900 dark:text-white">
            {avgDuration}h
          </p>
          <p className="mt-1 text-xs text-zinc-500">Benchmark target: 7.5h</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Logged Sessions</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-cyan-500">
            {records.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Nights &amp; recovery naps</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">Calibrated Steps</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-emerald-500">
            {totalSteps.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Cumulative logged movement</p>
        </div>
      </div>

      {/* 14-Day Benchmark Chart */}
      <div className="rounded-2xl border border-zinc-200 bg-white/80 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              14-Day Circadian Recovery
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Dashed benchmark at 7.5 hours
            </p>
          </div>
          <Moon className="h-4 w-4 text-cyan-500" />
        </div>

        <div className="relative mt-4 flex h-44 items-end gap-2 border-b border-zinc-200 pb-2 dark:border-white/[0.08]">
          {/* 7.5h benchmark line (out of 10h max) */}
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-cyan-500/40"
            style={{ bottom: '75%' }}
          />
          {last14Days.map((d) => {
            const hrs = dailyHoursMap[d] ?? 0;
            const pct = Math.min(100, (hrs / 10) * 100);
            return (
              <div key={d} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-36 w-full items-end justify-center">
                  <div
                    title={`${formatShortDate(d)}: ${hrs}h`}
                    className={`w-full max-w-[22px] rounded-t-md transition-all duration-300 ${
                      hrs >= 7.5
                        ? 'bg-emerald-500/80'
                        : hrs > 0
                          ? 'bg-cyan-400/70'
                          : 'bg-zinc-200/50 dark:bg-white/[0.05]'
                    }`}
                    style={{ height: `${Math.max(hrs > 0 ? 8 : 4, pct)}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-[10px] text-zinc-500">
                  {d.slice(8)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Log Form + History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Log Sleep &amp; Recovery
            </h3>
            <span className="font-mono-tabular text-xs text-cyan-500">
              {computeSleepDuration(bedTime, wakeTime)}h calculated
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="text-xs text-zinc-500">
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-2.5 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
              />
            </label>
            <label className="text-xs text-zinc-500">
              Bedtime
              <input
                type="time"
                value={bedTime}
                onChange={(e) => setBedTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-2.5 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
              />
            </label>
            <label className="text-xs text-zinc-500">
              Wake Time
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-2.5 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUALITIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuality(q)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  quality === q
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-500'
                    : 'border-zinc-200 text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400'
                }`}
              >
                {q}
              </button>
            ))}

            <label className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500">
              <input
                type="checkbox"
                checked={isNap}
                onChange={(e) => setIsNap(e.target.checked)}
                className="accent-cyan-400"
              />
              Midday Nap
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={0}
              placeholder="Steps (optional)"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
            />
            <input
              type="number"
              min={0}
              placeholder="Active mins (optional)"
              value={activeMinutes}
              onChange={(e) => setActiveMinutes(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
            />
          </div>

          <input
            type="text"
            placeholder="Recovery notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-900 outline-none dark:border-white/[0.08] dark:text-zinc-100"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Telemetry
          </button>
        </form>

        {/* Recent Records */}
        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Activity className="h-4 w-4 text-emerald-500" />
            Recent Sleep Logs
          </h3>
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {records.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">No sleep records logged yet.</p>
            ) : (
              [...records]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200/80 px-3.5 py-2.5 dark:border-white/[0.06]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {formatShortDate(rec.date)}
                        </span>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-300">
                          {rec.isNap ? 'Nap' : rec.quality}
                        </span>
                      </div>
                      <p className="font-mono-tabular mt-0.5 text-[11px] text-zinc-500">
                        {rec.bedTime} → {rec.wakeTime} ({rec.durationHours}h)
                        {rec.steps ? ` · ${rec.steps.toLocaleString()} steps` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="rounded p-1 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
