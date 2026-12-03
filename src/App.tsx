import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CosmicBackground } from './components/CosmicBackground';
import { HeroSpotlight } from './components/HeroSpotlight';
import { Navbar } from './components/Navbar';
import { RitualMatrix } from './components/RitualMatrix';
import { CompoundingCurve } from './components/CompoundingCurve';
import { SleepTracker } from './components/SleepTracker';
import { DisciplineTribunal } from './components/DisciplineTribunal';
import { CommandPalette } from './components/CommandPalette';
import { evaluateBreaches } from './lib/accountability';
import { toDateKey } from './lib/dateUtils';
import { getDefaultState, loadState, saveState } from './lib/storage';
import {
  ChronoState,
  DailyReflection,
  PillarId,
  RitualCategory,
  SleepRecord,
} from './types';

const PILLAR_ORDER: PillarId[] = ['matrix', 'curve', 'sleep', 'tribunal'];

export function App() {
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const [state, setState] = useState<ChronoState>(() => {
    const initial = loadState();
    const newBreaches = evaluateBreaches(initial.rituals, initial.sanctions);
    return newBreaches.length > 0
      ? { ...initial, sanctions: [...initial.sanctions, ...newBreaches] }
      : initial;
  });

  const [activePillar, setActivePillar] = useState<PillarId>('matrix');
  const [commandOpen, setCommandOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync HTML theme class
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Keyboard shortcuts: 1-4, j/k, Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '1') setActivePillar('matrix');
      else if (e.key === '2') setActivePillar('curve');
      else if (e.key === '3') setActivePillar('sleep');
      else if (e.key === '4') setActivePillar('tribunal');
      else if (e.key === 'j' || e.key === 'ArrowRight') {
        setActivePillar((curr) => {
          const idx = PILLAR_ORDER.indexOf(curr);
          return PILLAR_ORDER[(idx + 1) % PILLAR_ORDER.length];
        });
      } else if (e.key === 'k' || e.key === 'ArrowLeft') {
        setActivePillar((curr) => {
          const idx = PILLAR_ORDER.indexOf(curr);
          return PILLAR_ORDER[(idx - 1 + PILLAR_ORDER.length) % PILLAR_ORDER.length];
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const todayKey = toDateKey();

  const dailyPct = useMemo(() => {
    if (state.rituals.length === 0) return 0;
    const done = state.rituals.filter((r) => r.history[todayKey] === 'done').length;
    return Math.round((done / state.rituals.length) * 100);
  }, [state.rituals, todayKey]);

  const activeBreaches = useMemo(
    () => state.sanctions.filter((s) => !s.served).length,
    [state.sanctions]
  );

  const todayReflection: DailyReflection = state.reflections[todayKey] ?? {
    date: todayKey,
    line: '',
    mood: 'neutral',
  };

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleCell = (ritualId: string, dateKey: string) => {
    setState((prev) => {
      const updatedRituals = prev.rituals.map((r) => {
        if (r.id !== ritualId) return r;
        const nextHistory = { ...r.history };
        if (nextHistory[dateKey] === 'done') {
          delete nextHistory[dateKey];
        } else {
          nextHistory[dateKey] = 'done';
        }
        return { ...r, history: nextHistory };
      });
      return { ...prev, rituals: updatedRituals };
    });
  };

  const handleAddRitual = (name: string, category: RitualCategory) => {
    setState((prev) => ({
      ...prev,
      rituals: [
        ...prev.rituals,
        {
          id: `ritual-${Date.now()}`,
          name,
          category,
          createdAt: todayKey,
          history: {},
        },
      ],
    }));
  };

  const handleDeleteRitual = (ritualId: string) => {
    setState((prev) => ({
      ...prev,
      rituals: prev.rituals.filter((r) => r.id !== ritualId),
      sanctions: prev.sanctions.filter((s) => s.ritualId !== ritualId),
    }));
  };

  const handleUpdateReflection = (line: string, mood: DailyReflection['mood']) => {
    setState((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [todayKey]: { date: todayKey, line, mood },
      },
    }));
  };

  const handleAddSleep = (record: Omit<SleepRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      sleepRecords: [
        ...prev.sleepRecords,
        { ...record, id: `sleep-${Date.now()}` },
      ],
    }));
  };

  const handleDeleteSleep = (id: string) => {
    setState((prev) => ({
      ...prev,
      sleepRecords: prev.sleepRecords.filter((r) => r.id !== id),
    }));
  };

  const handleServeSanction = (sanctionId: string) => {
    setState((prev) => ({
      ...prev,
      sanctions: prev.sanctions.map((s) =>
        s.id === sanctionId ? { ...s, served: true, servedAt: new Date().toISOString() } : s
      ),
    }));
  };

  const handleResetBaseline = () => {
    const fresh = getDefaultState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
      potatoMode: prev.potatoMode,
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chrono-matrix-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen bg-[#fbfbfd] text-zinc-900 transition-colors duration-200 dark:bg-[#08080a] dark:text-zinc-100">
      {/* Full-Screen Cursor Spotlight Hero */}
      <HeroSpotlight
        onSelectPillar={setActivePillar}
        onEnterWorkspace={scrollToWorkspace}
      />

      {/* Interactive 4-Pillar Workspace */}
      <div ref={workspaceRef} id="workspace" className="relative min-h-screen">
        <CosmicBackground theme={state.theme} potatoMode={state.potatoMode} />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            activePillar={activePillar}
            onSelectPillar={setActivePillar}
            dailyPct={dailyPct}
            activeBreaches={activeBreaches}
            theme={state.theme}
            onToggleTheme={() =>
              setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
            }
            potatoMode={state.potatoMode}
            onTogglePotato={() => setState((p) => ({ ...p, potatoMode: !p.potatoMode }))}
            onOpenCommand={() => setCommandOpen(true)}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar}
                initial={state.potatoMode ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={state.potatoMode ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {activePillar === 'matrix' && (
                  <RitualMatrix
                    rituals={state.rituals}
                    sanctions={state.sanctions}
                    reflection={todayReflection}
                    onToggleCell={handleToggleCell}
                    onAddRitual={handleAddRitual}
                    onDeleteRitual={handleDeleteRitual}
                    onUpdateReflection={handleUpdateReflection}
                    onOpenTribunal={() => setActivePillar('tribunal')}
                  />
                )}
                {activePillar === 'curve' && <CompoundingCurve rituals={state.rituals} />}
                {activePillar === 'sleep' && (
                  <SleepTracker
                    records={state.sleepRecords}
                    onAddRecord={handleAddSleep}
                    onDeleteRecord={handleDeleteSleep}
                  />
                )}
                {activePillar === 'tribunal' && (
                  <DisciplineTribunal
                    sanctions={state.sanctions}
                    onServeSanction={handleServeSanction}
                    onResetBaseline={handleResetBaseline}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="border-t border-zinc-200/70 py-4 text-center text-[11px] text-zinc-500 dark:border-white/[0.06] dark:text-zinc-500">
            Chrono Matrix · Press <kbd className="font-mono-tabular">1–4</kbd> to switch pillars ·{' '}
            <kbd className="font-mono-tabular">Ctrl+K</kbd> for commands
          </footer>
        </div>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(p) => {
          setActivePillar(p);
          scrollToWorkspace();
        }}
        onToggleTheme={() =>
          setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
        }
        onTogglePotato={() => setState((p) => ({ ...p, potatoMode: !p.potatoMode }))}
        onExportJson={handleExportJson}
      />
    </div>
  );
}

export default App;
