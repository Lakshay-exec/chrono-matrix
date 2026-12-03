import { useState } from 'react';
import { Check, Flame, Lock, Plus, Trash2 } from 'lucide-react';
import { DailyReflection, Ritual, RitualCategory, SanctionRecord } from '../types';
import { calculateRitualStreak } from '../lib/accountability';
import { getDayLabel, getLastNDays, toDateKey } from '../lib/dateUtils';

interface RitualMatrixProps {
  rituals: Ritual[];
  sanctions: SanctionRecord[];
  reflection: DailyReflection;
  onToggleCell: (ritualId: string, dateKey: string) => void;
  onAddRitual: (name: string, category: RitualCategory) => void;
  onDeleteRitual: (ritualId: string) => void;
  onUpdateReflection: (line: string, mood: DailyReflection['mood']) => void;
  onOpenTribunal: () => void;
}

const CATEGORIES: ('All' | RitualCategory)[] = [
  'All',
  'Focus',
  'Fitness',
  'Code',
  'Mind',
  'Habit',
  'Custom',
];

const QUOTES = [
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { text: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear' },
  { text: 'How long are you going to wait before you demand the best for yourself?', author: 'Epictetus' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
];

export function RitualMatrix({
  rituals,
  sanctions,
  reflection,
  onToggleCell,
  onAddRitual,
  onDeleteRitual,
  onUpdateReflection,
  onOpenTribunal,
}: RitualMatrixProps) {
  const [rangeDays, setRangeDays] = useState<7 | 30>(14 as unknown as 7 | 30);
  const [categoryFilter, setCategoryFilter] = useState<'All' | RitualCategory>('All');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<RitualCategory>('Focus');

  const viewDaysCount = rangeDays === 7 ? 7 : 30;
  const days = getLastNDays(viewDaysCount);
  const todayKey = toDateKey();
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  const lockedIds = new Set(sanctions.filter((s) => !s.served).map((s) => s.ritualId));
  const filteredRituals =
    categoryFilter === 'All'
      ? rituals
      : rituals.filter((r) => r.category === categoryFilter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddRitual(trimmed, newCategory);
    setNewName('');
  };

  const completedToday = rituals.filter((r) => r.history[todayKey] === 'done').length;
  const dailyPct = rituals.length > 0 ? Math.round((completedToday / rituals.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Quote & Telemetry Strip */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02] lg:col-span-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            Daily Doctrine
          </p>
          <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-800 dark:text-zinc-200">
            “{quote.text}”
          </p>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">— {quote.author}</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
              Today&apos;s Velocity
            </span>
            <span className="font-mono-tabular text-xs text-cyan-500">
              {completedToday}/{rituals.length}
            </span>
          </div>
          <div className="mt-3">
            <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              {dailyPct}%
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                categoryFilter === cat
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white/30 dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-200 bg-white/60 text-zinc-600 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white/60 p-1 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <button
            type="button"
            onClick={() => setRangeDays(7)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewDaysCount === 7
                ? 'bg-zinc-900 text-white dark:bg-white/15 dark:text-white'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
            }`}
          >
            7D
          </button>
          <button
            type="button"
            onClick={() => setRangeDays(30)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewDaysCount === 30
                ? 'bg-zinc-900 text-white dark:bg-white/15 dark:text-white'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
            }`}
          >
            30D
          </button>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white/80 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                <th className="sticky left-0 z-10 min-w-[210px] bg-[#fbfbfd]/95 px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500 backdrop-blur dark:bg-[#0c0c10]/95 dark:text-zinc-400">
                  Ritual
                </th>
                {days.map((day) => {
                  const isToday = day === todayKey;
                  return (
                    <th
                      key={day}
                      className={`min-w-[34px] px-1 py-3 text-center text-[10px] font-medium ${
                        isToday ? 'text-cyan-500' : 'text-zinc-500 dark:text-zinc-500'
                      }`}
                    >
                      <div>{getDayLabel(day)}</div>
                      <div className="font-mono-tabular mt-0.5 text-[11px]">
                        {day.slice(8)}
                      </div>
                    </th>
                  );
                })}
                <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Streak
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
              {filteredRituals.length === 0 ? (
                <tr>
                  <td
                    colSpan={days.length + 2}
                    className="px-4 py-10 text-center text-xs text-zinc-500"
                  >
                    No rituals in this category yet. Add one below.
                  </td>
                </tr>
              ) : (
                filteredRituals.map((ritual) => {
                  const isLocked = lockedIds.has(ritual.id);
                  const streak = calculateRitualStreak(ritual);
                  return (
                    <tr
                      key={ritual.id}
                      className="group transition hover:bg-zinc-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="sticky left-0 z-10 bg-[#fbfbfd]/95 px-4 py-3 backdrop-blur dark:bg-[#0c0c10]/95">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {ritual.name}
                              </span>
                              {isLocked && (
                                <button
                                  type="button"
                                  onClick={onOpenTribunal}
                                  title="Locked by Discipline Tribunal (2-day breach)"
                                  className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-500"
                                >
                                  <Lock className="h-2.5 w-2.5" />
                                  Locked
                                </button>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {ritual.category}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteRitual(ritual.id)}
                            title="Delete ritual"
                            className="rounded p-1 text-zinc-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>

                      {days.map((day) => {
                        const state = ritual.history[day];
                        const isDone = state === 'done';
                        const isToday = day === todayKey;
                        return (
                          <td key={day} className="px-1 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                if (isLocked) {
                                  onOpenTribunal();
                                  return;
                                }
                                onToggleCell(ritual.id, day);
                              }}
                              aria-label={`${ritual.name} on ${day}`}
                              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md border transition-all duration-150 active:scale-90 ${
                                isLocked
                                  ? 'cursor-not-allowed border-rose-500/20 bg-rose-500/5 text-rose-500/40'
                                  : isDone
                                    ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm dark:border-cyan-400/60 dark:bg-white dark:text-zinc-950'
                                    : isToday
                                      ? 'border-cyan-500/40 bg-cyan-500/5 hover:border-cyan-400'
                                      : 'border-zinc-200 bg-transparent hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25'
                              }`}
                            >
                              {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-4 py-3 text-right">
                        <span className="font-mono-tabular inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-800 dark:border-white/[0.08] dark:text-zinc-200">
                          <Flame className="h-3 w-3 text-amber-500" />
                          {streak}d
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Ritual + Daily Reflection */}
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-white/80 p-4 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]"
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New daily ritual (e.g., Read 20 pages)..."
            className="min-w-[180px] flex-1 rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-cyan-500 dark:border-white/[0.08] dark:text-zinc-100"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as RitualCategory)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-800 outline-none dark:border-white/[0.08] dark:bg-[#121216] dark:text-zinc-200"
          >
            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 active:scale-95 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Ritual
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-white/80 p-4 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
          <input
            value={reflection.line}
            onChange={(e) => onUpdateReflection(e.target.value, reflection.mood)}
            placeholder="One-line daily reflection..."
            className="min-w-[180px] flex-1 rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-cyan-500 dark:border-white/[0.08] dark:text-zinc-100"
          />
          <div className="flex items-center gap-1">
            {(['good', 'neutral', 'bad'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateReflection(reflection.line, m)}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium capitalize transition ${
                  reflection.mood === m
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-500'
                    : 'border-zinc-200 text-zinc-500 hover:text-zinc-800 dark:border-white/[0.08] dark:text-zinc-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
