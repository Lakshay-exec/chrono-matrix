import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playTactileClick } from '../../services/audioHaptics';

interface EntryLoaderProps {
  onComplete: (withSound: boolean) => void;
  potatoMode?: boolean;
}

const STATUS_SEQUENCE = [
  '[ INITIALIZING... ]',
  '[ CALIBRATING MATRIX... ]',
  '[ ALMOST THERE... ]',
  '[ READY ]',
];

export const EntryLoader: React.FC<EntryLoaderProps> = ({ onComplete, potatoMode = false }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'counting' | 'gate' | 'exiting'>('counting');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  // Roll odometer 000 -> 100
  useEffect(() => {
    const duration = potatoMode ? 450 : 1250;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic out with brief pause near 69 like real telemetry load
      const eased = 1 - Math.pow(1 - t, 2.4);
      const val = Math.round(eased * 100);
      setProgress(val);

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPhase('gate'), 240);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [potatoMode]);

  // Procedural + Crosshair & Corner Reticle Grid Canvas (matches fabiantjoeaon.com loader)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX * dpr, y: e.clientY * dpr };
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    let raf = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cell = Math.max(44, Math.min(64, Math.floor(window.innerWidth / 20))) * dpr;
      const cols = Math.ceil(w / cell) + 1;
      const rows = Math.ceil(h / cell) + 1;
      const offsetX = (w - (cols - 1) * cell) * 0.5;
      const offsetY = (h - (rows - 1) * cell) * 0.5;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxDist = Math.hypot(cx, cy);

      ctx.lineWidth = 1 * dpr;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = offsetX + c * cell;
          const py = offsetY + r * cell;
          const distCenter = Math.hypot(px - cx, py - cy);
          const vignette = Math.max(0.03, 1 - Math.pow(distCenter / maxDist, 1.35));

          const distMouse = Math.hypot(px - mouseRef.current.x, py - mouseRef.current.y);
          const mouseBoost = Math.max(0, 1 - distMouse / (220 * dpr));

          const alpha = Math.min(0.45, vignette * 0.14 + mouseBoost * 0.35);
          ctx.strokeStyle =
            mouseBoost > 0.1
              ? `rgba(162, 226, 225, ${alpha})`
              : `rgba(243, 243, 239, ${alpha})`;

          // Crosshair '+'
          const arm = 3.2 * dpr;
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();

          // Subtle faint square corner ticks between grid points
          if (c < cols - 1 && r < rows - 1) {
            const bx = px + cell * 0.5;
            const by = py + cell * 0.5;
            const half = cell * 0.28;
            const leg = 3 * dpr;
            ctx.strokeStyle = `rgba(243, 243, 239, ${vignette * 0.05})`;
            ctx.beginPath();
            ctx.moveTo(bx - half, by - half + leg);
            ctx.lineTo(bx - half, by - half);
            ctx.lineTo(bx - half + leg, by - half);
            ctx.moveTo(bx + half - leg, by - half);
            ctx.lineTo(bx + half, by - half);
            ctx.lineTo(bx + half, by - half + leg);
            ctx.stroke();
          }
        }
      }

      if (!potatoMode) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [potatoMode]);

  const statusText =
    progress < 35
      ? STATUS_SEQUENCE[0]
      : progress < 70
      ? STATUS_SEQUENCE[1]
      : progress < 99
      ? STATUS_SEQUENCE[2]
      : STATUS_SEQUENCE[3];

  const handleSelect = (withSound: boolean) => {
    if (phase === 'exiting') return;
    if (!withSound) playTactileClick();
    setPhase('exiting');
    setTimeout(() => {
      onComplete(withSound);
    }, 520);
  };

  const formattedCount = String(progress).padStart(3, '0');

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'exiting' ? 0 : 1 }}
      transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] bg-[#08080a] text-[#f3f3ef] select-none overflow-hidden"
    >
      {/* + Crosshair Grid Background */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Top-Left Brand Identity (Matches .site-home-link) */}
      <div
        className="absolute top-0 left-0 z-20"
        style={{ padding: 'var(--nav-inset) var(--page-gutter)' }}
      >
        <div
          className="font-sans-app font-medium tracking-[-0.035em] text-[#f3f3ef]"
          style={{ fontSize: 'var(--nav-font-size)', lineHeight: 1.2 }}
        >
          Chrono Matrix
        </div>
        <div
          className="site-role-line flex items-center gap-3.5 mt-2.5 font-mono-tech text-[var(--text-muted)] uppercase"
          style={{ fontSize: 'var(--meta-font-size)' }}
        >
          <span>[ DISCIPLINE ARCHITECTURE ]</span>
        </div>
      </div>

      {/* Center Stage: Odometer OR Audio Gate */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {phase === 'counting' ? (
            <motion.div
              key="odometer"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -14, filter: 'blur(8px)' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <div
                className="font-odometer text-[#f3f3ef] leading-none tracking-[-0.04em]"
                style={{ fontSize: 'clamp(90px, 15vw, 230px)' }}
              >
                {formattedCount}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="audiogate"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-xl space-y-8"
            >
              <h1
                className="font-sans-app font-medium tracking-[-0.04em] text-[#f3f3ef]"
                style={{ fontSize: 'clamp(26px, 2.6vw, 44px)', lineHeight: 1.15 }}
              >
                Every day
                <br />
                <span className="font-serif-app italic font-normal text-[#f3f3ef]/90">
                  compounds
                </span>{' '}
                a little differently.
              </h1>

              <div
                className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 font-mono-tech uppercase tracking-[0.12em]"
                style={{ fontSize: 'clamp(11px, 0.8vw, 13px)' }}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(true)}
                  className="nav-line-link text-[#f3f3ef] hover:text-[#a2e2e1] transition-colors cursor-pointer py-1"
                >
                  [ ENTER WITH SOUND ]
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect(false)}
                  className="nav-line-link text-[var(--text-muted)] hover:text-[#f3f3ef] transition-colors cursor-pointer py-1"
                >
                  [ ENTER WITHOUT SOUND ]
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Bar: Scrambling Status + 1px Track & Desktop Audio Note */}
      <div
        className="absolute bottom-0 left-0 right-0 z-20 flex items-end justify-between gap-4 font-mono-tech"
        style={{ padding: 'var(--nav-inset) var(--page-gutter)', fontSize: 'var(--meta-font-size)' }}
      >
        <div className="space-y-2.5 w-36 sm:w-48">
          <div className="text-[var(--text-muted)] tracking-[0.12em] uppercase">
            {statusText}
          </div>
          <div className="w-full h-px bg-white/15 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#f3f3ef] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="text-right text-[var(--text-muted)] hidden sm:block max-w-xs opacity-70 tracking-wider uppercase">
          [ SYNTHESIZED LOCAL AUDIO · 0MS LATENCY ]
        </div>
      </div>
    </motion.div>
  );
};
