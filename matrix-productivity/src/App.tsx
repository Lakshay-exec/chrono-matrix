import { useState, useEffect, useMemo, useRef } from 'react';
import { useScroll, useSpring, motion } from 'framer-motion';
import type { 
  Task, 
  SleepRecord, 
  PunishmentRecord, 
  QuoteItem, 
  DailyJournalEntry, 
  ThemeMode 
} from './types';
import {
  getLocalTasks, saveLocalTasks, getLocalSleep, saveLocalSleep,
  getLocalPunishments, saveLocalPunishments, getQuoteSettings, saveQuoteSettings,
  getPotatoMode, savePotatoMode, getLocalJournal, saveLocalJournal,
  getLocalTheme, saveLocalTheme, calculateStats, syncToCloud, fetchFromCloud,
} from './services/storage';
import { auth, onAuthStateChanged, logoutUser, type User } from './services/firebase';

import { FabianLandingPage as LandingHero } from './components/FabianLandingPage';
import { AuthGate } from './components/AuthGate';
import { Navbar } from './components/Navbar';
import { MouseAura } from './components/MouseAura';
import { CosmicBackground } from './components/CosmicBackground';
import { DailyQuoteBanner } from './components/DailyQuoteBanner';
import { DailyReflectionBar } from './components/DailyReflectionBar';
import { MonthlyScheduler } from './components/MonthlyScheduler';
import { ProductivityCurve } from './components/ProductivityCurve';
import { SleepTracker } from './components/SleepTracker';
import { PunishmentsWidget } from './components/PunishmentsWidget';
import { AddTaskModal } from './components/AddTaskModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { DownloadPage } from './components/DownloadPage';
import { FluidDeck } from './components/FluidDeck';
import { CinematicDashboardScroller } from './components/CinematicDashboardScroller';
import { LegalModal } from './components/LegalPages';
import { 
  scanAndAutoAssignPunishments, 
  resetAccountabilityBaseline, 
  pardonAllPunishments 
} from './services/accountability';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  TrendingUp, 
  Moon, 
  ShieldAlert 
} from 'lucide-react';

type ViewMode = 'landing' | 'auth' | 'app' | 'download' | 'privacy' | 'terms';

const SLIDE_IDS = [
  'section-matrix',
  'section-curve',
  'section-sleep',
  'section-accountability',
];

const NAV_TABS = [
  { id: 'section-matrix', label: 'Matrix', icon: Calendar },
  { id: 'section-curve', label: 'Curve', icon: TrendingUp },
  { id: 'section-sleep', label: 'Sleep', icon: Moon },
  { id: 'section-accountability', label: 'Tribunal', icon: ShieldAlert },
];

