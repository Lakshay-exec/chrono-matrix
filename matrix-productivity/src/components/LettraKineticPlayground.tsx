import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Sliders, 
  RotateCcw, 
  Type, 
  Zap,
  Check
} from 'lucide-react';
import { playClickHaptic, playWhooshHaptic, playHarmonicChime } from '../services/audioHaptics';

export type LettraFontVariant = 'grotesk' | 'editorial' | 'mono';

interface LettraPlaygroundProps {
  initialText?: string;
  onTextChange?: (text: string) => void;
  className?: string;
  showControls?: boolean;
}

export const LettraKineticPlayground: React.FC<LettraPlaygroundProps> = ({
  initialText = 'CHRONO MATRIX',
  className = '',
  showControls = true,
}) => {
  const [text, setText] = useState(initialText);
  const [tracking, setTracking] = useState(6); // in px
  const [waveAmplitude, setWaveAmplitude] = useState(18); // in px
  const [waveFrequency, setWaveFrequency] = useState(0.4);
  const [depth3D, setDepth3D] = useState(40); // 3D depth tilt in px
  const [fontVariant, setFontVariant] = useState<LettraFontVariant>('grotesk');
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [time, setTime] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [customPresetsOpen, setCustomPresetsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Animation frame loop for wave oscillation
  useEffect(() => {
    let animId: number;
    let start = performance.now();
    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      setTime(elapsed);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Handle mouse move inside the playground
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    playWhooshHaptic();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0.5, y: 0.5 });
  };

  // Reset to default
  const handleReset = () => {
    setText('CHRONO MATRIX');
    setTracking(6);
    setWaveAmplitude(18);
    setWaveFrequency(0.4);
    setDepth3D(40);
    setFontVariant('grotesk');
    playClickHaptic();
  };

  // Font family styles
  const getFontFamily = () => {
    switch (fontVariant) {
      case 'editorial':
        return 'font-serif-app italic tracking-tight font-normal';
      case 'mono':
        return 'font-mono uppercase font-bold tracking-widest';
      case 'grotesk':
      default:
        return 'font-sans-app font-black uppercase tracking-tight';
    }
  };

  // Characters split with whitespace preserved
  const characters = text.split('');

  // Preset phrases
  const PRESET_PHRASES = [
    'CHRONO MATRIX',
    'MATHEMATICAL LAW',
    'ATOMIC MOMENTUM',
    '(1.01)³⁶⁵ = 37.78×',
    'DISCIPLINE = FREEDOM',
    'PROTOCOL ZERO',
  ];

  return (
    <div 
      className={`relative w-full rounded-3xl border border-white/10 bg-[#09090c]/90 backdrop-blur-2xl p-4 sm:p-7 md:p-8 overflow-hidden shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] transition-all ${className}`}
      style={{ perspective: '1200px' }}
    >
      {/* ─── Top Control Header (Lettra Specimen Bar) ────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/[0.08] text-xs font-mono">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/90 ml-1">
            LETTRA 3D TYPE SPECIMEN
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[9px] text-cyan-300">
            v2.4 KINETIC
          </span>
        </div>

        {/* Font variant selector pills */}
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
          {(['grotesk', 'editorial', 'mono'] as LettraFontVariant[]).map((variant) => (
            <button
              key={variant}
              onClick={() => {
                setFontVariant(variant);
                playClickHaptic();
              }}
              className={`px-2.5 py-1 rounded-lg text-[10px] uppercase font-mono transition-all cursor-pointer ${
                fontVariant === variant
                  ? 'bg-white text-black font-bold shadow-md shadow-white/20'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              {variant}
            </button>
          ))}
        </div>

        {/* Presets dropdown / Quick trigger */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => {
                setCustomPresetsOpen(!customPresetsOpen);
                playClickHaptic();
              }}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 hover:border-white/30 text-[10px] text-white/70 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Type className="w-3 h-3 text-cyan-400" />
              <span className="hidden sm:inline">Specimen:</span>
              <span className="text-white font-semibold truncate max-w-[90px]">{text}</span>
            </button>

            {customPresetsOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 p-2 rounded-2xl bg-[#0e0e12] border border-white/15 shadow-2xl z-50 backdrop-blur-xl space-y-1">
                <div className="px-2 py-1 text-[9px] uppercase tracking-wider text-white/40 font-mono">
                  Curated Kinetic Phrases
                </div>
                {PRESET_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    onClick={() => {
                      setText(phrase);
                      setCustomPresetsOpen(false);
                      playHarmonicChime();
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center justify-between ${
                      text === phrase
                        ? 'bg-white/15 text-cyan-300 font-bold'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{phrase}</span>
                    {text === phrase && <Check className="w-3 h-3 text-cyan-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleReset}
            title="Reset parameters"
            className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 hover:border-white/30 text-white/50 hover:text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* ─── Interactive 3D Canvas Stage ────────────────────────────────────── */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-full min-h-[160px] sm:min-h-[220px] md:min-h-[260px] flex items-center justify-center p-4 rounded-2xl bg-black/50 border border-white/[0.06] overflow-hidden select-none cursor-grab active:cursor-grabbing group"
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Dynamic Specular Spotlight Following Cursor */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle 350px at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(34, 211, 238, 0.15) 0%, rgba(168, 85, 247, 0.08) 45%, transparent 70%)`,
            opacity: isHovered ? 1 : 0.4,
          }}
        />

        {/* Dynamic 3D Grid Floor lines */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]"
          style={{
            transform: `perspective(600px) rotateX(${45 + (mousePos.y - 0.5) * 15}deg) translateY(40px)`,
            transformOrigin: 'bottom center',
          }}
        />

        {/* Floating Sticker Pill Top-Left (Lettra style) */}
        <motion.div
          animate={{
            y: [-3, 3, -3],
            rotate: [-2, -1, -2],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 pointer-events-auto"
        >
          <div className="px-2.5 py-1 rounded-full bg-white text-black text-[9px] sm:text-[10px] font-mono font-bold tracking-wider uppercase shadow-xl flex items-center gap-1 hover:scale-105 transition-transform cursor-pointer">
            <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
            <span>0ms Latency Engine</span>
          </div>
        </motion.div>

        {/* Floating Sticker Pill Bottom-Right (Lettra style) */}
        <motion.div
          animate={{
            y: [3, -3, 3],
            rotate: [2, 1, 2],
          }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 pointer-events-auto"
        >
          <div className="px-2.5 py-1 rounded-full bg-[#18181b] border border-cyan-400/40 text-cyan-300 text-[9px] sm:text-[10px] font-mono tracking-wider uppercase shadow-xl flex items-center gap-1.5 hover:scale-105 transition-transform cursor-pointer">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span>Kinetic 3D Mesh</span>
          </div>
        </motion.div>

        {/* ─── KINETIC LETTER ROW ─────────────────────────────────────────── */}
        <div 
          className="relative z-10 flex flex-wrap items-center justify-center max-w-full text-center"
          style={{
            columnGap: `${tracking}px`,
            rowGap: '8px',
            transform: `perspective(1000px) rotateX(${(mousePos.y - 0.5) * -depth3D}deg) rotateY(${(mousePos.x - 0.5) * depth3D}deg)`,
            transformStyle: 'preserve-3d',
            transition: isHovered ? 'none' : 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {characters.map((char, index) => {
            if (char === ' ') {
              return (
                <span 
                  key={index} 
                  className="inline-block w-3 sm:w-5 md:w-7" 
                  aria-hidden 
                />
              );
            }

            // Wave calculation per character based on index, frequency, and time
            const waveOffset = Math.sin(time * 3 + index * waveFrequency) * waveAmplitude;
            
            // Cursor proximity effect
            const normIndex = index / Math.max(1, characters.length - 1);
            const distToMouse = Math.abs(normIndex - mousePos.x);
            const proximityBoost = isHovered ? Math.max(0, 1 - distToMouse * 2.2) : 0;
            
            const dynamicScale = 1 + proximityBoost * 0.28;
            const dynamicZ = (waveOffset + proximityBoost * 50);
            const dynamicRotateZ = (mousePos.x - 0.5) * 10 + Math.sin(time * 2 + index) * 3;

            return (
              <motion.span
                key={index}
                className={`inline-block relative select-none leading-none ${getFontFamily()}`}
                style={{
                  fontSize: 'clamp(2rem, 6.5vw, 5.5rem)',
                  transform: `translate3d(0px, ${waveOffset}px, ${dynamicZ}px) scale(${dynamicScale}) rotateZ(${dynamicRotateZ}deg)`,
                  transformStyle: 'preserve-3d',
                  textShadow: isHovered
                    ? `0 0 25px rgba(34, 211, 238, ${0.3 + proximityBoost * 0.5}), 0 10px 30px rgba(0,0,0,0.8)`
                    : '0 10px 25px rgba(0,0,0,0.8)',
                  color: proximityBoost > 0.3 ? '#38bdf8' : '#ffffff',
                  transition: 'color 0.2s ease, text-shadow 0.2s ease',
                }}
                whileHover={{
                  scale: 1.45,
                  y: -14,
                  rotateZ: (Math.random() - 0.5) * 18,
                  color: '#22d3ee',
                  transition: { type: 'spring', stiffness: 400, damping: 15 },
                }}
                onClick={() => playHarmonicChime()}
              >
                {char}
                {/* 3D Extrusion Shadow Layer */}
                <span
                  className="absolute inset-0 pointer-events-none select-none opacity-20 text-cyan-500"
                  style={{
                    transform: 'translateZ(-12px) translateY(3px)',
                    filter: 'blur(1px)',
                  }}
                  aria-hidden
                >
                  {char}
                </span>
              </motion.span>
            );
          })}
        </div>
      </div>

      {/* ─── Bottom Interactive Sliders (Lettra Style Studio Controls) ─────── */}
      {showControls && (
        <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-white/50 text-[11px]">
            <div className="flex items-center gap-1.5 text-white/80">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold uppercase tracking-wider text-[10px]">
                Real-Time Kinetic Parametrics
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer"
              >
                {isEditing ? 'Done Editing' : 'Edit Text In-Place'}
              </button>
            </div>
          </div>

          {/* If edit mode is open */}
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-cyan-400/30 flex items-center gap-2"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value.toUpperCase())}
                placeholder="TYPE CUSTOM TEXT HERE..."
                maxLength={24}
                className="w-full bg-transparent border-none outline-none text-white font-mono text-xs uppercase placeholder:text-white/30 tracking-wider"
              />
              <span className="text-[10px] text-white/40 shrink-0">{text.length}/24</span>
            </motion.div>
          )}

          {/* 3 Parameter Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {/* Tracking Slider */}
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/20 transition-all">
              <div className="flex justify-between items-center mb-1 text-[10px] text-white/60">
                <span>Tracking / Kerning</span>
                <span className="text-cyan-300 font-bold">{tracking}px</span>
              </div>
              <input
                type="range"
                min={-4}
                max={24}
                step={1}
                value={tracking}
                onChange={(e) => setTracking(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg cursor-pointer"
              />
            </div>

            {/* Wave Amplitude Slider */}
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/20 transition-all">
              <div className="flex justify-between items-center mb-1 text-[10px] text-white/60">
                <span>Wave Amplitude</span>
                <span className="text-purple-300 font-bold">{waveAmplitude}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={2}
                value={waveAmplitude}
                onChange={(e) => setWaveAmplitude(Number(e.target.value))}
                className="w-full accent-purple-400 h-1 bg-white/10 rounded-lg cursor-pointer"
              />
            </div>

            {/* 3D Depth Tilt Slider */}
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/20 transition-all">
              <div className="flex justify-between items-center mb-1 text-[10px] text-white/60">
                <span>Perspective Tilt</span>
                <span className="text-emerald-300 font-bold">{depth3D}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={70}
                step={5}
                value={depth3D}
                onChange={(e) => setDepth3D(Number(e.target.value))}
                className="w-full accent-emerald-400 h-1 bg-white/10 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
