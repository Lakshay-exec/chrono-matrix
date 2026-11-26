import React, { useState, useRef } from 'react';
import { playKeyClack } from '../../services/lettraAudio';

interface SurfacesTvSectionProps {
  onJumpToSection: (id: string) => void;
}

export const SurfacesTvSection: React.FC<SurfacesTvSectionProps> = ({ onJumpToSection }) => {
  const [typedText, setTypedText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [hoveredTv, setHoveredTv] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const focusTerminal = () => {
    inputRef.current?.focus();
    setIsFocused(true);
  };

  return (
    <section
      id="surfaces"
      onClick={focusTerminal}
      className="relative w-full min-h-[100svh] bg-[#0b0a07] overflow-hidden flex flex-col justify-between select-none cursor-text"
    >
      {/* Hidden input synchronized directly to CRT center screen */}
      <input
        ref={inputRef}
        data-slot="typing-input"
        type="text"
        value={typedText}
        onChange={(e) => {
          setTypedText(e.target.value);
          playKeyClack();
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="Type on the television"
        className="sr-only"
      />

      {/* Wallpaper Botanical Damask Pattern + Moody Key Light Beam */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: '#282516',
          backgroundImage: `
            radial-gradient(ellipse 32px 58px at 26px 38px, rgba(168, 152, 92, 0.24) 0 42%, transparent 45%),
            radial-gradient(ellipse 26px 46px at 64px 72px, rgba(132, 118, 66, 0.2) 0 42%, transparent 45%)
          `,
          backgroundSize: '86px 104px',
        }}
      />
      {/* Shadow cone from top-left and warm light from upper right (step_20_shot_1) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle 680px at 56% 52%, rgba(255, 224, 175, 0.16) 0%, rgba(12, 10, 7, 0.72) 56%, rgba(5, 5, 4, 0.96) 100%)',
        }}
      />

      {/* Wall Etched Stencil Headline ("Now it's / your turn.") */}
      <div className="relative z-10 pt-24 sm:pt-28 text-center pointer-events-none">
        <h2
          className="font-serif-lettra font-bold tracking-[-0.03em] leading-[0.9] text-[#ffedd2]/25 select-none"
          style={{
            fontSize: 'clamp(44px, 8vw, 112px)',
            textShadow: '0 2px 18px rgba(0, 0, 0, 0.85)',
          }}
        >
          Now it&apos;s
          <br />
          your turn.
        </h2>
      </div>

      {/* Main Retro Desk + Stacked Flanking CRT Monitors + Center Interactive Monitor */}
      <div className="relative z-20 w-full max-w-5xl mx-auto px-4 pt-2 pb-16 flex flex-col items-center">
        <div className="relative w-full max-w-[820px] h-[340px] sm:h-[400px] flex items-end justify-center">
          {/* LEFT ARTICULATED RED DESK LAMP + SAUCER MUG */}
          <div className="hidden sm:flex flex-col items-center absolute left-2 sm:left-6 bottom-0 z-30 pointer-events-none">
            <div className="w-12 h-10 bg-[#8d1d16] rounded-t-full rotate-[32deg] shadow-lg border-b-2 border-[#fff4]/30" />
            <div className="w-1.5 h-24 bg-[#451310] -mt-2 rotate-[12deg]" />
            <div className="w-16 h-12 rounded-lg bg-[#a85524] shadow-2xl border-t border-white/15 flex items-center justify-center text-[9px] font-mono-lettra text-black/40">
              COFFEE
            </div>
          </div>

          {/* RIGHT SILVER DESK LAMP + BRUSH CUP */}
          <div className="hidden sm:flex flex-col items-center absolute right-2 sm:right-6 bottom-0 z-30 pointer-events-none">
            <div className="w-11 h-9 bg-[#c2beb6] rounded-t-full -rotate-[32deg] shadow-lg" />
            <div className="w-1.5 h-24 bg-[#6f6b64] -mt-2 -rotate-[12deg]" />
            <div className="w-11 h-14 rounded-b-lg bg-[#a37655] border-t-4 border-[#3a2618] shadow-xl" />
          </div>

          {/* ─── MONITOR 1 (Top-Left): Mini Torn Parchment Sheet Preview -> Back to the sheet ─── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToSection('rich-text');
            }}
            onMouseEnter={() => setHoveredTv('sheet')}
            onMouseLeave={() => setHoveredTv(null)}
            className="hidden sm:block absolute left-[17%] bottom-[165px] w-36 h-28 rounded-xl bg-[#9b8d72] p-2 shadow-2xl border border-black/40 -rotate-2 hover:scale-105 transition-transform cursor-pointer z-10"
          >
            <div className="w-full h-full rounded-md bg-[#5e6d49] overflow-hidden relative flex items-center justify-center">
              <div className="w-20 h-24 bg-[#f4ead6] -rotate-12 shadow p-1.5 text-[5px] text-left text-[#2d241b] leading-tight">
                <strong>Notes from the pond</strong>
                <div className="opacity-60 mt-0.5">27 October — clear and cold...</div>
              </div>
              <div className="crt-scanlines absolute inset-0 opacity-35" />
            </div>

            {hoveredTv === 'sheet' && (
              <div
                className="absolute -top-9 left-1/2 -translate-x-1/2 h-8 px-3 rounded-[20px] flex items-center font-serif-lettra text-xs text-[#ffedd2] whitespace-nowrap -rotate-2"
                style={{
                  background: 'linear-gradient(#b5b5b599,#b5b5b599) padding-box, #0003 border-box',
                  border: '3px solid transparent',
                  backdropFilter: 'blur(4px)',
                }}
              >
                Back to the sheet
              </div>
            )}
          </button>

          {/* ─── MONITOR 2 (Bottom-Left): Mini Falling Leaves -> Back to the leaves ─── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToSection('perspective');
            }}
            onMouseEnter={() => setHoveredTv('leaves')}
            onMouseLeave={() => setHoveredTv(null)}
            className="hidden sm:block absolute left-[7%] bottom-[12px] w-40 h-32 rounded-xl bg-[#7c6e58] p-2.5 shadow-2xl border border-black/50 rotate-1 hover:scale-105 transition-transform cursor-pointer z-20"
          >
            <div className="w-full h-full rounded-md bg-gradient-to-b from-[#0077ea] to-[#87ccff] overflow-hidden relative flex items-center justify-center">
              <span className="text-[11px] font-serif-lettra text-white font-semibold -rotate-6 drop-shadow">
                From every angle
              </span>
              <div className="crt-scanlines absolute inset-0 opacity-35" />
            </div>

            {hoveredTv === 'leaves' && (
              <div
                className="absolute -top-9 left-1/2 -translate-x-1/2 h-8 px-3 rounded-[20px] flex items-center font-serif-lettra text-xs text-[#ffedd2] whitespace-nowrap rotate-2"
                style={{
                  background: 'linear-gradient(#b5b5b599,#b5b5b599) padding-box, #0003 border-box',
                  border: '3px solid transparent',
                  backdropFilter: 'blur(4px)',
                }}
              >
                Back to the leaves
              </div>
            )}
          </button>

          {/* ─── MONITOR 3 (Top-Right Red CRT): Mini Canopy Tree -> Back to the canopy ─── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToSection('walk-through');
            }}
            onMouseEnter={() => setHoveredTv('canopy')}
            onMouseLeave={() => setHoveredTv(null)}
            className="hidden sm:block absolute right-[18%] bottom-[172px] w-36 h-28 rounded-xl bg-[#b42c1a] p-2 shadow-2xl border border-black/45 rotate-2 hover:scale-105 transition-transform cursor-pointer z-10"
          >
            <div className="w-full h-full rounded-md bg-gradient-to-b from-[#0b85f4] to-[#68c3ff] overflow-hidden relative flex items-end justify-center p-2">
              <div className="w-16 h-12 rounded-full bg-gradient-to-t from-[#d62828] to-[#fcbf49] mb-1" />
              <div className="crt-scanlines absolute inset-0 opacity-35" />
            </div>

            {hoveredTv === 'canopy' && (
              <div
                className="absolute -top-9 left-1/2 -translate-x-1/2 h-8 px-3 rounded-[20px] flex items-center font-serif-lettra text-xs text-[#ffedd2] whitespace-nowrap rotate-2"
                style={{
                  background: 'linear-gradient(#b5b5b599,#b5b5b599) padding-box, #0003 border-box',
                  border: '3px solid transparent',
                  backdropFilter: 'blur(4px)',
                }}
              >
                Back to the canopy
              </div>
            )}
          </button>

          {/* ─── MONITOR 4 (Bottom-Right Wide CRT): Koi Pond -> Back to the pond ─── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToSection('interaction');
            }}
            onMouseEnter={() => setHoveredTv('pond')}
            onMouseLeave={() => setHoveredTv(null)}
            className="hidden sm:block absolute right-[6%] bottom-[10px] w-48 h-32 rounded-xl bg-[#27241f] p-2.5 shadow-2xl border border-black/60 -rotate-1 hover:scale-105 transition-transform cursor-pointer z-20"
          >
            <div className="w-full h-full rounded-md bg-[#063a2b] overflow-hidden relative flex items-center justify-center">
              <span className="font-serif-lettra text-xs text-[#24cca4] font-medium">
                Make it respond.
              </span>
              <div className="crt-scanlines absolute inset-0 opacity-35" />
            </div>

            {hoveredTv === 'pond' && (
              <div
                className="absolute -top-9 left-1/2 -translate-x-1/2 h-8 px-3 rounded-[20px] flex items-center font-serif-lettra text-xs text-[#ffedd2] whitespace-nowrap -rotate-2"
                style={{
                  background: 'linear-gradient(#b5b5b599,#b5b5b599) padding-box, #0003 border-box',
                  border: '3px solid transparent',
                  backdropFilter: 'blur(4px)',
                }}
              >
                Back to the pond
              </div>
            )}
          </button>

          {/* ─── CENTER WOOD-BEZEL RETRO MONITOR (Interactive Typing Screen) ─── */}
          <div className="relative z-30 w-[min(92vw,340px)] h-[275px] rounded-2xl bg-[#6e3a1a] p-4 shadow-[0_32px_70px_rgba(0,0,0,0.85)] border-2 border-[#8c4b23]/50 flex flex-col justify-between">
            {/* Curved Dark Phosphor Screen */}
            <div
              className="relative flex-1 rounded-xl bg-[#24323c] border-4 border-[#131a1f] overflow-hidden p-4 shadow-inner flex flex-col justify-between"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 45%, #374c5b 0%, #1d2932 72%, #11181e 100%)',
              }}
            >
              {/* Faint dark flower/leaf reflection inside phosphor glass */}
              <div
                className="absolute inset-0 pointer-events-none opacity-15 flex items-center justify-center"
                aria-hidden
              >
                <div className="w-36 h-36 rounded-full border-4 border-white/20" />
              </div>

              {/* Crisp CRT Serif + Mono Terminal Text */}
              <div className="relative z-10 font-serif-lettra text-[13px] sm:text-[14px] leading-snug text-[#eef5f8] drop-shadow-[0_0_6px_rgba(180,230,255,0.45)]">
                <p>Give your agent a font and an idea.</p>
                <p>Lettra does the rest.</p>

                <div className="mt-4 font-mono-lettra text-[12px] sm:text-[13px] text-[#ffffff] break-words">
                  <span className="opacity-75">&gt; </span>
                  <span>{typedText}</span>
                  <span
                    className={`inline-block w-2 h-3.5 align-middle ml-0.5 bg-white ${
                      isFocused ? 'animate-pulse' : 'opacity-65'
                    }`}
                  />
                </div>
              </div>

              <div className="relative z-10 text-[9px] font-mono-lettra text-white/35">
                {typedText.length === 0 ? 'Click & type anything on the monitor' : 'Live shader input active'}
              </div>

              <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-45" />
            </div>

            {/* Monitor Control Knob Strip */}
            <div className="h-5 pt-2 flex items-center justify-end gap-1.5 px-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#29170b] border border-white/10" />
              <span className="w-2.5 h-2.5 rounded-sm bg-[#29170b] border border-white/10" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]" />
            </div>
          </div>

          {/* RETRO MECHANICAL KEYBOARD (Sitting slightly right of monitor base) */}
          <div className="hidden sm:grid grid-cols-10 gap-1 absolute left-1/2 ml-6 -bottom-3 w-48 p-2 rounded-md bg-[#9e9482] border-b-4 border-[#5a5347] shadow-2xl z-40 pointer-events-none -rotate-1">
            {Array.from({ length: 30 }).map((_, idx) => (
              <span key={idx} className="h-2 rounded-[1px] bg-[#dcd5c9] shadow-xs" />
            ))}
          </div>
        </div>

        {/* Wooden Table Edge Plank */}
        <div
          className="w-full h-8 rounded-sm border-t border-[#755338] shadow-2xl -mt-1 relative z-20"
          style={{
            background: 'linear-gradient(180deg, #523926 0%, #2a1c12 100%)',
          }}
        />
      </div>
    </section>
  );
};
