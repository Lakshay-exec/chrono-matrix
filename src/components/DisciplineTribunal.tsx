import { AlertTriangle, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { SanctionRecord } from '../types';
import { formatShortDate } from '../lib/dateUtils';

interface DisciplineTribunalProps {
  sanctions: SanctionRecord[];
  onServeSanction: (sanctionId: string) => void;
  onResetBaseline: () => void;
}

export function DisciplineTribunal({
  sanctions,
  onServeSanction,
  onResetBaseline,
}: DisciplineTribunalProps) {
  const activeSanctions = sanctions.filter((s) => !s.served);
  const servedSanctions = sanctions.filter((s) => s.served);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white/80 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Disciplinary Accountability Tribunal
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            2-Day Breach Protocol: Missing any ritual two consecutive days locks it until its stoic sanction is served.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetBaseline}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition hover:border-rose-500/40 hover:text-rose-500 dark:border-white/[0.08] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Baseline
        </button>
      </div>

      {/* Active Breaches */}
      <div className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Active Breaches ({activeSanctions.length})
        </h3>

        {activeSanctions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white/80 py-12 text-center dark:border-white/[0.08] dark:bg-white/[0.02]">
            <ShieldCheck className="h-8 w-8 text-emerald-500" />
            <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Standing in Good Order
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Zero unserved 2-day breaches. Keep compounding.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeSanctions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between rounded-2xl border border-rose-500/30 bg-rose-500/[0.04] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {s.ritualName}
                    </span>
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-500">
                      {s.category}
                    </span>
                  </div>
                  <p className="font-mono-tabular mt-1.5 text-[11px] text-zinc-500">
                    Missed: {formatShortDate(s.missedDates[0])} &amp; {formatShortDate(s.missedDates[1])}
                  </p>
                  <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {s.sanctionText}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onServeSanction(s.id)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Sanction Served &amp; Unlock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Served History */}
      {servedSanctions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Accountability History ({servedSanctions.length})
          </h3>
          <div className="space-y-2">
            {servedSanctions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white/60 px-4 py-3 text-xs dark:border-white/[0.06] dark:bg-white/[0.02]"
              >
                <div>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {s.ritualName}
                  </span>
                  <span className="ml-2 text-zinc-500">— {s.sanctionText}</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-emerald-500">Served</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
