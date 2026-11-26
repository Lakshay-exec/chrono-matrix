import React from 'react';
import { FlowerStampIcon, FooterBulletIcon, JoycoLogo } from './LettraMarks';

interface LettraFooterProps {
  onNavigate: (route: 'home' | 'docs' | 'ai') => void;
  onJumpSection: (id: string) => void;
}

export const LettraFooter: React.FC<LettraFooterProps> = ({ onNavigate, onJumpSection }) => {
  return (
    <footer className="relative w-full bg-black text-white pt-14 pb-12 px-6 sm:px-10 select-none overflow-hidden">
      {/* Giant Italic Serif "Lettra" Hero Wordmark (Exact match to step_24_shot_1.png) */}
      <div className="max-w-[1062px] mx-auto text-center mb-12 sm:mb-16">
        <div
          className="font-serif-lettra italic font-medium tracking-[-0.03em] text-white leading-none"
          style={{ fontSize: 'clamp(72px, 14vw, 185px)' }}
        >
          Lettra
        </div>
      </div>

      {/* Exact 5-track Desktop / 2x2 Mobile Footer Grid */}
      <div className="max-w-[1062px] mx-auto grid grid-cols-2 md:grid-cols-[222fr_304fr_250fr_254fr_32px] gap-y-10 gap-x-6 font-serif-lettra text-[14px]">
        {/* Col 1: Resources */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-xs">
            <FooterBulletIcon className="w-2.5 h-2.5" />
            <span>Resources</span>
          </div>
          <ul className="space-y-2 text-white/85">
            <li>
              <a
                href="https://github.com/joyco-studio/lettra"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors inline-flex items-center gap-1"
              >
                <span>Github</span>
                <span className="text-[11px] opacity-70">↗</span>
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Docs
              </button>
            </li>
          </ul>
        </div>

        {/* Col 2: Explore */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-xs">
            <FooterBulletIcon className="w-2.5 h-2.5" />
            <span>Explore</span>
          </div>
          <ul className="space-y-2 text-white/85">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>More experiments</span>
                <span className="text-[11px] opacity-70">↗</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                For agents
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Scenes */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-xs">
            <FooterBulletIcon className="w-2.5 h-2.5" />
            <span>Scenes</span>
          </div>
          <ul className="space-y-2 text-white/85">
            {[
              { label: 'Back to top', id: 'walk-through' },
              { label: 'Leaves', id: 'perspective' },
              { label: 'Pond', id: 'interaction' },
              { label: 'Sheet', id: 'rich-text' },
            ].map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onJumpSection(s.id)}
                  className="hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{s.label}</span>
                  <span className="text-[11px] opacity-70">↑</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Socials */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-xs">
            <FooterBulletIcon className="w-2.5 h-2.5" />
            <span>Socials</span>
          </div>
          <ul className="space-y-2 text-white/85">
            {[
              { label: 'joyco.studio', href: 'https://joyco.studio' },
              { label: 'LinkedIn', href: 'https://linkedin.com/company/joyco-studio' },
              { label: 'Instagram', href: 'https://instagram.com/joyco.studio' },
              { label: 'x', href: 'https://x.com/joyco_studio' },
            ].map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>{s.label}</span>
                  <span className="text-[11px] opacity-70">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 5: Far Right Flower Stamp (desktop) */}
        <div className="hidden md:flex justify-end items-start pt-1">
          <FlowerStampIcon inverted className="w-7 h-7" />
        </div>
      </div>

      {/* Bottom Credit Lockup */}
      <div className="mt-16 pt-4 flex items-center justify-center gap-3 text-sm font-serif-lettra text-white/85">
        <span>A library by</span>
        <JoycoLogo />
      </div>
    </footer>
  );
};
