import { useState, useEffect, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';
import { setLettraSoundOn } from './services/lettraAudio';
import { LettraPreloader } from './components/LettraPreloader';
import { LettraNavbar } from './components/LettraNavbar';
import { LettraReadMoreDrawer } from './components/LettraReadMoreDrawer';
import { HeroCanopySection } from './components/scenes/HeroCanopySection';
import { PerspectiveLeafSection } from './components/scenes/PerspectiveLeafSection';
import { KoiPondSection } from './components/scenes/KoiPondSection';
import { ParchmentSheetSection } from './components/scenes/ParchmentSheetSection';
import { SurfacesTvSection } from './components/scenes/SurfacesTvSection';
import { LettraFooter } from './components/LettraFooter';
import { LettraDocsPage } from './components/LettraDocsPage';
import { LettraAiPage } from './components/LettraAiPage';

type RouteView = 'home' | 'docs' | 'ai';

const EXPERIMENTS = [
  { id: 'walk-through', label: 'Walk through', pillTheme: 'light' as const },
  { id: 'perspective', label: 'Perspective', pillTheme: 'light' as const },
  { id: 'interaction', label: 'Interaction', pillTheme: 'dark' as const },
  { id: 'rich-text', label: 'Lost page', pillTheme: 'dark' as const },
  { id: 'surfaces', label: 'Surfaces', pillTheme: 'dark' as const },
];

function routeFromPathname(): RouteView {
  if (typeof window === 'undefined') return 'home';
  const p = window.location.pathname;
  if (p.startsWith('/docs')) return 'docs';
  if (p.startsWith('/ai')) return 'ai';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<RouteView>(() => routeFromPathname());
  const [loaderDone, setLoaderDone] = useState<boolean>(() => routeFromPathname() !== 'home');
  const [soundOn, setSoundOn] = useState(false);
  const [activeExpId, setActiveExpId] = useState<string>('walk-through');
  const [openDrawer, setOpenDrawer] = useState<'leaf' | 'pond' | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Sync browser back/forward history
  useEffect(() => {
    const onPop = () => {
      const next = routeFromPathname();
      setRoute(next);
      if (next !== 'home') setLoaderDone(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Track which experiment section is currently centered in viewport
  useEffect(() => {
    if (route !== 'home' || !loaderDone) return;

    const handleScroll = () => {
      const mid = window.innerHeight * 0.45;
      for (const exp of EXPERIMENTS) {
        const el = document.getElementById(exp.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
          setActiveExpId(exp.id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route, loaderDone]);

  const navigate = useCallback((target: RouteView) => {
    const url = target === 'home' ? '/' : `/${target}`;
    try {
      window.history.pushState({}, '', url);
    } catch {
      // ignore sandbox errors
    }
    setRoute(target);
    setOpenDrawer(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const jumpToSection = useCallback((id: string) => {
    setRoute('home');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }, []);

  const handleEnterFromLoader = (withSound: boolean) => {
    setLettraSoundOn(withSound);
    setSoundOn(withSound);
    setLoaderDone(true);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setLettraSoundOn(next);
  };

  const copyInstallCmd = () => {
    navigator.clipboard?.writeText('npx skills add joyco-studio/lettra').catch(() => {});
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1600);
  };

  // Dedicated /docs route
  if (route === 'docs') {
    return <LettraDocsPage onBackHome={() => navigate('home')} />;
  }

  // Dedicated /ai route
  if (route === 'ai') {
    return (
      <LettraAiPage
        onBackHome={() => navigate('home')}
        onOpenDocs={() => navigate('docs')}
      />
    );
  }

  const activeMeta = EXPERIMENTS.find((e) => e.id === activeExpId) || EXPERIMENTS[0];
  const currentPillTheme = activeMeta.pillTheme;

  return (
    <div className="relative min-h-screen w-full bg-black text-white">
      {/* Preloader ("Planting Seeds..." / "Waiting for Rain..." -> "Click anywhere to enable sound") */}
      {!loaderDone && <LettraPreloader onEnter={handleEnterFromLoader} />}

      {/* Merged Liquid Glass / Obsidian Top Pill Navigation */}
      {loaderDone && (
        <LettraNavbar
          pillTheme={currentPillTheme}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          currentRoute={route}
          onNavigate={navigate}
          onJumpSection={jumpToSection}
        />
      )}

      {/* Left Vertical Experiments Navigation Dots (Desktop) */}
      {loaderDone && (
        <nav
          aria-label="Experiments"
          className="hidden md:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2.5"
        >
          {EXPERIMENTS.map((exp) => {
            const isAct = exp.id === activeExpId;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => jumpToSection(exp.id)}
                title={exp.label}
                aria-label={exp.label}
                className={`group relative rounded-full transition-all duration-300 cursor-pointer ${
                  isAct
                    ? 'w-[7px] h-7 bg-white shadow-[0_0_12px_rgba(255,255,255,0.65)]'
                    : 'w-[7px] h-[7px] bg-white/55 hover:bg-white'
                }`}
              >
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-4 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-black/75 text-white font-serif-lettra text-[11px] whitespace-nowrap">
                  {exp.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Bottom Persistent Merged CLI Install Pill (visible while scrolling scenes below Hero) */}
      {loaderDone && activeExpId !== 'walk-through' && (
        <div
          data-pill-theme="dark"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center lettra-pill-group max-w-[92vw]"
        >
          <div className="lettra-pill h-[36px] px-4 sm:px-5 rounded-full font-mono-lettra text-[11px] sm:text-[13px] flex items-center whitespace-nowrap overflow-hidden text-ellipsis">
            npx skills add joyco-studio/lettra
          </div>
          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />
          <button
            type="button"
            onClick={copyInstallCmd}
            aria-label="Copy install command"
            className="lettra-pill w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 cursor-pointer"
          >
            {copiedCmd ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-white" />
            )}
          </button>
        </div>
      )}

      {/* Main Sequential Scrollytelling Worlds */}
      <main>
        <HeroCanopySection onScrollDown={() => jumpToSection('perspective')} />
        <PerspectiveLeafSection onOpenDrawer={() => setOpenDrawer('leaf')} />
        <KoiPondSection onOpenDrawer={() => setOpenDrawer('pond')} />
        <ParchmentSheetSection />
        <SurfacesTvSection onJumpToSection={jumpToSection} />
      </main>

      {/* Dark Footer Reveal */}
      <LettraFooter onNavigate={navigate} onJumpSection={jumpToSection} />

      {/* Slide-In "Read More" Cream Mist Explanation Drawers */}
      <LettraReadMoreDrawer drawerId={openDrawer} onClose={() => setOpenDrawer(null)} />
    </div>
  );
}
