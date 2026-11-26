import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, Check } from 'lucide-react';

interface HeroCanopySectionProps {
  onScrollDown: () => void;
}

export const HeroCanopySection: React.FC<HeroCanopySectionProps> = ({ onScrollDown }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const [copiedHeroCmd, setCopiedHeroCmd] = useState(false);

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

    // Precompute stylized painterly foliage canopy clusters on the tree
    const canopyClusters: Array<{
      ox: number;
      oy: number;
      r: number;
      color: string;
      phase: number;
    }> = [];
    const palette = ['#ffb703', '#fb8500', '#f4511e', '#d62828', '#9b1c1c', '#e85d04', '#faa307'];
    for (let i = 0; i < 165; i++) {
      const ang = Math.random() * Math.PI * 1.45 - Math.PI * 1.1;
      const dist = Math.pow(Math.random(), 0.55) * 0.23;
      canopyClusters.push({
        ox: 0.24 + Math.cos(ang) * dist * 1.15,
        oy: 0.5 + Math.sin(ang) * dist * 0.72,
        r: 14 + Math.random() * 28,
        color: palette[Math.floor(Math.random() * palette.length)],
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floating falling maple leaves in 3D wind
    const leaves = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 10 + Math.random() * 18,
      speedY: 0.04 + Math.random() * 0.06,
      speedX: -0.02 - Math.random() * 0.04,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.2,
      tilt: Math.random() * Math.PI,
      color: palette[Math.floor(Math.random() * 4)],
    }));

    // Scattered leaves & stones on the hill slope
    const groundLeaves = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: 0.65 + Math.random() * 0.35,
      w: 8 + Math.random() * 14,
      rot: Math.random() * Math.PI,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const startTime = performance.now();
    let raf = 0;

    const drawMapleShape = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      size: number,
      rot: number,
      tilt: number,
      col: string
    ) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(rot);
      c.scale(1, Math.cos(tilt) * 0.6 + 0.4);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, -size);
      c.lineTo(size * 0.25, -size * 0.45);
      c.lineTo(size * 0.85, -size * 0.55);
      c.lineTo(size * 0.45, -size * 0.05);
      c.lineTo(size * 0.75, size * 0.35);
      c.lineTo(size * 0.2, size * 0.3);
      c.lineTo(0, size * 0.7);
      c.lineTo(-size * 0.2, size * 0.3);
      c.lineTo(-size * 0.75, size * 0.35);
      c.lineTo(-size * 0.45, -size * 0.05);
      c.lineTo(-size * 0.85, -size * 0.55);
      c.lineTo(-size * 0.25, -size * 0.45);
      c.closePath();
      c.fill();
      c.restore();
    };

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const mx = (mouseRef.current.x - 0.5) * 18 * dpr;
      const my = (mouseRef.current.y - 0.5) * 12 * dpr;

      // 1. Vivid Cobalt Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#006ae6');
      sky.addColorStop(0.55, '#0b93f6');
      sky.addColorStop(0.85, '#6ec6ff');
      sky.addColorStop(1, '#d8f0ff');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Diagonal painted cirrus streaks (upper right -> step_8.png)
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.lineWidth = (18 + i * 7) * dpr;
        ctx.beginPath();
        ctx.moveTo(w * (0.48 + i * 0.08) - mx * 0.3, h * 0.65);
        ctx.lineTo(w * (0.98 + i * 0.05) - mx * 0.3, -h * 0.06);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Soft Painted Cumulus Clouds along horizon & behind canopy
      const drawCloud = (cx: number, cy: number, scale: number) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        const puffs = [
          [0, 0, 52],
          [-46, 12, 38],
          [48, 10, 40],
          [-84, 22, 26],
          [86, 22, 26],
        ];
        for (const [px, py, pr] of puffs) {
          ctx.beginPath();
          ctx.arc(cx + px * scale * dpr, cy + py * scale * dpr, pr * scale * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawCloud(w * 0.08 - mx * 0.4, h * 0.55, 1.35);
      drawCloud(w * 0.85 - mx * 0.4, h * 0.8, 1.8);
      drawCloud(w * 0.52 - mx * 0.35, h * 0.72, 1.15);

      // 4. Autumn Hill Slope
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.bezierCurveTo(w * 0.32, h * 0.58, w * 0.56, h * 0.82, w, h * 0.92);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const hillGrad = ctx.createLinearGradient(0, h * 0.6, 0, h);
      hillGrad.addColorStop(0, '#b55622');
      hillGrad.addColorStop(0.45, '#923f16');
      hillGrad.addColorStop(1, '#58210b');
      ctx.fillStyle = hillGrad;
      ctx.fill();

      // Ground scattered autumn leaves
      for (const gl of groundLeaves) {
        if (gl.y < 0.64 + (gl.x * 0.25)) continue;
        drawMapleShape(ctx, gl.x * w - mx * 0.8, gl.y * h - my * 0.5, gl.w * dpr * 0.45, gl.rot, 0.8, gl.color);
      }

      // Sculpted hill rocks
      const drawRock = (rx: number, ry: number, rw: number, rh: number) => {
        ctx.save();
        ctx.translate(rx - mx * 0.9, ry - my * 0.6);
        ctx.fillStyle = '#c4a98f';
        ctx.beginPath();
        ctx.moveTo(-rw, rh * 0.4);
        ctx.lineTo(-rw * 0.6, -rh);
        ctx.lineTo(rw * 0.4, -rh * 0.8);
        ctx.lineTo(rw, rh * 0.3);
        ctx.lineTo(rw * 0.5, rh);
        ctx.lineTo(-rw * 0.5, rh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(65, 42, 24, 0.38)';
        ctx.beginPath();
        ctx.moveTo(0, -rh * 0.9);
        ctx.lineTo(rw, rh * 0.3);
        ctx.lineTo(rw * 0.5, rh);
        ctx.lineTo(0, rh);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawRock(w * 0.26, h * 0.72, 34 * dpr, 16 * dpr);
      drawRock(w * 0.48, h * 0.76, 30 * dpr, 15 * dpr);

      // 5. Gnarled Maple Tree Trunk & Limbs
      ctx.save();
      ctx.translate(-mx * 0.65, -my * 0.45);
      ctx.fillStyle = '#4e3c2f';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.69);
      ctx.quadraticCurveTo(w * 0.2, h * 0.58, w * 0.22, h * 0.46);
      ctx.lineTo(w * 0.26, h * 0.46);
      ctx.quadraticCurveTo(w * 0.24, h * 0.59, w * 0.22, h * 0.7);
      ctx.closePath();
      ctx.fill();

      // Secondary upper branches reaching into autumn foliage
      ctx.strokeStyle = '#5c4637';
      ctx.lineWidth = 7 * dpr;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.23, h * 0.52);
      ctx.lineTo(w * 0.33, h * 0.45);
      ctx.moveTo(w * 0.22, h * 0.5);
      ctx.lineTo(w * 0.14, h * 0.42);
      ctx.stroke();

      // 6. Sunlit Maple Canopy Foliage Clusters (gently billowing in breeze)
      for (const cl of canopyClusters) {
        const swayX = Math.sin(t * 1.3 + cl.phase) * 4 * dpr;
        const swayY = Math.cos(t * 1.1 + cl.phase) * 2.5 * dpr;
        ctx.beginPath();
        ctx.arc(cl.ox * w + swayX, cl.oy * h + swayY, cl.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = cl.color;
        ctx.fill();
      }
      ctx.restore();

      // 7. Drifting Autumn Leaves Passing Through Sky & Text
      for (const lf of leaves) {
        const ly = ((lf.y + t * lf.speedY) % 1.15 - 0.08) * h;
        const lx = ((lf.x + t * lf.speedX + 10) % 1.15 - 0.05) * w;
        const rot = lf.rot + t * lf.rotSpeed;
        const tilt = lf.tilt + t * 1.8;
        drawMapleShape(ctx, lx - mx * 1.1, ly - my * 0.9, lf.size * dpr, rot, tilt, lf.color);
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseRef.current = {
      x: e.clientX / Math.max(1, window.innerWidth),
      y: e.clientY / Math.max(1, window.innerHeight),
    };
    if (textRef.current) {
      const dx = (mouseRef.current.x - 0.5) * -14;
      const dy = (mouseRef.current.y - 0.5) * -10;
      textRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
  };

  return (
    <section
      id="walk-through"
      onMouseMove={handleMove}
      className="relative w-full h-[140vh] select-none overflow-hidden"
    >
      <div className="sticky top-0 w-full h-[100svh] overflow-hidden">
        {/* Painterly 3D Canopy & Sky Canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Right-Center 3D Headline Block ("Typography, unbound.") */}
        <div
          ref={textRef}
          className="relative z-10 h-full max-w-6xl mx-auto px-6 sm:px-12 flex flex-col justify-center items-center md:items-end text-center md:text-left transition-transform duration-150 ease-out"
        >
          <div className="md:w-[54%] space-y-5 mt-8">
            <h1
              className="font-serif-lettra font-medium text-white tracking-[-0.025em] leading-[0.94] drop-shadow-[0_4px_24px_rgba(0,60,140,0.28)]"
              style={{ fontSize: 'clamp(48px, 6.2vw, 94px)' }}
            >
              Typography,
              <br />
              unbound.
            </h1>

            <p className="font-serif-lettra font-medium text-white/95 text-[15px] sm:text-[17px] leading-[1.42] max-w-[330px] mx-auto md:mx-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.22)]">
              Give your agent a font and an idea.
              <br />
              Let it build expressive typography
              <br />
              for your 3D world with Lettra
            </p>

            {/* Inline Hero Install Metaball Pill (Matches step_8.png!) */}
            <div data-pill-theme="dark" className="pt-2 inline-flex items-center lettra-pill-group">
              <div className="lettra-pill h-9 px-4 sm:px-5 rounded-full font-mono-lettra text-[11px] sm:text-[13px] flex items-center whitespace-nowrap">
                npx skills add joyco-studio/lettra
              </div>
              <span className="lettra-pill-bridge w-2 h-3.5 -mx-1 pointer-events-none" aria-hidden />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('npx skills add joyco-studio/lettra').catch(() => {});
                  setCopiedHeroCmd(true);
                  setTimeout(() => setCopiedHeroCmd(false), 1600);
                }}
                aria-label="Copy install command"
                className="lettra-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              >
                {copiedHeroCmd ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Center Scroll Down Crystal Pill */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20" data-pill-theme="light">
          <div className="flex items-center lettra-pill-group">
            <button
              type="button"
              onClick={onScrollDown}
              className="lettra-pill h-9 px-5 rounded-full font-serif-lettra font-medium text-sm flex items-center cursor-pointer"
            >
              Scroll Down
            </button>
            <span className="lettra-pill-bridge w-2 h-3.5 -mx-1 pointer-events-none" aria-hidden />
            <button
              type="button"
              onClick={onScrollDown}
              aria-label="Scroll down to Perspective"
              className="lettra-pill w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
