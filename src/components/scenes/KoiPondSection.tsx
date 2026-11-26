import React, { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { playWaterDrop } from '../../services/lettraAudio';

interface KoiPondSectionProps {
  onOpenDrawer: () => void;
}

interface RippleWave {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  strength: number;
}

export const KoiPondSection: React.FC<KoiPondSectionProps> = ({ onOpenDrawer }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ripplesRef = useRef<RippleWave[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0.5, y: 0.5, active: false });
  const textBufferRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const buildTextStamp = (w: number, h: number) => {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (octx) {
        const fontSize = Math.max(46, Math.min(108, w * 0.088));
        octx.font = `600 ${fontSize}px "Roboto Serif", Georgia, serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillStyle = '#24cca4';
        octx.fillText('Make it', w * 0.42, h * 0.48);
        octx.fillText('respond.', w * 0.44, h * 0.48 + fontSize * 1.02);
      }
      textBufferRef.current = off;
    };

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      buildTextStamp(canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    // Swimming Koi Fish state
    const kois = [
      { x: 0.72, y: 0.34, angle: 2.35, speed: 0.032, scale: 1.0, phase: 0, colors: ['#ff5722', '#fff7ee', '#1d1d1d'] },
      { x: 0.86, y: 0.62, angle: -2.1, speed: 0.026, scale: 0.92, phase: 2.1, colors: ['#ffffff', '#e63946', '#2b2d42'] },
    ];

    // Floating white 5-petal sakura blossoms & red autumn leaves
    const blossoms = [
      { x: 0.28, y: 0.12, r: 18, rot: 0.2 },
      { x: 0.64, y: 0.14, r: 15, rot: 1.1 },
      { x: 0.21, y: 0.39, r: 20, rot: -0.4 },
      { x: 0.83, y: 0.64, r: 17, rot: 0.7 },
      { x: 0.6, y: 0.91, r: 16, rot: 2.2 },
    ];

    const startTime = performance.now();
    let lastTime = startTime;
    let raf = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      // 1. Deep Forest Pond Water Gradient
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      bg.addColorStop(0, '#0c4d3a');
      bg.addColorStop(0.55, '#063327');
      bg.addColorStop(1, '#021a14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft submerged dark lily leaves & stones bokeh
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 0.19 + 0.07) % 0.95) * w;
        const sy = ((i * 0.27 + 0.12) % 0.92) * h;
        ctx.beginPath();
        ctx.arc(sx, sy, (16 + (i % 5) * 9) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(6, 75, 55, 0.35)' : 'rgba(255, 255, 255, 0.03)';
        ctx.fill();
      }

      // 2. Swimming Koi Carp
      for (const k of kois) {
        k.angle += Math.sin(t * 0.4 + k.phase) * 0.3 * dt;
        k.x += Math.cos(k.angle) * k.speed * dt;
        k.y += Math.sin(k.angle) * k.speed * dt;
        if (k.x < -0.1) k.x = 1.1;
        if (k.x > 1.1) k.x = -0.1;
        if (k.y < -0.1) k.y = 1.1;
        if (k.y > 1.1) k.y = -0.1;

        const kx = k.x * w;
        const ky = k.y * h;
        const wag = Math.sin(t * 4.5 + k.phase) * 0.22;

        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(k.angle);
        ctx.globalAlpha = 0.78;
        ctx.scale(k.scale * dpr, k.scale * dpr);

        // Tail fin
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-48, -14 + wag * 26);
        ctx.lineTo(-42, 0);
        ctx.lineTo(-48, 14 + wag * 26);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fill();

        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = k.colors[0];
        ctx.fill();

        // Calico patches
        ctx.beginPath();
        ctx.ellipse(8, -2, 10, 6, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = k.colors[1];
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-10, 2, 7, 4, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = k.colors[2];
        ctx.fill();
        ctx.restore();
      }

      // 3. Draw "Make it respond." Stamp With Real Wave Ripple Ink Advection!
      if (textBufferRef.current) {
        const stripH = 12 * dpr;
        for (let y = 0; y < h; y += stripH) {
          let offsetX = Math.sin(t * 1.4 + y * 0.015) * 3 * dpr;
          let offsetY = Math.cos(t * 1.1 + y * 0.01) * 1.5 * dpr;

          // Apply wave displacement from cursor ripples
          for (const rp of ripplesRef.current) {
            const distY = y - rp.y * h;
            const ringR = (rp.age / rp.maxAge) * 165 * dpr;
            const band = Math.max(0, 1 - Math.abs(Math.abs(distY) - ringR) / (42 * dpr));
            const decay = 1 - rp.age / rp.maxAge;
            offsetX += Math.sin(distY * 0.08 + rp.age * 10) * band * decay * rp.strength * 28 * dpr;
            offsetY += band * decay * 6 * dpr;
          }

          ctx.drawImage(
            textBufferRef.current,
            0,
            y,
            w,
            stripH,
            offsetX,
            y + offsetY,
            w,
            stripH
          );
        }
      }

      // 4. Organic Voronoi Bright Chartreuse-Lime Sun Caustics Web (#70e048)
      ctx.save();
      ctx.strokeStyle = 'rgba(116, 232, 72, 0.34)';
      ctx.lineWidth = 2.2 * dpr;
      const cell = 115 * dpr;
      const cols = Math.ceil(w / cell) + 2;
      const rows = Math.ceil(h / cell) + 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jx = (c + 0.5 + Math.sin(t * 0.7 + r * 1.9 + c) * 0.35) * cell;
          const jy = (r + 0.5 + Math.cos(t * 0.65 + c * 1.7 + r) * 0.35) * cell;
          ctx.beginPath();
          ctx.ellipse(jx, jy, cell * 0.42, cell * 0.36, Math.sin(t * 0.4 + c), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 5. Update & Draw Active Water Wave Ripples
      const nextRipples: RippleWave[] = [];
      for (const rp of ripplesRef.current) {
        rp.age += dt;
        if (rp.age < rp.maxAge) {
          nextRipples.push(rp);
          const prog = rp.age / rp.maxAge;
          const radius = prog * 170 * dpr;
          ctx.beginPath();
          ctx.arc(rp.x * w, rp.y * h, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(170, 255, 220, ${(1 - prog) * 0.38})`;
          ctx.lineWidth = 1.6 * dpr;
          ctx.stroke();
        }
      }
      ripplesRef.current = nextRipples;

      // 6. Floating Red Maple Leaf
      ctx.save();
      ctx.translate(w * (0.71 + Math.sin(t * 0.35) * 0.02), h * (0.76 + Math.cos(t * 0.4) * 0.015));
      ctx.rotate(-0.35 + Math.sin(t * 0.5) * 0.08);
      ctx.fillStyle = '#cc3818';
      const ls = 44 * dpr;
      ctx.beginPath();
      ctx.moveTo(-ls, 0);
      ctx.lineTo(-ls * 0.4, -ls * 0.45);
      ctx.lineTo(0, -ls * 0.85);
      ctx.lineTo(ls * 0.3, -ls * 0.35);
      ctx.lineTo(ls, -ls * 0.1);
      ctx.lineTo(ls * 0.35, ls * 0.3);
      ctx.lineTo(0, ls * 0.78);
      ctx.lineTo(-ls * 0.35, ls * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 7. Floating White 5-Petal Blossoms
      for (const b of blossoms) {
        const bx = b.x * w + Math.sin(t * 0.5 + b.rot) * 6 * dpr;
        const by = b.y * h + Math.cos(t * 0.45 + b.rot) * 5 * dpr;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(b.rot + Math.sin(t * 0.3) * 0.1);
        for (let p = 0; p < 5; p++) {
          ctx.save();
          ctx.rotate((p / 5) * Math.PI * 2);
          ctx.beginPath();
          ctx.ellipse(0, -b.r * 0.55 * dpr, b.r * 0.38 * dpr, b.r * 0.52 * dpr, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#fffcf5';
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.22 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = '#e89c31';
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const addRipple = (e: React.MouseEvent<HTMLElement>, strength = 1.0) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    pointerRef.current = { x: nx, y: ny, active: true };
    if (ripplesRef.current.length < 18) {
      ripplesRef.current.push({ x: nx, y: ny, age: 0, maxAge: 1.6, strength });
    }
    playWaterDrop(nx);
  };

  return (
    <section
      id="interaction"
      onMouseMove={(e) => addRipple(e, 0.55)}
      onClick={(e) => addRipple(e, 1.35)}
      className="relative w-full h-[150vh] overflow-hidden cursor-pointer select-none"
    >
      <div className="sticky top-0 w-full h-[100svh] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* + Read More trigger over pond (dark liquid metaball theme) */}
        <div
          data-pill-theme="dark"
          className="absolute bottom-20 right-6 sm:right-12 z-30 flex items-center lettra-pill-group"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDrawer();
            }}
            aria-label="Open Words in the water explanation"
            className="lettra-pill w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
          </button>
          <span className="lettra-pill-bridge w-2 h-3 -mx-1 pointer-events-none" aria-hidden />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDrawer();
            }}
            className="lettra-pill h-8 px-4 rounded-full font-serif-lettra font-medium text-xs sm:text-sm flex items-center cursor-pointer whitespace-nowrap"
          >
            Read More
          </button>
        </div>
      </div>
    </section>
  );
};
