import React, { useState } from 'react';
import { Check, Flame, ShieldAlert, ArrowRight, Terminal, HardDrive } from 'lucide-react';
import type { ModuleSlideSpec } from '../../data/chronoModules';
import { playTactileClick, playCompletionChime } from '../../services/audioHaptics';

interface ModuleSlideDemoProps {
  slide: ModuleSlideSpec;
  accentHex: string;
  onLaunchModule: () => void;
  onExploreOffline: () => void;
}

export const ModuleSlideDemo: React.FC<ModuleSlideDemoProps> = ({
  slide,
  accentHex,
  onLaunchModule,
  onExploreOffline,
}) => {
  // Interactive mini states inside the 16:9 glass screen
  const [checks, setChecks] = useState([true, true, true, true, true, false, true]);
  const [simRate, setSimRate] = useState(86);
  const [preset, setPreset] = useState<'8h' | '7h' | '9h'>('8h');
  const [filter, setFilter] = useState<'ALL' | 'FOCUS' | 'CODE'>('ALL');
  const [restituted, setRestituted] = useState(false);

  const toggleDay = (idx: number) => {
    setChecks((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      if (next[idx]) playCompletionChime();
      else playTactileClick();
      return next;
    });
  };

  const simMultiplier = (1 + 36.78 * (simRate / 100)).toFixed(2);

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-5 sm:p-8 select-none overflow-hidden bg-[#060608]/85">
      {/* Subtle film grain & vignette matching frosted WebGL slide */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accentHex}22 0%, transparent 72%)`,
        }}
      />

      {/* Top HUD Bar inside 16:9 canvas */}
      <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.14em] text-white/55">
        <span className="flex items-center gap-2">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: accentHex }}
          />
          <span>[ DEMO // {slide.code} — {slide.label} ]</span>
        </span>
        <span className="hidden sm:inline opacity-70">INTERACTIVE SPECIMEN</span>
      </div>

      {/* Main Centered Demo Viewport */}
      <div className="relative z-10 flex-1 flex items-center justify-center my-2">
        {slide.demoType === 'matrix-grid' || slide.demoType === 'matrix-streak' || slide.demoType === 'matrix-filter' ? (
          <div className="w-full max-w-md space-y-4 font-mono-tech">
            <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                {(['ALL', 'FOCUS', 'CODE'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFilter(f);
                      playTactileClick();
                    }}
                    className={`px-2 py-0.5 text-[9px] rounded transition-colors cursor-pointer ${
                      filter === f ? 'bg-white text-black font-bold' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    [{f}]
                  </button>
                ))}
              </div>
              <span className="text-amber-300 flex items-center gap-1 text-[10px]">
                <Flame className="w-3 h-3 fill-amber-400 text-amber-400" />
                {checks.filter(Boolean).length}D CHAIN
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-white/90">
                <span className="font-sans-app font-medium">
                  {filter === 'CODE' ? 'System Architecture Build' : 'Deep Cognitive Protocol (90m)'}
                </span>
                <span className="text-[10px]" style={{ color: accentHex }}>
                  {Math.round((checks.filter(Boolean).length / 7) * 100)}%
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {checks.map((val, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDay(i);
                    }}
                    className={`aspect-square rounded-sm flex items-center justify-center border transition-all cursor-pointer ${
                      val
                        ? 'bg-[#f3f3ef] text-[#08080a] border-white shadow-[0_0_16px_rgba(255,255,255,0.3)]'
                        : 'border-white/20 text-white/25 hover:border-white/55 bg-white/[0.02]'
                    }`}
                    title={`Toggle Day ${i + 1}`}
                  >
                    {val ? <Check className="w-3.5 h-3.5 stroke-[2.8]" /> : `0${i + 1}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : slide.demoType.startsWith('curve-') ? (
          <div className="w-full max-w-md space-y-3 font-mono-tech">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] text-white/55">[ COMPOUND VECTOR ]</span>
              <span className="text-xl sm:text-2xl font-bold" style={{ color: accentHex }}>
                {simMultiplier}×
              </span>
            </div>

            {/* Crisp vector exponential SVG */}
            <svg viewBox="0 0 300 90" className="w-full h-24 overflow-visible">
              <line x1="0" y1="80" x2="300" y2="80" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
              {/* Decay baseline */}
              <path
                d="M 5 72 Q 140 80 295 86"
                fill="none"
                stroke="rgba(244, 63, 94, 0.55)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Growth curve driven dynamically by slider */}
              <path
                d={`M 5 78 Q 160 ${80 - simRate * 0.25} 295 ${82 - simRate * 0.72}`}
                fill="none"
                stroke={accentHex}
                strokeWidth="2.5"
                style={{ filter: `drop-shadow(0 0 8px ${accentHex})` }}
              />
              <circle
                cx="295"
                cy={82 - simRate * 0.72}
                r="4"
                fill="#f3f3ef"
              />
            </svg>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-[10px] text-white/60 w-24">DISCIPLINE {simRate}%</span>
              <input
                type="range"
                min={20}
                max={100}
                value={simRate}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  setSimRate(Number(e.target.value));
                  playTactileClick();
                }}
                className="flex-1 accent-emerald-400 h-1 cursor-pointer"
              />
            </div>
          </div>
        ) : slide.demoType.startsWith('sleep-') ? (
          <div className="w-full max-w-md space-y-4 font-mono-tech">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
              <span className="text-white/60">[ CIRCADIAN WINDOW ]</span>
              <div className="flex gap-1.5">
                {(['7h', '8h', '9h'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreset(p);
                      playTactileClick();
                    }}
                    className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                      preset === p ? 'bg-white text-black font-bold' : 'border border-white/15 text-white/60'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 border border-white/10 bg-white/[0.02]">
                <div className="text-[9px] text-white/45">TARGET</div>
                <div className="text-base font-bold text-white mt-0.5">{preset === '7h' ? '7.0h' : preset === '8h' ? '8.0h' : '9.0h'}</div>
              </div>
              <div className="p-2.5 border border-white/10 bg-white/[0.02]">
                <div className="text-[9px] text-white/45">DEEP CORE</div>
                <div className="text-base font-bold text-indigo-300 mt-0.5">
                  {preset === '7h' ? '3h 40m' : preset === '8h' ? '4h 12m' : '4h 50m'}
                </div>
              </div>
              <div className="p-2.5 border border-white/10 bg-white/[0.02]">
                <div className="text-[9px] text-white/45">EFFICIENCY</div>
                <div className="text-base font-bold text-cyan-300 mt-0.5">94%</div>
              </div>
            </div>
          </div>
        ) : slide.demoType.startsWith('tribunal-') ? (
          <div className="w-full max-w-md space-y-4 font-mono-tech">
            <div className="flex items-center justify-between text-[11px] border-b border-white/10 pb-2">
              <span className="text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                {restituted ? '[ PROTOCOL CLEARED ]' : '[ BREACH RADAR // 48H ]'}
              </span>
              <span className="text-white/50">{restituted ? '0 STRIKES' : 'STRIKE 01 ACTIVE'}</span>
            </div>
            <div className="p-3 border border-rose-500/35 bg-rose-500/10 flex items-center justify-between gap-4">
              <div className="text-[11px] text-white/80">
                {restituted
                  ? 'Sanction verified. Matrix execution unlocked.'
                  : 'Sanction: 20m Zero-Distraction Sprint'}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRestituted(!restituted);
                  playCompletionChime();
                }}
                className="px-3 py-1 bg-white text-black font-bold text-[10px] shrink-0 cursor-pointer hover:bg-white/90"
              >
                {restituted ? '[ RESET ]' : '[ VERIFY ]'}
              </button>
            </div>
          </div>
        ) : slide.demoType === 'terminal-hud' ? (
          <div className="w-full max-w-md border border-white/15 bg-black/70 p-3.5 font-mono-tech text-[11px] space-y-2">
            <div className="flex items-center gap-2 text-cyan-300 border-b border-white/10 pb-2">
              <Terminal className="w-3.5 h-3.5" />
              <span>&gt; chrono.execute --module=matrix --sync=local</span>
            </div>
            <div className="text-white/60 text-[10px] space-y-1">
              <div>[OK] IndexedDB verified (0.4ms)</div>
              <div>[OK] Compound trajectory calibrated: 37.78×</div>
              <div>[READY] Press Ctrl+K inside workspace</div>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 max-w-sm">
            <div className="font-serif-app italic text-xl sm:text-2xl text-[#f3f3ef]">
              Air-gapped execution with instant response.
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono-tech text-[11px]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playCompletionChime();
                  onLaunchModule();
                }}
                className="px-4 py-2 bg-[#f3f3ef] text-[#08080a] font-bold tracking-wider uppercase flex items-center gap-2 hover:bg-[#a2e2e1] transition-colors cursor-pointer"
              >
                <span>[ OPEN MODULE IN WORKSPACE ]</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playTactileClick();
                  onExploreOffline();
                }}
                className="px-3 py-2 border border-white/25 text-white/80 hover:text-white hover:border-white/50 flex items-center gap-1.5 cursor-pointer"
              >
                <HardDrive className="w-3 h-3 text-cyan-300" />
                <span>[ GUEST SANDBOX ]</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Caption */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-serif-app italic text-white/65 border-t border-white/[0.08] pt-2.5">
        <span className="truncate">{slide.caption}</span>
        <span className="font-mono-tech text-[9px] not-italic text-white/40 ml-4 shrink-0">
          {slide.code} / 04
        </span>
      </div>
    </div>
  );
};
