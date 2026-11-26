import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CHRONO_MODULES, type ChronoModuleCaseStudy } from '../../data/chronoModules';
import { VortexCanvas } from './VortexCanvas';
import { ModuleSlideDemo } from './ModuleSlideDemo';
import { playTactileClick } from '../../services/audioHaptics';

interface FabianProjectPageProps {
  project: ChronoModuleCaseStudy;
  onSelectProject: (mod: ChronoModuleCaseStudy) => void;
  onBackToAll: () => void;
  onLaunchModuleInApp: (targetSectionId: ChronoModuleCaseStudy['targetSectionId']) => void;
  onExploreOffline: () => void;
  onScrollStateChange: (scrolled: boolean) => void;
  potatoMode?: boolean;
}

export const FabianProjectPage: React.FC<FabianProjectPageProps> = ({
  project,
  onSelectProject,
  onBackToAll,
  onLaunchModuleInApp,
  onExploreOffline,
  onScrollStateChange,
  potatoMode = false,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [vortexEyeY, setVortexEyeY] = useState(0.5);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const overviewRef = useRef<HTMLElement>(null);

  // Scroll top cleanly when mounting new project module
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [project.id]);

  // Track scroll progress so vortex eye aligns behind [ NEXT SYSTEM ] reticle in footer
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));

      setScrolledPastHero(y > 60);
      onScrollStateChange(y > 40);

      // Move vortex eye gently toward screen center (0.5) at bottom footer, slightly higher (0.62) in hero
      setVortexEyeY(0.58 - progress * 0.08);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [onScrollStateChange]);

  const currentIdxInPortfolio = CHRONO_MODULES.findIndex((m) => m.id === project.id);
  const nextProject =
    CHRONO_MODULES[(currentIdxInPortfolio + 1) % CHRONO_MODULES.length] || CHRONO_MODULES[0];

  const prevSlideIdx = (slideIdx - 1 + project.slides.length) % project.slides.length;
  const nextSlideIdx = (slideIdx + 1) % project.slides.length;

  const goSlide = useCallback(
    (idx: number) => {
      setSlideIdx((idx + project.slides.length) % project.slides.length);
      playTactileClick();
    },
    [project.slides.length]
  );

  // Drag-to-scrub inside 16:9 gallery frame
  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = e.clientX;
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartRef.current === null) return;
    setDragOffset(e.clientX - dragStartRef.current);
  };
  const handlePointerUp = () => {
    if (dragStartRef.current === null) return;
    if (dragOffset < -55) goSlide(slideIdx + 1);
    else if (dragOffset > 55) goSlide(slideIdx - 1);
    dragStartRef.current = null;
    setDragOffset(0);
  };

  // Highlight keyword in Apple Garamond italic inside overview statement
  const renderOverviewText = () => {
    const stmt = project.overviewStatement;
    const kw = project.overviewHighlight;
    const idx = stmt.toLowerCase().indexOf(kw.toLowerCase());
    if (idx === -1) return stmt;
    const before = stmt.slice(0, idx);
    const match = stmt.slice(idx, idx + kw.length);
    const after = stmt.slice(idx + kw.length);
    return (
      <>
        {before}
        <span className="font-serif-app italic font-normal text-[#a2e2e1]">{match}</span>
        {after}
      </>
    );
  };

  // Consistent architectural column width variables (strict match to fabiantjoeaon.com)
  const colStyle = {
    ['--aside-col' as string]: 'max(0px, calc((100vw - min(88vw, clamp(340px, 56vw, 760px))) / 2 - var(--page-gutter)))',
    ['--main-col' as string]: 'min(88vw, clamp(340px, 56vw, 760px))',
  };

  return (
    <div className="relative min-h-screen w-full text-[#f3f3ef] selection:bg-[#a2e2e1] selection:text-[#071012]" style={colStyle}>
      {/* Background GPU Swirling Volumetric Vortex Shader */}
      <VortexCanvas
        vortexRgb={project.vortexRgb}
        eyeOffsetY={vortexEyeY}
        potatoMode={potatoMode}
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          1. HERO VIEWPORT (100svh — Exact Google Demo Factory Architecture)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative z-10 min-h-[100svh] w-full flex flex-col justify-center items-center overflow-x-clip py-20">
        {/* Centered container matched strictly to 16:9 width */}
        <div
          className="relative flex flex-col items-stretch"
          style={{ width: 'var(--main-col)' }}
        >
          {/* Left-aligned Display Title (Masked char-like slide reveal) */}
          <div className="overflow-hidden mb-[clamp(22px,3.6vh,48px)]">
            <motion.h1
              key={project.id}
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="font-sans-app font-medium text-[#f3f3ef] tracking-[-0.045em] leading-[1.06]"
              style={{ fontSize: 'calc(clamp(32px, 4.4vw, 80px) * var(--type-scale))' }}
            >
              {project.title}
            </motion.h1>
          </div>

          {/* 3D Perspective Gallery Stage + Edge-Peeking Adjacent Previews */}
          <div
            className="relative w-full flex items-center justify-center"
            style={{ perspective: '1200px' }}
          >
            {/* Left Viewport-Edge Tilted Previous Preview (Matches step_38.png) */}
            <button
              type="button"
              onClick={() => goSlide(prevSlideIdx)}
              aria-label="Previous slide"
              className="hidden md:block absolute top-1/2 -translate-y-1/2 right-[calc(100%+clamp(36px,6vw,96px))] w-[480px] aspect-video glass-prism-frame opacity-65 hover:opacity-95 transition-all duration-500 cursor-pointer"
              style={{
                transform: 'translateY(-50%) rotateY(28deg) scale(0.86)',
              }}
            >
              <ModuleSlideDemo
                slide={project.slides[prevSlideIdx]}
                accentHex={project.accentHex}
                onLaunchModule={() => onLaunchModuleInApp(project.targetSectionId)}
                onExploreOffline={onExploreOffline}
              />
            </button>

            {/* Right Viewport-Edge Tilted Next Preview (Matches step_38.png) */}
            <button
              type="button"
              onClick={() => goSlide(nextSlideIdx)}
              aria-label="Next slide"
              className="hidden md:block absolute top-1/2 -translate-y-1/2 left-[calc(100%+clamp(36px,6vw,96px))] w-[480px] aspect-video glass-prism-frame opacity-65 hover:opacity-95 transition-all duration-500 cursor-pointer"
              style={{
                transform: 'translateY(-50%) rotateY(-28deg) scale(0.86)',
              }}
            >
              <ModuleSlideDemo
                slide={project.slides[nextSlideIdx]}
                accentHex={project.accentHex}
                onLaunchModule={() => onLaunchModuleInApp(project.targetSectionId)}
                onExploreOffline={onExploreOffline}
              />
            </button>

            {/* ACTIVE 16:9 BEVELED FROSTED PRISM FRAME */}
            <motion.div
              key={`${project.id}-${slideIdx}`}
              initial={{ opacity: 0.7, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1, x: dragOffset * 0.2 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full aspect-video glass-prism-frame cursor-grab active:cursor-grabbing z-20"
            >
              <ModuleSlideDemo
                slide={project.slides[slideIdx]}
                accentHex={project.accentHex}
                onLaunchModule={() => onLaunchModuleInApp(project.targetSectionId)}
                onExploreOffline={onExploreOffline}
              />
            </motion.div>
          </div>

          {/* Below 16:9 Media Frame: 3-Column Metadata Row + Pagination & Scroll Hint */}
          <div className="mt-7 w-full">
            {/* Metadata Grid: 1.25fr 1.25fr 0.5fr (Matches Google / Addition / 2025) */}
            <dl className="grid grid-cols-3 gap-4 sm:gap-6">
              <div>
                <dt
                  className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.08em]"
                  style={{ fontSize: 'var(--meta-font-size)' }}
                >
                  [ MODULE ]
                </dt>
                <dd
                  className="font-sans-app font-medium text-[#f3f3ef] mt-1.5 truncate"
                  style={{ fontSize: 'calc(clamp(14px, 1.35vw, 23px) * var(--type-scale))' }}
                >
                  {project.clientLabel}
                </dd>
              </div>
              <div>
                <dt
                  className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.08em]"
                  style={{ fontSize: 'var(--meta-font-size)' }}
                >
                  [ ENGINE ]
                </dt>
                <dd
                  className="font-sans-app font-medium text-[#f3f3ef] mt-1.5 truncate"
                  style={{ fontSize: 'calc(clamp(14px, 1.35vw, 23px) * var(--type-scale))' }}
                >
                  {project.engineLabel}
                </dd>
              </div>
              <div>
                <dt
                  className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.08em]"
                  style={{ fontSize: 'var(--meta-font-size)' }}
                >
                  [ RATIO ]
                </dt>
                <dd
                  className="font-sans-app font-medium text-[#f3f3ef] mt-1.5 truncate"
                  style={{ fontSize: 'calc(clamp(14px, 1.35vw, 23px) * var(--type-scale))' }}
                >
                  {project.ratioLabel}
                </dd>
              </div>
            </dl>

            {/* Pagination [ 01 ] [ 02 ] [ 03 ] [ 04 ] + Right [ SCROLL ] */}
            <div className="mt-7 h-11 flex items-center justify-between font-mono-tech" style={{ fontSize: 'var(--meta-font-size)' }}>
              <div className="flex items-center gap-2 sm:gap-3">
                {project.slides.map((s, idx) => {
                  const isAct = idx === slideIdx;
                  return (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => goSlide(idx)}
                      className={`relative min-w-[40px] min-h-[38px] flex items-center justify-center transition-colors cursor-pointer ${
                        isAct ? 'text-[#f3f3ef] font-bold' : 'text-[var(--text-muted)] hover:text-[#f3f3ef]'
                      }`}
                    >
                      <span>[ {s.code} ]</span>
                      {isAct && (
                        <motion.span
                          layoutId={`project-slide-bar-${project.id}`}
                          className="absolute bottom-1 left-2 right-2 h-px bg-[#f3f3ef]"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  playTactileClick();
                  overviewRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`flex items-center gap-2.5 text-[var(--text-muted)] hover:text-[#f3f3ef] transition-all duration-300 cursor-pointer ${
                  scrolledPastHero ? 'opacity-0 translate-y-2 pointer-events-none' : 'opacity-100'
                }`}
              >
                <span>[ SCROLL ]</span>
                <span className="project-scroll-line" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. SECTION 01 — OVERVIEW (3-Col Hairline Grid + Indented Statement)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={overviewRef}
        className="relative z-10 w-full px-[var(--page-gutter)] pb-[clamp(110px,11vw,220px)]"
      >
        {/* Full-width animating hairline */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-px bg-[var(--rule)] origin-left mb-7"
        />

        {/* Header Strip: [ 01 ] | [ OVERVIEW ] ... [ THE BRIEF ] */}
        <div
          className="grid grid-cols-1 md:grid-cols-[minmax(48px,var(--aside-col))_var(--main-col)_1fr] gap-y-2 font-mono-tech uppercase tracking-[0.08em]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <div className="text-[var(--text-muted)]">[ 01 ]</div>
          <div className="flex items-center justify-between text-[#f3f3ef]">
            <h2>[ OVERVIEW ]</h2>
            <span className="text-[var(--text-muted)]">[ THE BRIEF ]</span>
          </div>
        </div>

        {/* Statement Aligned to Center Column + First-Line Indent */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(48px,var(--aside-col))_var(--main-col)_1fr] mt-12 sm:mt-16">
          <div className="hidden md:block" />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans-app font-medium text-[#f3f3ef] tracking-[-0.04em]"
            style={{
              fontSize: 'calc(clamp(24px, 3vw, 60px) * var(--type-scale))',
              lineHeight: 1.16,
            }}
          >
            <span className="statement-indent" aria-hidden />
            {renderOverviewText()}
          </motion.p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          3. SECTION 02 — CONTRIBUTION / SYSTEM ARCHITECTURE
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative z-10 w-full px-[var(--page-gutter)] pb-[clamp(110px,11vw,220px)]">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-px bg-[var(--rule)] origin-left mb-7"
        />

        <div
          className="grid grid-cols-1 md:grid-cols-[minmax(48px,var(--aside-col))_var(--main-col)_1fr] gap-y-2 font-mono-tech uppercase tracking-[0.08em]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <div className="text-[var(--text-muted)]">[ 02 ]</div>
          <div className="flex items-center justify-between text-[#f3f3ef]">
            <h2>[ ARCHITECTURE ]</h2>
            <span className="text-[var(--text-muted)]">[ SYSTEM ENGINE ]</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(48px,var(--aside-col))_var(--main-col)_1fr] mt-12 sm:mt-16">
          <div className="hidden md:block" />
          <dl className="grid grid-cols-1 sm:grid-cols-[1.25fr_1.75fr] gap-8 sm:gap-6">
            {/* Col 1: Disciplines */}
            <div>
              <dt
                className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.08em]"
                style={{ fontSize: 'var(--meta-font-size)' }}
              >
                [ DISCIPLINES ]
              </dt>
              <dd
                className="font-sans-app font-medium text-[#f3f3ef] mt-2.5 whitespace-pre-line"
                style={{
                  fontSize: 'calc(clamp(18px, 1.75vw, 34px) * var(--type-scale))',
                  lineHeight: 1.26,
                  letterSpacing: '-0.025em',
                }}
              >
                {project.disciplines}
              </dd>
            </div>

            {/* Col 2: Approach Copy + Workspace Trigger */}
            <div className="space-y-7">
              <div>
                <dt
                  className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.08em]"
                  style={{ fontSize: 'var(--meta-font-size)' }}
                >
                  [ APPROACH ]
                </dt>
                <dd
                  className="font-sans-app font-normal text-[#f3f3ef]/90 mt-2.5 max-w-[36ch]"
                  style={{
                    fontSize: 'calc(clamp(16px, 1.3vw, 25px) * var(--type-scale))',
                    lineHeight: 1.44,
                  }}
                >
                  {project.approachCopy}
                </dd>
              </div>

              <div className="flex flex-wrap items-center gap-6 font-mono-tech uppercase" style={{ fontSize: 'var(--meta-font-size)' }}>
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick();
                    onLaunchModuleInApp(project.targetSectionId);
                  }}
                  className="nav-line-link text-[#f3f3ef] hover:text-[#a2e2e1] transition-colors cursor-pointer"
                >
                  [ LAUNCH MODULE IN WORKSPACE ↗ ]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick();
                    onExploreOffline();
                  }}
                  className="nav-line-link text-[var(--text-muted)] hover:text-[#f3f3ef] transition-colors cursor-pointer"
                >
                  [ OPEN GUEST MODE ]
                </button>
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. BOTTOM 100svh SWIRLING VORTEX FOOTER (Matches step_40_shot_5.png)
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="relative z-10 min-h-[100svh] w-full px-[var(--page-gutter)] grid grid-rows-[1fr_auto_1fr] justify-items-center">
        {/* Top Rule spanning gutter width */}
        <div className="w-full self-start">
          <div className="w-full h-px bg-[var(--rule)]" />
        </div>

        {/* Center Vortex Reticle: [ NEXT MODULE ] Title + Year/Tag */}
        <button
          type="button"
          onClick={() => {
            playTactileClick();
            onSelectProject(nextProject);
          }}
          className="project-next-card group text-center cursor-pointer focus:outline-none self-center"
        >
          {/* Animated 4-Corner Brackets that expand outward cleanly on hover */}
          <div className="project-next-brackets" aria-hidden>
            <span className="project-next-bracket top-0 left-0 border-t border-l border-current" />
            <span className="project-next-bracket top-0 right-0 border-t border-r border-current" />
            <span className="project-next-bracket bottom-0 left-0 border-b border-l border-current" />
            <span className="project-next-bracket bottom-0 right-0 border-b border-r border-current" />
          </div>

          <div
            className="font-mono-tech text-[#f3f3ef] uppercase tracking-[0.1em] mb-4"
            style={{ fontSize: 'var(--meta-font-size)' }}
          >
            [ NEXT MODULE ]
          </div>

          <div
            className="font-sans-app font-medium text-[#f3f3ef] tracking-[-0.05em] group-hover:text-[#a2e2e1] transition-colors duration-300"
            style={{
              fontSize: 'calc(clamp(36px, 5.8vw, 118px) * var(--type-scale))',
              lineHeight: 1.04,
            }}
          >
            {nextProject.title}
          </div>

          <div
            className="font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.1em] mt-4"
            style={{ fontSize: 'var(--meta-font-size)' }}
          >
            [ {nextProject.shortLabel} — {nextProject.year} ]
          </div>
        </button>

        {/* Bottom Footer Strip: [ ALL SYSTEMS ] · [ LAUNCH WORKSPACE ] · [ 01 / 08 ] */}
        <div
          className="w-full self-end py-6 flex items-center justify-between font-mono-tech uppercase tracking-[0.08em] text-[var(--text-muted)]"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <button
            type="button"
            onClick={() => {
              playTactileClick();
              onBackToAll();
            }}
            className="hover:text-[#f3f3ef] transition-colors cursor-pointer"
          >
            [ ALL SYSTEMS ]
          </button>

          <button
            type="button"
            onClick={() => {
              playTactileClick();
              onLaunchModuleInApp(project.targetSectionId);
            }}
            className="hidden sm:inline-block hover:text-[#a2e2e1] transition-colors cursor-pointer"
          >
            [ INITIALIZE CHRONO WORKSPACE ↗ ]
          </button>

          <span className="tabular-nums text-[#f3f3ef]">
            [ {project.index} / 0{CHRONO_MODULES.length} ]
          </span>
        </div>
      </footer>
    </div>
  );
};
