import React, { useState, useCallback, useEffect } from 'react';
import { CHRONO_MODULES, type ChronoModuleCaseStudy } from '../../data/chronoModules';
import {
  isSoundEnabled,
  setSoundEnabled,
  playSceneWhoosh,
  playTactileClick,
} from '../../services/audioHaptics';
import { EntryLoader } from './EntryLoader';
import { FabianHeader } from './FabianHeader';
import { FabianWallShowcase } from './FabianWallShowcase';
import { FabianProjectPage } from './FabianProjectPage';
import { FabianAboutPage } from './FabianAboutPage';
import { PortalTransition } from './PortalTransition';

interface FabianSiteShellProps {
  onGetStarted: () => void;
  onExploreOffline: (targetSection?: 'section-matrix' | 'section-curve' | 'section-sleep' | 'section-accountability') => void;
  onOpenDownload: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  potatoMode?: boolean;
  /** Skip preloader automatically if returning from dashboard during same session */
  skipLoaderIfVisited?: boolean;
}

export const FabianSiteShell: React.FC<FabianSiteShellProps> = ({
  onGetStarted,
  onExploreOffline,
  onOpenDownload,
  onOpenPrivacy,
  onOpenTerms,
  potatoMode = false,
  skipLoaderIfVisited = true,
}) => {
  const alreadyVisited =
    skipLoaderIfVisited && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('chrono_entered') === '1';

  const [loaderDone, setLoaderDone] = useState<boolean>(alreadyVisited);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [activeView, setActiveView] = useState<'showcase' | 'module' | 'about'>('showcase');
  const [selectedModule, setSelectedModule] = useState<ChronoModuleCaseStudy>(CHRONO_MODULES[0]);
  const [isPortalActive, setIsPortalActive] = useState(false);
  const [portalLabel, setPortalLabel] = useState('[ LOADING ... ]');
  const [isScrolled, setIsScrolled] = useState(false);

  const triggerPortalNavigation = useCallback(
    (label: string, action: () => void) => {
      playSceneWhoosh();
      setPortalLabel(label);
      setIsPortalActive(true);
      setTimeout(() => {
        action();
        setTimeout(() => {
          setIsPortalActive(false);
        }, 280);
      }, 360);
    },
    []
  );

  const handleLoaderComplete = useCallback((withSound: boolean) => {
    setSoundEnabled(withSound);
    setSoundOn(withSound);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('chrono_entered', '1');
    }
    setLoaderDone(true);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playTactileClick();
  }, [soundOn]);

  const handleSelectModule = useCallback(
    (mod: ChronoModuleCaseStudy) => {
      if (mod.id === 'open-workspace') {
        triggerPortalNavigation('[ INITIALIZING WORKSPACE ... ]', () => {
          onExploreOffline('section-matrix');
        });
        return;
      }
      triggerPortalNavigation(`[ LOADING ${mod.shortLabel} ... ]`, () => {
        setSelectedModule(mod);
        setActiveView('module');
        setIsScrolled(false);
      });
    },
    [triggerPortalNavigation, onExploreOffline]
  );

  const handleBackToShowcase = useCallback(() => {
    if (activeView === 'showcase') return;
    triggerPortalNavigation('[ RETURNING TO WALL ... ]', () => {
      setActiveView('showcase');
      setIsScrolled(false);
    });
  }, [activeView, triggerPortalNavigation]);

  const handleOpenAbout = useCallback(() => {
    triggerPortalNavigation('[ LOADING PROTOCOL ... ]', () => {
      setActiveView('about');
      setIsScrolled(false);
    });
  }, [triggerPortalNavigation]);

  // Listen to scroll when on About view
  useEffect(() => {
    if (activeView !== 'about') return;
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f3f3ef]">
      {/* Entry Preloader + Audio Choice Gate */}
      {!loaderDone && <EntryLoader onComplete={handleLoaderComplete} potatoMode={potatoMode} />}

      {/* Persistent Global Header */}
      {loaderDone && (
        <FabianHeader
          isScrolled={isScrolled}
          soundEnabled={soundOn}
          onToggleSound={handleToggleSound}
          onNavigateHome={handleBackToShowcase}
          onNavigateAbout={handleOpenAbout}
          onOpenWorkspace={() =>
            triggerPortalNavigation('[ AUTHENTICATING ... ]', onGetStarted)
          }
          onOpenOfflineGuest={() =>
            triggerPortalNavigation('[ LAUNCHING GUEST OS ... ]', () =>
              onExploreOffline('section-matrix')
            )
          }
          activeView={activeView}
        />
      )}

      {/* Active Route Surface */}
      {loaderDone && activeView === 'showcase' && (
        <FabianWallShowcase
          onSelectModule={handleSelectModule}
          onLaunchWorkspace={() =>
            triggerPortalNavigation('[ LAUNCHING WORKSPACE ... ]', () =>
              onExploreOffline('section-matrix')
            )
          }
          potatoMode={potatoMode}
        />
      )}

      {loaderDone && activeView === 'module' && (
        <FabianProjectPage
          key={selectedModule.id}
          project={selectedModule}
          onSelectProject={handleSelectModule}
          onBackToAll={handleBackToShowcase}
          onLaunchModuleInApp={(targetSectionId) =>
            triggerPortalNavigation('[ ENTERING MODULE ... ]', () =>
              onExploreOffline(targetSectionId)
            )
          }
          onExploreOffline={() =>
            triggerPortalNavigation('[ LAUNCHING GUEST OS ... ]', () =>
              onExploreOffline(selectedModule.targetSectionId)
            )
          }
          onScrollStateChange={setIsScrolled}
          potatoMode={potatoMode}
        />
      )}

      {loaderDone && activeView === 'about' && (
        <FabianAboutPage
          onBackToWall={handleBackToShowcase}
          onLaunchWorkspace={() =>
            triggerPortalNavigation('[ AUTHENTICATING ... ]', onGetStarted)
          }
          onExploreOffline={() =>
            triggerPortalNavigation('[ LAUNCHING GUEST OS ... ]', () =>
              onExploreOffline('section-matrix')
            )
          }
          onOpenDownload={onOpenDownload}
          onOpenPrivacy={onOpenPrivacy}
          onOpenTerms={onOpenTerms}
          potatoMode={potatoMode}
        />
      )}

      {/* Hypnotic Dashed Vortex Ring Portal Overlay */}
      <PortalTransition active={isPortalActive} label={portalLabel} />
    </div>
  );
};
