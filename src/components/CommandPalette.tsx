import { useEffect, useState } from 'react';
import { Download, Grid3X3, Moon, Scale, Search, TrendingUp, Zap } from 'lucide-react';
import { PillarId } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (pillar: PillarId) => void;
  onToggleTheme: () => void;
  onTogglePotato: () => void;
  onExportJson: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onToggleTheme,
  onTogglePotato,
  onExportJson,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const actions = [
    {
      id: 'matrix',
      label: 'Jump to Ritual Matrix',
      hint: '1',
      icon: Grid3X3,
      run: () => onNavigate('matrix'),
    },
    {
      id: 'curve',
      label: 'Jump to 1% Compounding Trajectory',
      hint: '2',
      icon: TrendingUp,
      run: () => onNavigate('curve'),
    },
    {
      id: 'sleep',
      label: 'Jump to Circadian Sleep & Recovery',
      hint: '3',
      icon: Moon,
      run: () => onNavigate('sleep'),
    },
    {
      id: 'tribunal',
      label: 'Jump to Discipline Tribunal',
      hint: '4',
      icon: Scale,
      run: () => onNavigate('tribunal'),
    },
    {
      id: 'theme',
      label: 'Toggle Dark / Light Observatory',
      hint: 'T',
      icon: Moon,
      run: onToggleTheme,
    },
    {
      id: 'potato',
      label: 'Toggle Potato Mode (Reduced Effects)',
      hint: 'P',
      icon: Zap,
      run: onTogglePotato,
    },
    {
      id: 'export',
      label: 'Export Chrono Matrix JSON Backup',
      hint: 'E',
      icon: Download,
      run: onExportJson,
    },
  ].filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#101014]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-white/[0.08]">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or pillar..."
            className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-zinc-100"
          />
          <span className="font-mono-tabular rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-400 dark:border-white/10">
            ESC
          </span>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {actions.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-zinc-500">No matching commands.</p>
          ) : (
            actions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/[0.06]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-500" />
                    {item.label}
                  </span>
                  <kbd className="font-mono-tabular rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-400 dark:border-white/10">
                    {item.hint}
                  </kbd>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
