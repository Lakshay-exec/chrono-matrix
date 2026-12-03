import { Command, Flame, Moon, Scale, Sun, TrendingUp, Zap, Grid3X3 } from 'lucide-react';
import { PillarId, ThemeMode } from '../types';

interface NavbarProps {
  activePillar: PillarId;
  onSelectPillar: (id: PillarId) => void;
  dailyPct: number;
  activeBreaches: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  potatoMode: boolean;
  onTogglePotato: () => void;
  onOpenCommand: () => void;
}

const TABS: { id: PillarId; label: string; keyHint: string; icon: typeof Grid3X3 }[] = [
  { id: 'matrix', label: 'Ritual Matrix', keyHint: '1', icon: Grid3X3 },
  { id: 'curve', label: '1% Trajectory', keyHint: '2', icon: TrendingUp },
  { id: 'sleep', label: 'Circadian Sleep', keyHint: '3', icon: Moon },
  { id: 'tribunal', label: 'Tribunal', keyHint: '4', icon: Scale },
];

export function Navbar({
  activePillar,
  onSelectPillar,
  dailyPct,
  activeBreaches,
  theme,
  onToggleTheme,
  potatoMode,
  onTogglePotato,
  onOpenCommand,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#fbfbfd]/80 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#08080a]/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300/70 bg-zinc-900 text-white dark:border-white/15 dark:bg-white dark:text-zinc-950">
            <span className="font-mono-tabular text-xs font-bold tracking-tighter">CM</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Chrono Matrix
            </h1>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Compounding Discipline
            </p>
          </div>
        </div>

        {/* Segmented Pillar Tabs */}
        <nav
          aria-label="Core pillars"
          className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-white/[0.08] dark:bg-white/[0.03]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectPillar(tab.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 sm:px-3 ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-sm dark:bg-white/10 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{tab.label}</span>
                {tab.id === 'tribunal' && activeBreaches > 0 && (
                  <span className="font-mono-tabular ml-0.5 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-500 dark:text-rose-400">
                    {activeBreaches}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Telemetry & Controls */}
        <div className="flex items-center gap-2">
          <div
            title="Today's completion rate"
            className="hidden items-center gap-1.5 rounded-lg border border-zinc-200 bg-white/70 px-2.5 py-1.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.03] sm:flex"
          >
            <Flame className="h-3.5 w-3.5 text-cyan-500" />
            <span className="font-mono-tabular font-semibold text-zinc-900 dark:text-zinc-100">
              {dailyPct}%
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCommand}
            title="Command Palette (Ctrl+K)"
            className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white/70 px-2 py-1.5 text-xs text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-100"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="font-mono-tabular hidden text-[11px] lg:inline">K</span>
          </button>

          <button
            type="button"
            onClick={onTogglePotato}
            title={potatoMode ? 'Potato Mode: ON (low power)' : 'Potato Mode: OFF'}
            className={`rounded-lg border p-1.5 transition ${
              potatoMode
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                : 'border-zinc-200 bg-white/70 text-zinc-600 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Light / Dark theme"
            className="rounded-lg border border-zinc-200 bg-white/70 p-1.5 text-zinc-600 transition hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
