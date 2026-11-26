import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Calendar, 
  TrendingUp, 
  Moon, 
  ShieldAlert, 
  Plus, 
  Volume2, 
  VolumeX, 
  Sun, 
  RotateCcw, 
  Download, 
  Film, 
  Layers, 
  X,
  Sliders,
  ArrowRight
} from 'lucide-react';
import { isSoundEnabled, setSoundEnabled, playTactileClick } from '../services/audioHaptics';

interface CommandItem {
  id: string;
  category: 'Navigation' | 'Actions' | 'Settings';
  label: string;
  detail: string;
  icon: React.ElementType;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToSection: (sectionId: string) => void;
  onOpenAddTask: () => void;
  onOpenReset: () => void;
  onToggleTheme: () => void;
  onSetLayout: (layout: 'cinema' | 'stream' | 'deck') => void;
  onOpenDownload: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigateToSection,
  onOpenAddTask,
  onOpenReset,
  onToggleTheme,
  onSetLayout,
  onOpenDownload,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  const commands: CommandItem[] = [
    {
      id: 'nav-matrix',
      category: 'Navigation',
      label: 'Act I: Ritual Architecture',
      detail: 'View monthly execution matrix and habit grid',
      icon: Calendar,
      shortcut: '1',
      action: () => { onNavigateToSection('section-matrix'); onClose(); },
    },
    {
      id: 'nav-curve',
      category: 'Navigation',
      label: 'Act II: 37.78× Singularity',
      detail: 'Inspect compounding trajectory & interactive simulator',
      icon: TrendingUp,
      shortcut: '2',
      action: () => { onNavigateToSection('section-curve'); onClose(); },
    },
    {
      id: 'nav-sleep',
      category: 'Navigation',
      label: 'Act III: Circadian Recovery',
      detail: 'Log sleep sessions & inspect 14-night telemetry',
      icon: Moon,
      shortcut: '3',
      action: () => { onNavigateToSection('section-sleep'); onClose(); },
    },
    {
      id: 'nav-tribunal',
      category: 'Navigation',
      label: 'Act IV: Discipline Tribunal',
      detail: 'View 48-hour breaches and sovereign integrity',
      icon: ShieldAlert,
      shortcut: '4',
      action: () => { onNavigateToSection('section-accountability'); onClose(); },
    },
    {
      id: 'action-add-ritual',
      category: 'Actions',
      label: 'Create New Sovereign Ritual',
      detail: 'Add habit with daily cadence, color tag & category',
      icon: Plus,
      shortcut: '+',
      action: () => { onOpenAddTask(); onClose(); },
    },
    {
      id: 'action-cinema',
      category: 'Actions',
      label: 'Switch to 🎬 Cinema Scene Mode',
      detail: 'Film-grade 3D camera transitions and anamorphic horizon',
      icon: Film,
      action: () => { onSetLayout('cinema'); onClose(); },
    },
    {
      id: 'action-stream',
      category: 'Actions',
      label: 'Switch to 📜 Continuous Scroll Stream',
      detail: 'Continuous vertical document feed with progress bar',
      icon: Sliders,
      action: () => { onSetLayout('stream'); onClose(); },
    },
    {
      id: 'action-deck',
      category: 'Actions',
      label: 'Switch to 🎴 Focused Deck Mode',
      detail: 'Single card viewport with keyboard arrow paging',
      icon: Layers,
      action: () => { onSetLayout('deck'); onClose(); },
    },
    {
      id: 'settings-sound',
      category: 'Settings',
      label: soundOn ? 'Disable Audio Haptics (Mute)' : 'Enable Audio Haptics (Sound On)',
      detail: 'Subtle mechanical click synthesizer for habit checks',
      icon: soundOn ? VolumeX : Volume2,
      action: () => {
        const next = !soundOn;
        setSoundOn(next);
        setSoundEnabled(next);
        playTactileClick();
      },
    },
    {
      id: 'settings-theme',
      category: 'Settings',
      label: 'Toggle Light / Dark Celestial Mode',
      detail: 'Switch between Obsidian Deep Space & High-Contrast Daylight',
      icon: Sun,
      action: () => { onToggleTheme(); onClose(); },
    },
    {
      id: 'settings-backup',
      category: 'Settings',
      label: 'Open Offline Backup & Export Hub',
      detail: 'Export encrypted JSON backup or CSV audit trail',
      icon: Download,
      action: () => { onOpenDownload(); onClose(); },
    },
    {
      id: 'settings-reset',
      category: 'Settings',
      label: 'Discipline Fresh Start / Reset Strikes',
      detail: 'Pardon active strikes and reset baseline to today',
      icon: RotateCcw,
      action: () => { onOpenReset(); onClose(); },
    },
  ];

  const filtered = commands.filter((cmd) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      cmd.detail.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
      playTactileClick();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1));
      playTactileClick();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[selectedIndex];
      if (item) {
        playTactileClick();
        item.action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Palette Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl rounded-3xl liquid-glass border border-white/20 shadow-[0_25px_70px_rgba(0,0,0,0.8)] overflow-hidden z-10 flex flex-col"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-4 sm:px-5 py-4 border-b border-white/10">
              <Search className="w-4 h-4 text-white/50 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type a command or search acts... (e.g. Matrix, Sleep, Simulator)"
                className="w-full bg-transparent text-sm font-mono text-white placeholder-white/35 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Command List */}
            <div className="max-h-[360px] overflow-y-auto p-2 space-y-1" style={{ scrollbarGutter: 'stable' }}>
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-xs font-mono opacity-40 text-white">
                  No commands match "{query}"
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isSel = idx === selectedIndex;
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        playTactileClick();
                        item.action();
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer ${
                        isSel
                          ? 'bg-white text-black font-semibold shadow-md'
                          : 'text-white/80 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                            isSel
                              ? 'bg-black text-white border-black/20'
                              : 'bg-white/[0.06] text-white/70 border-white/10'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className={`text-xs font-mono truncate ${isSel ? 'text-black font-bold' : 'text-white'}`}>
                            {item.label}
                          </div>
                          <div className={`text-[10px] font-mono truncate ${isSel ? 'text-black/60' : 'text-white/40'}`}>
                            {item.detail}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {item.shortcut && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[9px] font-mono border ${
                              isSel
                                ? 'bg-black/10 text-black border-black/20'
                                : 'bg-white/[0.06] text-white/50 border-white/10'
                            }`}
                          >
                            {item.shortcut}
                          </span>
                        )}
                        <ArrowRight className={`w-3.5 h-3.5 opacity-60 ${isSel ? 'text-black' : 'text-white/40'}`} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Telemetry */}
            <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-[10px] font-mono opacity-50 text-white">
              <div className="flex items-center gap-2">
                <span>↑↓ Navigate</span>
                <span>•</span>
                <span>↵ Execute</span>
                <span>•</span>
                <span>Esc Close</span>
              </div>
              <span>CHRONO COMMAND MATRIX</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
