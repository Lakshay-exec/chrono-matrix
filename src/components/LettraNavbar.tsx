import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlowerStampIcon } from './LettraMarks';

interface LettraNavbarProps {
  pillTheme: 'light' | 'dark';
  soundOn: boolean;
  onToggleSound: () => void;
  currentRoute: 'home' | 'docs' | 'ai';
  onNavigate: (route: 'home' | 'docs' | 'ai') => void;
  onJumpSection?: (id: string) => void;
}

export const LettraNavbar: React.FC<LettraNavbarProps> = ({
  pillTheme,
  soundOn,
  onToggleSound,
  currentRoute,
  onNavigate,
  onJumpSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (route: 'home' | 'docs' | 'ai') => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <nav
        aria-label="Primary"
        data-pill-theme={pillTheme}
        className="fixed top-4 sm:top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
      >
        {/* ─── DESKTOP MERGED METABALL PILL BAR ─── */}
        <div className="hidden md:flex items-center lettra-pill-group">
          <button
            type="button"
            onClick={() => {
              if (currentRoute === 'home' && onJumpSection) onJumpSection('walk-through');
              else onNavigate('home');
            }}
            className="lettra-pill h-[34px] px-4 rounded-full font-serif-lettra italic font-medium text-[15px] flex items-center cursor-pointer"
          >
            Lettra
          </button>

          {/* Gooey Metaball Liquid Bridge */}
          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />

          <button
            type="button"
            onClick={() => onNavigate('docs')}
            className="lettra-pill h-[34px] px-4 rounded-full font-serif-lettra font-medium text-[14px] flex items-center cursor-pointer"
          >
            Docs
          </button>

          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />

          <a
            href="https://github.com/joyco-studio/lettra"
            target="_blank"
            rel="noreferrer"
            className="lettra-pill h-[34px] px-4 rounded-full font-serif-lettra font-medium text-[14px] flex items-center"
          >
            GitHub
          </a>

          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />

          {/* Audio Waveform Circle Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            aria-pressed={soundOn}
            className="lettra-pill w-[34px] h-[34px] rounded-full flex items-center justify-center cursor-pointer"
          >
            <span className={`inline-flex items-center gap-[2px] h-3 ${soundOn ? 'wave-active' : 'opacity-45'}`}>
              <span className="w-[2px] h-2 bg-current rounded-full wbar-1" />
              <span className="w-[2px] h-3 bg-current rounded-full wbar-2" />
              <span className="w-[2px] h-2.5 bg-current rounded-full wbar-3" />
              <span className="w-[2px] h-1.5 bg-current rounded-full wbar-4" />
            </span>
          </button>
        </div>

        {/* ─── MOBILE COMPACT METABALL PILL BAR ─── */}
        <div className="flex md:hidden items-center lettra-pill-group">
          <button
            type="button"
            onClick={() => navigateAndClose('home')}
            className="lettra-pill h-[34px] px-4 rounded-full font-serif-lettra italic font-medium text-[15px] flex items-center cursor-pointer"
          >
            Lettra
          </button>

          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lettra-pill h-[34px] px-3.5 rounded-full font-mono-lettra text-[15px] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? '✕' : '='}
          </button>

          <span className="lettra-pill-bridge w-2 h-[14px] -mx-1 pointer-events-none" aria-hidden />

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="lettra-pill w-[34px] h-[34px] rounded-full flex items-center justify-center cursor-pointer"
          >
            <span className={`inline-flex items-center gap-[2px] h-3 ${soundOn ? 'wave-active' : 'opacity-45'}`}>
              <span className="w-[2px] h-2 bg-current rounded-full wbar-1" />
              <span className="w-[2px] h-3 bg-current rounded-full wbar-2" />
              <span className="w-[2px] h-2.5 bg-current rounded-full wbar-3" />
              <span className="w-[2px] h-1.5 bg-current rounded-full wbar-4" />
            </span>
          </button>
        </div>
      </nav>

      {/* ─── MOBILE FULL-SCREEN BLURRED TACTILE CARDS MENU (step_72_shot_2.png) ─── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 md:hidden backdrop-blur-xl bg-black/35 px-4 pt-20 pb-6 overflow-y-auto flex flex-col justify-between"
          >
            <div className="space-y-4 max-w-sm mx-auto w-full">
              {/* Card 1: Black Resources Card with Leaf Engraving */}
              <motion.div
                initial={{ y: 20, rotate: -2 }}
                animate={{ y: 0, rotate: -1 }}
                className="relative p-6 rounded-2xl bg-[#090909] text-white shadow-2xl overflow-hidden"
              >
                <div className="text-xs font-serif-lettra text-white/55 mb-3 flex items-center gap-1.5">
                  <span>✽</span>
                  <span>Resources</span>
                </div>
                <div className="space-y-2 text-2xl font-serif-lettra font-medium">
                  <button
                    type="button"
                    onClick={() => navigateAndClose('docs')}
                    className="block hover:opacity-75 cursor-pointer"
                  >
                    Docs
                  </button>
                  <a
                    href="https://github.com/joyco-studio/lettra"
                    target="_blank"
                    rel="noreferrer"
                    className="block hover:opacity-75"
                  >
                    Github ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('ai')}
                    className="block hover:opacity-75 cursor-pointer"
                  >
                    For agents ↗
                  </button>
                </div>

                {/* Decorative white line-art leaf */}
                <svg
                  viewBox="0 0 80 80"
                  className="absolute right-4 top-6 w-20 h-20 text-white/40 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <path d="M16 12 C28 18, 60 22, 68 58 C40 62, 14 48, 16 12 Z" />
                  <path d="M16 12 L68 58 M32 28 L46 24 M44 40 L26 44 M54 48 L60 40" />
                </svg>
              </motion.div>

              {/* Card 2: Frosted Glass Use Lettra With Card */}
              <motion.div
                initial={{ y: 24, rotate: 2 }}
                animate={{ y: 0, rotate: 1 }}
                className="relative p-6 rounded-2xl border border-white/40 bg-white/25 backdrop-blur-xl text-white shadow-2xl overflow-hidden"
              >
                <div className="text-xs font-serif-lettra text-white/75 mb-3 flex items-center gap-1.5">
                  <span>✽</span>
                  <span>Use Lettra with</span>
                </div>
                <div className="space-y-2 text-2xl font-serif-lettra font-medium">
                  <a href="https://threejs.org/" target="_blank" rel="noreferrer" className="block">
                    Three.js ↗
                  </a>
                  <button type="button" onClick={() => navigateAndClose('docs')} className="block cursor-pointer">
                    PortalGL ↗
                  </button>
                  <button type="button" onClick={() => navigateAndClose('ai')} className="block cursor-pointer">
                    Skills CLI ↗
                  </button>
                </div>

                {/* Ripple rings illustration */}
                <svg
                  viewBox="0 0 120 70"
                  className="absolute -right-2 bottom-1 w-32 h-20 text-white/60 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <ellipse cx="64" cy="36" rx="50" ry="20" />
                  <ellipse cx="64" cy="36" rx="34" ry="13" />
                  <ellipse cx="64" cy="36" rx="18" ry="6" />
                </svg>
              </motion.div>

              {/* Social Pills */}
              <div className="pt-2 space-y-2">
                <div className="text-xs font-serif-lettra text-white/80 flex items-center gap-1.5">
                  <span>✽</span>
                  <span>See more</span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-serif-lettra">
                  {[
                    { label: 'joyco.studio ↗', href: 'https://joyco.studio' },
                    { label: 'LinkedIn ↗', href: 'https://linkedin.com/company/joyco-studio' },
                    { label: 'Instagram ↗', href: 'https://instagram.com/joyco.studio' },
                    { label: 'x ↗', href: 'https://x.com/joyco_studio' },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 rounded-full bg-white/30 backdrop-blur-md border border-white/35 text-white"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Tilted Cream Paper Stamp Card */}
            <div className="mt-6 max-w-sm mx-auto w-full transform -rotate-3 bg-[#e9e4dc] text-[#1b1b1a] p-5 rounded-sm shadow-2xl border border-black/10 flex items-center gap-4">
              <FlowerStampIcon className="w-12 h-12 shrink-0 opacity-80" />
              <div>
                <div className="font-serif-lettra italic font-bold text-3xl leading-none">
                  Lettra
                </div>
                <div className="font-mono-lettra text-[10px] tracking-wider mt-1 font-bold uppercase opacity-75">
                  A LIBRARY BY JOYCO
                  <br />
                  CRAFTED IN BSAS
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
