import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { UserStats, ThemeMode } from '../types';
import type { User } from '../services/firebase';
import {
  Flame,
  Zap,
  Quote,
  Download,
  LogOut,
  LogIn,
  Moon as MoonIcon,
  Sun,
  MoreVertical,
  Calendar,
  TrendingUp,
  ShieldAlert,
  Clock,
  Activity,
  Search,
} from 'lucide-react';
import { isSoundEnabled, setSoundEnabled, playTactileClick } from '../services/audioHaptics';

interface NavbarProps {
  stats: UserStats;
  potatoMode: boolean;
  onTogglePotatoMode: () => void;
  showQuote: boolean;
  onToggleQuote: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeSection: string;
  onScrollToSection: (sectionId: string) => void;
  user: User | null;
  onLogout: () => void;
  onOpenDownload: () => void;
  onOpenAuth?: () => void;
  activeStrikesCount: number;
  onOpenCommandPalette?: () => void;
}

// ─── Live UTC Clock & Audit Countdown ─────────────────────────────────────────
const LiveAuditClock: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = (n: number) => String(n).padStart(2, '0');
  const h = p(now.getUTCHours());
  const m = p(now.getUTCMinutes());
  const s = p(now.getUTCSeconds());

  const remainingHours = 23 - now.getUTCHours();
  const remainingMins = 59 - now.getUTCMinutes();
  const remainingSecs = 59 - now.getUTCSeconds();

  return (
    <div className="hidden xl:flex items-center gap-2 font-mono text-[11px] tabular-nums opacity-60">
      <span className="flex items-center gap-1">
        <Clock className="w-3 h-3 text-cyan-400" />
        <span>{h}:{m}:{s} UTC</span>
      </span>
      <span className="opacity-30">·</span>
      <span className="text-amber-400/90">
        Audit in {p(remainingHours)}:{p(remainingMins)}:{p(remainingSecs)}
      </span>
    </div>
  );
};

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  potatoMode,
  onTogglePotatoMode,
  showQuote,
  onToggleQuote,
  theme,
  onToggleTheme,
  activeSection,
  onScrollToSection,
  user,
  onLogout,
  onOpenDownload,
  onOpenAuth,
  activeStrikesCount,
  onOpenCommandPalette,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#08080a]/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-15 flex items-center justify-between gap-3">
        
        {/* Left: Brand Signature */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer select-none shrink-0" 
          onClick={() => onScrollToSection('section-matrix')}
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 beacon-pulse" />
          <div className="flex items-baseline gap-2">
            <span className="font-sans-app font-bold tracking-[0.18em] text-xs sm:text-sm text-white uppercase">
              CHRONO MATRIX
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full border border-white/10 text-[9px] font-mono opacity-50 uppercase">
              v2.4
            </span>
          </div>
        </div>

        {/* Center: Desktop Segmented Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1.5 liquid-glass p-1 rounded-full border border-white/10 text-xs font-mono">
          {[
            { id: 'section-matrix', label: 'Ritual Matrix', icon: Calendar },
            { id: 'section-curve', label: '1% Trajectory', icon: TrendingUp },
            { id: 'section-sleep', label: 'Circadian Sleep', icon: MoonIcon },
            { id: 'section-accountability', label: 'Breach Tribunal', icon: ShieldAlert },
          ].map((tab) => {
            const Icon = tab.icon;
            const isAct = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onScrollToSection(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full transition-all cursor-pointer relative z-10 ${
                  isAct
                    ? 'text-black font-bold'
                    : 'text-white/60 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {isAct && (
                  <motion.div
                    layoutId="navbar-active-tab-indicator"
                    className="absolute inset-0 bg-white rounded-full -z-10 shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'section-accountability' && activeStrikesCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-0.5" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Telemetry Capsule + Tools + Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LiveAuditClock />

          {/* Metric Capsule */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full liquid-glass border border-white/12 text-xs font-mono cursor-default">
            <div className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-emerald-400" />
              <span className="font-bold text-white">{stats.dailyPercentage}%</span>
              <span className="opacity-40 text-[9px] uppercase hidden sm:inline">Today</span>
            </div>
            
            <div className="w-px h-3 bg-white/15" />
            
            <div className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="font-bold text-amber-300">{stats.activeStreak}d</span>
            </div>
          </div>

          {/* Interactive Quick Command HUD Trigger */}
          {onOpenCommandPalette && (
            <button
              onClick={() => {
                playTactileClick();
                onOpenCommandPalette();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass border border-white/10 hover:border-white/30 text-xs font-mono text-white/70 hover:text-white transition-all cursor-pointer"
              title="Open Command Palette (Ctrl+K or ⌘K)"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-bold opacity-80">⌘K</span>
            </button>
          )}

          {/* Audio Haptics Mute / Unmute Button (5x4 Animated LED Meter) */}
          <button
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              setSoundEnabled(next);
              if (next) playTactileClick();
            }}
            title={soundOn ? "Mute Audio Engine" : "Enable Audio Engine"}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg opacity-80 hover:opacity-100 hover:bg-white/[0.06] transition-all cursor-pointer font-mono-tech text-[10px] uppercase text-[#f3f3ef]"
          >
            <span className={`site-sound-meter ${!soundOn ? 'is-muted' : ''}`} aria-hidden>
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
              <span className="site-sound-bar" />
            </span>
            <span className="hidden xl:inline">{soundOn ? 'Mute' : 'Unmute'}</span>
          </button>

          {/* Theme Toggle (Light / Dark) */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-2 rounded-xl opacity-60 hover:opacity-100 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <MoonIcon className="w-4 h-4 text-zinc-300" />}
          </button>

          {/* Desktop Tools */}
          <div className="hidden md:flex items-center gap-1">
            {/* Potato Mode */}
            <button
              onClick={onTogglePotatoMode}
              title={potatoMode ? "Potato Mode ON (Animations OFF)" : "Potato Mode OFF (Animations ON)"}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                potatoMode
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'opacity-50 hover:opacity-100 hover:bg-white/[0.06]'
              }`}
            >
              <Zap className="w-4 h-4" />
            </button>

            {/* Quote Toggle */}
            <button
              onClick={onToggleQuote}
              title={showQuote ? "Hide Quote Banner" : "Show Quote Banner"}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                showQuote
                  ? 'bg-white/10 opacity-100'
                  : 'opacity-50 hover:opacity-100 hover:bg-white/[0.06]'
              }`}
            >
              <Quote className="w-4 h-4" />
            </button>

            {/* Download Hub */}
            <button
              onClick={onOpenDownload}
              title="Download Offline App & Backups"
              className="p-2 rounded-xl opacity-50 hover:opacity-100 hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* User Sign In or Avatar */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-6 h-6 rounded-full ring-1 ring-white/20 object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-mono font-bold text-white">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-1.5 rounded-lg opacity-40 hover:opacity-100 hover:text-rose-400 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full btn-solid-invert text-xs font-mono font-bold tracking-wide transition-all btn-press btn-shimmer cursor-pointer shadow-md"
              title="Sign in to save and sync data"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mobile Overflow Menu Button */}
          <div className="relative md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-all cursor-pointer"
              title="More options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {mobileMenuOpen && (
              <div 
                className="absolute right-0 top-full mt-2 w-48 p-2 rounded-2xl liquid-glass border border-white/15 shadow-2xl z-50 space-y-1 text-xs font-mono"
                onClick={() => setMobileMenuOpen(false)}
              >
                <button
                  onClick={onTogglePotatoMode}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/[0.08] transition-all text-left"
                >
                  <span className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" /> Potato Mode
                  </span>
                  <span className="text-[10px] opacity-50">{potatoMode ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  onClick={onToggleQuote}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/[0.08] transition-all text-left"
                >
                  <span className="flex items-center gap-2">
                    <Quote className="w-3.5 h-3.5" /> Quote Banner
                  </span>
                  <span className="text-[10px] opacity-50">{showQuote ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  onClick={onOpenDownload}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/[0.08] transition-all text-left"
                >
                  <Download className="w-3.5 h-3.5" /> Offline & Backup
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