export default function App() {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('landing');

  // Core data
  const [tasks, setTasks] = useState<Task[]>(() => getLocalTasks());
  const [sleepRecords, setSleepRecords] = useState<SleepRecord[]>(() => getLocalSleep());
  const [punishments, setPunishments] = useState<PunishmentRecord[]>(() => getLocalPunishments());
  const [journal, setJournal] = useState<Record<string, DailyJournalEntry>>(() => getLocalJournal());
  const [quoteState, setQuoteState] = useState(() => getQuoteSettings());
  const [potatoMode, setPotatoMode] = useState(() => getPotatoMode());
  const [theme, setTheme] = useState<ThemeMode>(() => getLocalTheme());

  // Active branch section & dashboard layout (Cinema Scene vs Continuous Stream vs Focused Deck)
  const [activeSection, setActiveSection] = useState<string>('section-matrix');
  const [landingRealm, setLandingRealm] = useState<string>('hero');
  const [dashboardLayout, setDashboardLayout] = useState<'cinema' | 'stream' | 'deck'>('cinema');

  // Scroll stream ref & progress
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollContainerRef });
  const scrollScaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Modals
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleConfirmFreshStart = () => {
    resetAccountabilityBaseline();
    const pardoned = pardonAllPunishments(punishments);
    setPunishments(pardoned);
    persist(tasks, sleepRecords, pardoned, journal);
  };

  // Automatically scan and assign disciplinary sanctions for 2-day breaches (never for days before joining)
  useEffect(() => {
    const updated = scanAndAutoAssignPunishments(tasks, punishments);
    if (updated.length !== punishments.length) {
      setPunishments(updated);
      persist(tasks, sleepRecords, updated, journal);
    }
  }, [tasks]);

  useEffect(() => {
    saveLocalTheme(theme);
  }, [theme]);

  // Scroll spy for Continuous Stream mode
  useEffect(() => {
    if (viewMode !== 'app' || dashboardLayout !== 'stream') return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const sectionElements = SLIDE_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: container,
        threshold: [0.2, 0.5, 0.8],
      }
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [viewMode, dashboardLayout]);

  // Keyboard navigation across branches (1, 2, 3, 4, ArrowLeft, ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'j') handleNextSlide();
      if (e.key === 'ArrowLeft' || e.key === 'k') handlePrevSlide();
      if (e.key === '1') handleScrollToSection(SLIDE_IDS[0]);
      if (e.key === '2') handleScrollToSection(SLIDE_IDS[1]);
      if (e.key === '3') handleScrollToSection(SLIDE_IDS[2]);
      if (e.key === '4') handleScrollToSection(SLIDE_IDS[3]);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSection, dashboardLayout]);

  const handleScrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    if (dashboardLayout === 'stream') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handlePrevSlide = () => {
    const idx = SLIDE_IDS.indexOf(activeSection);
    if (idx > 0) setActiveSection(SLIDE_IDS[idx - 1]);
  };

  const handleNextSlide = () => {
    const idx = SLIDE_IDS.indexOf(activeSection);
    if (idx < SLIDE_IDS.length - 1) setActiveSection(SLIDE_IDS[idx + 1]);
  };

  // Firebase auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fireUser) => {
      setUser(fireUser);
      setAuthChecked(true);

      if (fireUser) {
        setViewMode('app');
        const cloud = await fetchFromCloud(fireUser.uid);
        if (cloud) {
          if (cloud.tasks?.length) { setTasks(cloud.tasks); saveLocalTasks(cloud.tasks); }
          if (cloud.sleep?.length) { setSleepRecords(cloud.sleep); saveLocalSleep(cloud.sleep); }
          if (cloud.punishments?.length) { setPunishments(cloud.punishments); saveLocalPunishments(cloud.punishments); }
          if (cloud.journal) { setJournal(cloud.journal); saveLocalJournal(cloud.journal); }
        }
      }
    });
    return () => unsub();
  }, []);

  // Persist helper
  const persist = (
    t = tasks, 
    s = sleepRecords, 
    p = punishments, 
    j = journal
  ) => {
    saveLocalTasks(t);
    saveLocalSleep(s);
    saveLocalPunishments(p);
    saveLocalJournal(j);
    if (user) {
      syncToCloud(user.uid, { tasks: t, sleep: s, punishments: p, journal: j });
    }
  };

  // Handlers
  const handleToggleCell = (taskId: string, dayKey: string) => {
    const updated = tasks.map((t) => {
      if (t.id !== taskId) return t;
      const h = { ...t.history };
      h[dayKey] === 'done' ? delete h[dayKey] : (h[dayKey] = 'done');
      return { ...t, history: h };
    });
    setTasks(updated);
    persist(updated);
  };

  const handleAddTask = (t: Task) => {
    const updated = [...tasks, t];
    setTasks(updated);
    persist(updated);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    persist(updated);
  };

  const handleSaveSleep = (rec: SleepRecord) => {
    const updated = [rec, ...sleepRecords.filter((r) => r.date !== rec.date)];
    setSleepRecords(updated);
    persist(tasks, updated);
  };

  const handleSaveJournalEntry = (entry: DailyJournalEntry) => {
    const updated = { ...journal, [entry.date]: entry };
    setJournal(updated);
    persist(tasks, sleepRecords, punishments, updated);
  };

  const handleDeleteJournalEntry = (date: string) => {
    const updated = { ...journal };
    delete updated[date];
    setJournal(updated);
    persist(tasks, sleepRecords, punishments, updated);
  };

  const handleMarkServed = (id: string) => {
    const updated = punishments.map((p) =>
      p.id === id ? { ...p, served: true, servedAt: new Date().toISOString() } : p
    );
    setPunishments(updated);
    persist(tasks, sleepRecords, updated);
  };

  const handleTogglePotatoMode = () => {
    const next = !potatoMode;
    setPotatoMode(next);
    savePotatoMode(next);
  };

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveLocalTheme(next);
  };

  const handleToggleQuote = () => {
    const next = !quoteState.showQuote;
    setQuoteState({ ...quoteState, showQuote: next });
    saveQuoteSettings(next, quoteState.customQuote);
  };

  const handleSaveCustomQuote = (q: QuoteItem | null) => {
    setQuoteState({ ...quoteState, customQuote: q });
    saveQuoteSettings(quoteState.showQuote, q);
  };

  const handleRefreshData = () => {
    setTasks(getLocalTasks());
    setSleepRecords(getLocalSleep());
    setPunishments(getLocalPunishments());
    setJournal(getLocalJournal());
    setQuoteState(getQuoteSettings());
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setIsGuest(false);
    setViewMode('landing');
  };

  const stats = useMemo(() => calculateStats(tasks, new Date()), [tasks]);
  const activeStrikesCount = punishments.filter((p) => !p.served).length;

  // Initial loader
  if (!authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[var(--bg-app)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-current animate-pulse" />
          <span className="font-sans-app font-bold tracking-widest text-base uppercase">
            CHRONO MATRIX
          </span>
        </div>
      </div>
    );
  }

  // 1. Landing View
  if (!user && !isGuest && viewMode === 'landing') {
    return (
      <div className="relative min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-x-hidden">
        <CosmicBackground activeRealm={landingRealm} potatoMode={potatoMode} theme={theme} />
        <MouseAura enabled={!potatoMode} />
        <LandingHero
          isLight={theme === 'light'}
          onGetStarted={() => setViewMode('auth')}
          onExploreOffline={() => {
            setIsGuest(true);
            setViewMode('app');
          }}
          onRealmChange={setLandingRealm}
          onOpenPrivacy={() => setViewMode('privacy')}
          onOpenTerms={() => setViewMode('terms')}
        />
      </div>
    );
  }

  // 1b. Legal Views (Privacy Policy & Terms)
  if (viewMode === 'privacy' || viewMode === 'terms') {
    return (
      <div className="relative min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-x-hidden">
        <CosmicBackground activeRealm="hero" potatoMode={potatoMode} theme={theme} />
        <MouseAura enabled={!potatoMode} />
        <LegalModal
          type={viewMode}
          onBack={() => setViewMode(user || isGuest ? 'app' : 'landing')}
        />
      </div>
    );
  }

  // 2. Auth Gate View
  if (!user && !isGuest && viewMode === 'auth') {
    return (
      <div className="relative min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-x-hidden">
        <CosmicBackground activeRealm="hero" potatoMode={potatoMode} theme={theme} />
        <MouseAura enabled={!potatoMode} />
        <AuthGate
          onAuthenticated={() => setViewMode('app')}
          onBackToLanding={() => setViewMode('landing')}
        />
      </div>
    );
  }

  // 3. Standalone Download / Backup Page
  if (viewMode === 'download') {
    return (
      <div className="relative min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-main)] overflow-x-hidden">
        <CosmicBackground activeRealm="hero" potatoMode={potatoMode} theme={theme} />
        <MouseAura enabled={!potatoMode} />
        <DownloadPage
          onBack={() => setViewMode('app')}
          onRefreshData={handleRefreshData}
        />
      </div>
    );
  }

  // 4. Horizontal Scrolling Deck Dashboard
  return (
    <div className={`min-h-[100dvh] w-full max-w-full bg-[#040405] text-[#ededed] p-2 sm:p-4 md:p-6 font-sans-app overflow-x-hidden transition-colors relative selection:bg-white selection:text-black ${potatoMode ? 'potato-mode' : ''}`}>
      {/* Dynamic Cosmic Starfield & Morphing Galaxy Background */}
      <CosmicBackground activeRealm={activeSection} potatoMode={potatoMode} theme={theme} />

      {/* Interactive mouse ambient aura */}
      <MouseAura enabled={!potatoMode} />

      {/* INSET STAGE FRAME — Unified with MotionSites Architecture */}
      <div className="relative w-full max-w-[1536px] mx-auto min-h-[calc(100dvh-1rem)] sm:min-h-[calc(100dvh-2rem)] md:min-h-[calc(100dvh-3rem)] rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-white/[0.08] bg-[#08080a] overflow-hidden inset-stage-frame flex flex-col justify-between">
        {/* Top Navbar with 1-click horizontal jump buttons */}
        <Navbar
        stats={stats}
        potatoMode={potatoMode}
        onTogglePotatoMode={handleTogglePotatoMode}
        showQuote={quoteState.showQuote}
        onToggleQuote={handleToggleQuote}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeSection={activeSection}
        onScrollToSection={handleScrollToSection}
        user={user}
        onLogout={handleLogout}
        onOpenDownload={() => setViewMode('download')}
        onOpenAuth={() => setViewMode('auth')}
        activeStrikesCount={activeStrikesCount}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Top Floating Quote & Reflection Bar (pinned right above the horizontal deck) */}
      <div className="w-full shrink-0 z-30 px-3 sm:px-6 pt-1.5 sm:pt-2.5 pb-1 space-y-1.5 max-w-7xl mx-auto">
        {quoteState.showQuote && (
          <DailyQuoteBanner
            customQuote={quoteState.customQuote}
            onSaveCustomQuote={handleSaveCustomQuote}
          />
        )}
        <DailyReflectionBar
          journal={journal}
          onSaveEntry={handleSaveJournalEntry}
          onDeleteEntry={handleDeleteJournalEntry}
        />
      </div>

      {/* Precision Viewport Deck / MotionSites Continuous Scroll Stream */}
      <main className="flex-1 w-full min-h-0 flex flex-col overflow-hidden relative">
        {/* Top Glowing MotionSites Scroll Progress Bar */}
        {dashboardLayout === 'stream' && (
          <motion.div
            style={{ scaleX: scrollScaleX }}
            className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 z-50 origin-left shadow-[0_0_8px_rgba(52,211,153,0.8)]"
          />
        )}

        {dashboardLayout === 'cinema' ? (
          <CinematicDashboardScroller
            tasks={tasks}
            journal={journal}
            punishments={punishments}
            sleepRecords={sleepRecords}
            onToggleCell={handleToggleCell}
            onAddTaskClick={() => setIsAddTaskOpen(true)}
            onDeleteTask={handleDeleteTask}
            onOpenResetModal={() => setIsResetModalOpen(true)}
            onSaveSleep={handleSaveSleep}
            onMarkServed={handleMarkServed}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            potatoMode={potatoMode}
          />
        ) : dashboardLayout === 'stream' ? (
          <div
            ref={scrollContainerRef}
            className="flex-1 w-full overflow-y-auto overflow-x-hidden scroll-smooth px-3 sm:px-6 py-4 space-y-12 max-w-7xl mx-auto"
            style={{ scrollbarGutter: 'stable' }}
          >
            {/* 1. Ritual Matrix Section */}
            <motion.section
              id="section-matrix"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-6 space-y-3"
            >
              <MonthlyScheduler
                tasks={tasks}
                journal={journal}
                punishments={punishments}
                onToggleCell={handleToggleCell}
                onAddTaskClick={() => setIsAddTaskOpen(true)}
                onDeleteTask={handleDeleteTask}
                onNavigateToTribunal={() => handleScrollToSection('section-accountability')}
                onOpenResetModal={() => setIsResetModalOpen(true)}
                potatoMode={potatoMode}
              />
            </motion.section>

            {/* 2. 1% Compounding Trajectory Section */}
            <motion.section
              id="section-curve"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-8 pt-8 border-t border-white/[0.08] space-y-3"
            >
              <ProductivityCurve
                tasks={tasks}
                potatoMode={potatoMode}
              />
            </motion.section>

            {/* 3. Circadian Sleep Section */}
            <motion.section
              id="section-sleep"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-8 pt-8 border-t border-white/[0.08] space-y-3"
            >
              <SleepTracker
                records={sleepRecords}
                onSaveRecord={handleSaveSleep}
              />
            </motion.section>

            {/* 4. Discipline Tribunal Section */}
            <motion.section
              id="section-accountability"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-8 pt-8 border-t border-white/[0.08] space-y-3 pb-8"
            >
              <PunishmentsWidget
                punishments={punishments}
                onMarkServed={handleMarkServed}
                onOpenResetModal={() => setIsResetModalOpen(true)}
              />
            </motion.section>
          </div>
        ) : (
          <FluidDeck
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            modules={[
              {
                id: 'section-matrix',
                label: 'Ritual Matrix',
                component: (
                  <MonthlyScheduler
                    tasks={tasks}
                    journal={journal}
                    punishments={punishments}
                    onToggleCell={handleToggleCell}
                    onAddTaskClick={() => setIsAddTaskOpen(true)}
                    onDeleteTask={handleDeleteTask}
                    onNavigateToTribunal={() => setActiveSection('section-accountability')}
                    onOpenResetModal={() => setIsResetModalOpen(true)}
                    potatoMode={potatoMode}
                  />
                ),
              },
              {
                id: 'section-curve',
                label: '1% Trajectory Curve',
                component: (
                  <ProductivityCurve
                    tasks={tasks}
                    potatoMode={potatoMode}
                  />
                ),
              },
              {
                id: 'section-sleep',
                label: 'Circadian Sleep',
                component: (
                  <SleepTracker
                    records={sleepRecords}
                    onSaveRecord={handleSaveSleep}
                  />
                ),
              },
              {
                id: 'section-accountability',
                label: 'Discipline Tribunal',
                component: (
                  <PunishmentsWidget
                    punishments={punishments}
                    onMarkServed={handleMarkServed}
                    onOpenResetModal={() => setIsResetModalOpen(true)}
                  />
                ),
              },
            ]}
            potatoMode={potatoMode}
          />
        )}
      </main>

      {/* Bottom Floating Navigation Dock */}
      <div className="shrink-0 w-full py-1.5 sm:py-2 px-3 sm:px-6 border-t border-current/[0.07] bg-[var(--nav-bg)] backdrop-blur-xl z-30 flex items-center justify-between text-xs font-mono">
        {/* Mobile View: 4 Fast Touch Tabs */}
        <div className="flex md:hidden items-center justify-around w-full gap-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isAct = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleScrollToSection(tab.id)}
                className={`flex-1 flex flex-col items-center py-1 px-1.5 rounded-xl transition-all cursor-pointer ${
                  isAct
                    ? 'btn-solid-invert font-bold shadow-sm'
                    : 'opacity-50 hover:opacity-100 hover:bg-current/[0.04]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[10px] tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop View: Left / Right Arrows + Slide Counter + Layout Switcher */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={handlePrevSlide}
            disabled={SLIDE_IDS.indexOf(activeSection) === 0}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg glass-card opacity-70 hover:opacity-100 disabled:opacity-20 disabled:cursor-not-allowed btn-press transition-all cursor-pointer"
            title="Previous Section"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {/* Minimal Dot Indicators */}
          <div className="flex items-center gap-1.5 px-1">
            {SLIDE_IDS.map((sId, i) => (
              <button
                key={sId}
                onClick={() => handleScrollToSection(sId)}
                title={`Section ${i + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeSection === sId
                    ? 'w-5 h-1.5 bg-current opacity-90'
                    : 'w-1.5 h-1.5 bg-current/20 hover:bg-current/60'
                }`}
              />
            ))}
          </div>

          <span className="opacity-40">
            {SLIDE_IDS.indexOf(activeSection) + 1} / {SLIDE_IDS.length}
          </span>

          <button
            onClick={handleNextSlide}
            disabled={SLIDE_IDS.indexOf(activeSection) === SLIDE_IDS.length - 1}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg glass-card opacity-70 hover:opacity-100 disabled:opacity-20 disabled:cursor-not-allowed btn-press transition-all cursor-pointer"
            title="Next Section"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Layout Mode Pill (Cinema vs Continuous Stream vs Focused Deck) */}
          <div className="flex items-center p-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono ml-2">
            <button
              onClick={() => setDashboardLayout('cinema')}
              className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                dashboardLayout === 'cinema'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Cinematic Movie Scene Scroller"
            >
              🎬 Cinema
            </button>
            <button
              onClick={() => setDashboardLayout('stream')}
              className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                dashboardLayout === 'stream'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Continuous Scroll Stream (Motion Site)"
            >
              Stream
            </button>
            <button
              onClick={() => setDashboardLayout('deck')}
              className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                dashboardLayout === 'deck'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
              title="Single Card Deck"
            >
              Deck
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 opacity-60">
          <button
            onClick={() => setViewMode('landing')}
            className="hover:underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            System
          </button>
          <span>•</span>
          <button
            onClick={() => setViewMode('download')}
            className="hover:underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            Offline Hub
          </button>
          <span>•</span>
          <button
            onClick={() => setViewMode('privacy')}
            className="hover:underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            Privacy
          </button>
        </div>
      </div>
      </div>

      {/* Modals */}
      {isAddTaskOpen && (
        <AddTaskModal
          onClose={() => setIsAddTaskOpen(false)}
          onAddTask={handleAddTask}
        />
      )}

      {/* Fresh Start / Discipline Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirmReset={handleConfirmFreshStart}
        activeStrikesCount={activeStrikesCount}
      />

      {/* Executive Command Palette Modal */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateToSection={handleScrollToSection}
        onOpenAddTask={() => setIsAddTaskOpen(true)}
        onOpenReset={() => setIsResetModalOpen(true)}
        onToggleTheme={handleToggleTheme}
        onSetLayout={setDashboardLayout}
        onOpenDownload={() => setViewMode('download')}
      />
    </div>
  );
}
