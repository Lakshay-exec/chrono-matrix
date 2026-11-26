import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';

interface PerspectiveLeafSectionProps {
  onOpenDrawer: () => void;
}

export const PerspectiveLeafSection: React.FC<PerspectiveLeafSectionProps> = ({ onOpenDrawer }) => {
  const [tilt, setTilt] = useState({ x: 8, y: -10, z: -4 });
  const [time, setTime] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setTime((now - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setTilt({
      x: ny * -20 + 6,
      y: nx * 24 - 8,
      z: nx * 6 - 3,
    });
  };

  const ambientX = Math.sin(time * 0.9) * 8 + tilt.x;
  const ambientY = Math.cos(time * 0.7) * 10 + tilt.y;
  const ambientZ = Math.sin(time * 0.5) * 4 + tilt.z;

  return (
    <section
      id="perspective"
      onMouseMove={handleMouseMove}
      className="relative w-full h-[145vh] overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #0077ea 0%, #0d96f7 58%, #85ccff 88%, #d7f0ff 100%)',
      }}
    >
      {/* Cloud streaks & atmospheric drifting leaves behind big hero leaf */}
      <div className="sticky top-0 w-full h-[100svh] flex items-center justify-center overflow-hidden" style={{ perspective: '1100px' }}>
        {/* Painterly white cumulus bottoms */}
        <div
          className="absolute inset-x-0 bottom-0 h-44 pointer-events-none opacity-85"
          style={{
            background:
              'radial-gradient(circle at 12% 100%, #fff 0%, #fff 18%, transparent 19%), radial-gradient(circle at 38% 110%, #fff 0%, #fff 24%, transparent 25%), radial-gradient(circle at 72% 105%, #fff 0%, #fff 22%, transparent 23%), radial-gradient(circle at 92% 95%, #fff 0%, #fff 16%, transparent 17%)',
          }}
        />

        {/* Diagonal cirrus streaks */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              'repeating-linear-gradient(-42deg, transparent 0 44px, rgba(255,255,255,0.45) 44px 52px, transparent 52px 140px)',
          }}
        />

        {/* ─── GIANT 3D TUMBLING AUTUMN LEAF WITH WORDS BAKED IN UV SPACE ─── */}
        <div
          className="relative flex items-center justify-center transition-transform duration-150 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${ambientX}deg) rotateY(${ambientY}deg) rotateZ(${ambientZ}deg)`,
          }}
        >
          {/* SVG Painted Autumn Leaf with midrib veins & serrated warm orange-red gradient */}
          <div className="relative w-[min(86vw,580px)] aspect-[1/1.12] drop-shadow-[0_32px_48px_rgba(12,48,108,0.42)]">
            <svg viewBox="0 0 500 560" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="leafBodyGrad" x1="15%" y1="5%" x2="88%" y2="92%">
                  <stop offset="0%" stopColor="#8d150b" />
                  <stop offset="28%" stopColor="#d9380d" />
                  <stop offset="65%" stopColor="#f77f00" />
                  <stop offset="100%" stopColor="#fcbf49" />
                </linearGradient>
                <radialGradient id="leafSpecGrad" cx="40%" cy="38%" r="55%">
                  <stop offset="0%" stopColor="rgba(255, 225, 160, 0.35)" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
              </defs>

              {/* Stem from top */}
              <path
                d="M272 -40 C268 18, 258 45, 252 68"
                stroke="#6b1a0c"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />

              {/* Leaf Silhouette */}
              <path
                d="M252 56
                   C290 66, 365 88, 412 135
                   L396 146 L432 174 L414 185
                   C446 218, 474 268, 476 318
                   L454 328 L468 358 L446 364
                   C442 406, 418 454, 378 492
                   C338 525, 290 526, 250 510
                   C195 498, 128 458, 92 400
                   L108 386 L74 358 L92 344
                   C66 296, 58 242, 74 192
                   L98 185 L88 152 L118 148
                   C142 104, 198 70, 252 56 Z"
                fill="url(#leafBodyGrad)"
              />
              <path
                d="M252 56 C290 66, 365 88, 412 135 C446 218, 474 268, 476 318 C442 406, 418 454, 378 492 C338 525, 290 526, 250 510 C195 498, 128 458, 92 400 C66 296, 58 242, 74 192 C142 104, 198 70, 252 56 Z"
                fill="url(#leafSpecGrad)"
              />

              {/* Dark organic leaf veins */}
              <g stroke="rgba(96, 18, 8, 0.45)" strokeWidth="2.4" fill="none" strokeLinecap="round">
                <path d="M252 56 Q278 270 374 494" strokeWidth="3.8" />
                <path d="M262 140 Q335 150 400 142" />
                <path d="M270 220 Q365 225 444 218" />
                <path d="M292 315 Q395 318 468 326" />
                <path d="M264 175 Q175 182 108 162" />
                <path d="M274 268 Q170 284 82 260" />
                <path d="M295 366 Q185 388 94 374" />
              </g>
            </svg>

            {/* "From every / angle" mapped directly onto leaf surface (catches light & turns in 3D!) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center"
              style={{
                transform: 'translateZ(6px) rotate(-4deg)',
              }}
            >
              <div
                className="font-serif-lettra font-medium text-[#fff4ea] leading-[0.96] tracking-[-0.03em] drop-shadow-[0_2px_10px_rgba(110,16,8,0.45)]"
                style={{ fontSize: 'clamp(36px, 5.2vw, 66px)' }}
              >
                From every
                <br />
                angle
              </div>
            </div>

            {/* + Read More trigger pill sitting right beside the words (matches step_28_shot_2.png) */}
            <div
              data-pill-theme="light"
              className="absolute top-[52%] -right-4 sm:-right-12 -translate-y-1/2 z-30 flex items-center lettra-pill-group"
            >
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label="Expand Words on a leaf explanation"
                className="lettra-pill w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
              </button>
              <span className="lettra-pill-bridge w-2 h-3 -mx-1 pointer-events-none" aria-hidden />
              <button
                type="button"
                onClick={onOpenDrawer}
                className="lettra-pill h-8 px-4 rounded-full font-serif-lettra font-medium text-xs sm:text-sm flex items-center cursor-pointer whitespace-nowrap"
              >
                Read More
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
