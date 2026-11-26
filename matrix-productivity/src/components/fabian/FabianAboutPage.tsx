import React from 'react';
import { motion } from 'framer-motion';
import { VortexCanvas } from './VortexCanvas';
import { playTactileClick } from '../../services/audioHaptics';

interface FabianAboutPageProps {
  onBackToWall: () => void;
  onLaunchWorkspace: () => void;
  onExploreOffline: () => void;
  onOpenDownload: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  potatoMode?: boolean;
}

export const FabianAboutPage: React.FC<FabianAboutPageProps> = ({
  onBackToWall,
  onLaunchWorkspace,
  onExploreOffline,
  onOpenDownload,
  onOpenPrivacy,
  onOpenTerms,
  potatoMode = false,
}) => {
  const colStyle = {
    ['--aside-col' as string]: 'max(0px, calc((100vw - min(88vw, clamp(340px, 56vw, 760px))) / 2 - var(--page-gutter)))',
    ['--main-col' as string]: 'min(88vw, clamp(340px, 56vw, 760px))',
  };

  return (
    <div
      className="relative min-h-screen w-full text-[#f3f3ef] pt-36 selection:bg-[#a2e2e1] selection:text-[#071012]"
      style={colStyle}
    >
      <VortexCanvas vortexRgb={[0.06, 0.45, 0.58]} eyeOffsetY={0.48} potatoMode={potatoMode} />

      {/* Section 01: Manifesto */}
      <section className="relative z-10 w-full px-[var(--page-gutter)] pb-[clamp(96px,10vw,180px)]">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-px bg-[var(--rule)] origin-left mb-7"
        />

        <div
          className="grid grid-cols-1 md:grid-cols-[var(--aside-col)_var(--main-col)_1fr] gap-y-2 font-mono-tech uppercase tracking-[0.08em]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <div className="text-[var(--text-muted)]">[ 01 ]</div>
          <div className="flex items-center justify-between text-[#f3f3ef]">
            <h1>[ PROTOCOL ZERO ]</h1>
            <span className="text-[var(--text-muted)]">[ THE MANIFESTO ]</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[var(--aside-col)_var(--main-col)_1fr] mt-12">
          <div className="hidden md:block" />
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans-app font-medium text-[#f3f3ef] tracking-[-0.04em]"
            style={{ fontSize: 'calc(clamp(26px, 3.1vw, 62px) * var(--type-scale))', lineHeight: 1.15 }}
          >
            <span className="statement-indent" aria-hidden />
            Chrono Matrix is an <span className="font-serif-app italic font-normal text-[#a2e2e1]">air-gapped sovereign apparatus</span> built to turn micro-consistency into irreversible exponential law.
          </motion.p>
        </div>
      </section>

      {/* Section 02: Mathematical Architecture */}
      <section className="relative z-10 w-full px-[var(--page-gutter)] pb-[clamp(96px,10vw,180px)]">
        <div className="w-full h-px bg-[var(--rule)] mb-7" />
        <div
          className="grid grid-cols-1 md:grid-cols-[var(--aside-col)_var(--main-col)_1fr] gap-y-2 font-mono-tech uppercase tracking-[0.08em]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <div className="text-[var(--text-muted)]">[ 02 ]</div>
          <div className="flex items-center justify-between text-[#f3f3ef]">
            <h2>[ ENGINEERING ]</h2>
            <span className="text-[var(--text-muted)]">[ SOVEREIGNTY ]</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[var(--aside-col)_var(--main-col)_1fr] mt-12">
          <div className="hidden md:block" />
          <dl className="grid grid-cols-1 sm:grid-cols-[1.25fr_1.75fr] gap-8 sm:gap-6">
            <div>
              <dt className="font-mono-tech text-[var(--text-muted)] uppercase" style={{ fontSize: 'var(--meta-font-size)' }}>
                [ CONSTANTS ]
              </dt>
              <dd className="font-sans-app font-medium text-[#f3f3ef] mt-2 space-y-1.5" style={{ fontSize: 'calc(clamp(17px, 1.6vw, 28px) * var(--type-scale))' }}>
                <div>(1.01)³⁶⁵ = 37.78×</div>
                <div>(0.99)³⁶⁵ = 0.03×</div>
                <div>0ms Local Sync</div>
                <div>48h Breach Tribunal</div>
              </dd>
            </div>
            <div className="space-y-6">
              <div>
                <dt className="font-mono-tech text-[var(--text-muted)] uppercase" style={{ fontSize: 'var(--meta-font-size)' }}>
                  [ PHILOSOPHY ]
                </dt>
                <dd className="font-sans-app text-[#f3f3ef]/85 mt-2 max-w-[36ch]" style={{ fontSize: 'calc(clamp(16px, 1.25vw, 23px) * var(--type-scale))', lineHeight: 1.45 }}>
                  Analog discipline fused with uncompromising engineering. Zero subscription tiers, zero distraction loops, zero telemetry harvesting. Operate entirely offline in your browser IndexedDB or sign in for cross-device cloud sync.
                </dd>
              </div>
              <div className="flex flex-wrap gap-6 font-mono-tech uppercase" style={{ fontSize: 'var(--meta-font-size)' }}>
                <button
                  type="button"
                  onClick={() => { playTactileClick(); onLaunchWorkspace(); }}
                  className="nav-line-link text-[#f3f3ef] hover:text-[#a2e2e1] cursor-pointer"
                >
                  [ ENTER WITH SYNC ↗ ]
                </button>
                <button
                  type="button"
                  onClick={() => { playTactileClick(); onExploreOffline(); }}
                  className="nav-line-link text-[var(--text-muted)] hover:text-[#f3f3ef] cursor-pointer"
                >
                  [ LAUNCH GUEST MODE ]
                </button>
                <button
                  type="button"
                  onClick={() => { playTactileClick(); onOpenDownload(); }}
                  className="nav-line-link text-[var(--text-muted)] hover:text-[#f3f3ef] cursor-pointer"
                >
                  [ OFFLINE HUB ]
                </button>
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* Bottom Footer Reticle -> Enter Live Workspace */}
      <footer className="relative z-10 min-h-[65vh] w-full px-[var(--page-gutter)] grid grid-rows-[1fr_auto_1fr] justify-items-center">
        <div className="w-full self-start h-px bg-[var(--rule)]" />

        <button
          type="button"
          onClick={() => { playTactileClick(); onLaunchWorkspace(); }}
          className="project-next-card group text-center cursor-pointer focus:outline-none self-center"
        >
          <div className="project-next-brackets" aria-hidden>
            <span className="project-next-bracket top-0 left-0 border-t border-l border-current" />
            <span className="project-next-bracket top-0 right-0 border-t border-r border-current" />
            <span className="project-next-bracket bottom-0 left-0 border-b border-l border-current" />
            <span className="project-next-bracket bottom-0 right-0 border-b border-r border-current" />
          </div>
          <div className="font-mono-tech text-[#f3f3ef] uppercase tracking-[0.1em] mb-3" style={{ fontSize: 'var(--meta-font-size)' }}>
            [ INITIALIZE SYSTEM ]
          </div>
          <div
            className="font-sans-app font-medium text-[#f3f3ef] tracking-[-0.05em] group-hover:text-[#a2e2e1] transition-colors"
            style={{ fontSize: 'calc(clamp(32px, 5.2vw, 96px) * var(--type-scale))', lineHeight: 1.05 }}
          >
            Chrono Workspace
          </div>
        </button>

        <div
          className="w-full self-end py-6 flex flex-wrap items-center justify-between gap-4 font-mono-tech uppercase tracking-[0.08em] text-[var(--text-muted)]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <button type="button" onClick={onBackToWall} className="hover:text-[#f3f3ef] cursor-pointer">
            [ ← RETURN TO 3D WALL ]
          </button>
          <div className="flex items-center gap-5">
            <button type="button" onClick={onOpenPrivacy} className="hover:text-[#f3f3ef] cursor-pointer">
              [ PRIVACY ]
            </button>
            <button type="button" onClick={onOpenTerms} className="hover:text-[#f3f3ef] cursor-pointer">
              [ TERMS ]
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
