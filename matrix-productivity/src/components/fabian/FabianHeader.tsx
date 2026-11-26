import React, { useEffect, useState } from 'react';
import { playTactileClick } from '../../services/audioHaptics';

interface FabianHeaderProps {
  isScrolled?: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onOpenWorkspace: () => void;
  onOpenOfflineGuest: () => void;
  activeView: 'showcase' | 'module' | 'about';
}

export const FabianHeader: React.FC<FabianHeaderProps> = ({
  isScrolled = false,
  soundEnabled,
  onToggleSound,
  onNavigateHome,
  onNavigateAbout,
  onOpenWorkspace,
  onOpenOfflineGuest,
  activeView,
}) => {
  const [utcNow, setUtcNow] = useState('00:00');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, '0');
      setUtcNow(`${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`);
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  // Keyboard shortcut 'M' to toggle sound like fabiantjoeaon.com
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        onToggleSound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onToggleSound]);

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <nav
        className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-start gap-x-6 w-full"
        aria-label="Global Navigation"
      >
        {/* Column 1: Brand Identity + [ ROLE ] */}
        <div className="pointer-events-auto justify-self-start">
          <button
            type="button"
            onClick={() => {
              playTactileClick();
              onNavigateHome();
            }}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <div
              className="font-sans-app font-medium tracking-[-0.035em] text-[#f3f3ef] group-hover:text-[#a2e2e1] transition-colors"
              style={{ fontSize: 'var(--nav-font-size)', lineHeight: 1.2 }}
            >
              Chrono Matrix
            </div>
            <div
              className="site-role-line flex items-center gap-3 mt-2 font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.06em]"
              style={{ fontSize: 'var(--meta-font-size)' }}
            >
              <span>[ PROTOCOL V2.4 · {utcNow} UTC ]</span>
            </div>
          </button>
        </div>

        {/* Column 2: Centered Quick Brackets (Matches [ LI ] ↗  [ X ] ↗  [ EMAIL ] ↗) */}
        <ul
          className="hidden md:flex items-center gap-6 justify-self-center pointer-events-auto font-mono-tech text-[var(--text-muted)] uppercase tracking-[0.06em] pt-0.5"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <li>
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenWorkspace();
              }}
              className="group flex items-center gap-1 hover:text-[#f3f3ef] transition-colors cursor-pointer"
            >
              <span>[ WORKSPACE ]</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenOfflineGuest();
              }}
              className="group flex items-center gap-1 hover:text-[#f3f3ef] transition-colors cursor-pointer"
            >
              <span>[ GUEST OS ]</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onNavigateHome();
              }}
              className="group flex items-center gap-1 hover:text-[#f3f3ef] transition-colors cursor-pointer"
            >
              <span>[ INDEX ]</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </button>
          </li>
        </ul>

        {/* Column 3: Sound Meter + Dash + About Link */}
        <div
          className="justify-self-end flex items-center gap-2.5 sm:gap-3 pointer-events-auto font-sans-app font-medium tracking-[-0.025em] text-[#f3f3ef]"
          style={{ fontSize: 'var(--nav-font-size)', lineHeight: 1.2 }}
        >
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title="Toggle Soundscape (Shortcut: M)"
            className="flex items-center gap-2 hover:text-[#a2e2e1] transition-colors cursor-pointer"
          >
            <span className={`site-sound-meter ${!soundEnabled ? 'is-muted' : ''}`} aria-hidden>
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
            </span>
            <span>{soundEnabled ? 'Mute' : 'Unmute'}</span>
          </button>

          <span className="text-[var(--text-muted)] select-none">—</span>

          <button
            type="button"
            onClick={() => {
              playTactileClick();
              if (activeView === 'about') {
                onNavigateHome();
              } else {
                onNavigateAbout();
              }
            }}
            className={`nav-line-link hover:text-[#a2e2e1] transition-colors cursor-pointer ${
              activeView === 'about' ? 'is-active text-[#a2e2e1]' : ''
            }`}
          >
            {activeView === 'about' ? 'Wall' : 'About'}
          </button>
        </div>
      </nav>
    </header>
  );
};
