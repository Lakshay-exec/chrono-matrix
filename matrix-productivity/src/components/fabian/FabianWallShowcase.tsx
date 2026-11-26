import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CHRONO_MODULES, type ChronoModuleCaseStudy } from '../../data/chronoModules';
import { playTactileClick, playTileHoverTone } from '../../services/audioHaptics';

interface FabianWallShowcaseProps {
  onSelectModule: (mod: ChronoModuleCaseStudy) => void;
  onLaunchWorkspace: () => void;
  potatoMode?: boolean;
}

const COLS = 18;
const ROWS = 9;

interface TilePhysics {
  col: number;
  row: number;
  scatterX: number;
  scatterY: number;
  tiltX: number;
  tiltY: number;
  zBoost: number;
  energy: number;
  moduleRef?: ChronoModuleCaseStudy;
}

const SCENE_NAMES = [
  'OBSIDIAN CANOPY // REFLECTION',
  'MONOLITH MATRIX // DATA HORIZON',
  'SPECTRAL AURORA // VORTEX VEIL',
];

export const FabianWallShowcase: React.FC<FabianWallShowcaseProps> = ({
  onSelectModule,
  onLaunchWorkspace,
  potatoMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sceneIdx, setSceneIdx] = useState<number>(0); // 0, 1, 2
  const [hoveredModule, setHoveredModule] = useState<ChronoModuleCaseStudy | null>(null);
  const [nodePositions, setNodePositions] = useState<
    Array<{ mod: ChronoModuleCaseStudy; x: number; y: number; tileSize: number }>
  >([]);

  const sceneRef = useRef(0);
  const mouseRef = useRef({ x: -9999, y: -9999, normX: 0.5, normY: 0.5 });
  const hoveredIdRef = useRef<string | null>(null);
  const tilesRef = useRef<TilePhysics[]>([]);

  useEffect(() => {
    sceneRef.current = sceneIdx;
  }, [sceneIdx]);

  // Build 18x9 tile mesh once
  useEffect(() => {
    const modMap = new Map<string, ChronoModuleCaseStudy>();
    CHRONO_MODULES.forEach((m) => {
      modMap.set(`${m.wallCoord.col},${m.wallCoord.row}`, m);
    });

    const arr: TilePhysics[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        arr.push({
          col: c,
          row: r,
          scatterX: 0,
          scatterY: 0,
          tiltX: 0,
          tiltY: 0,
          zBoost: 0,
          energy: 0,
          moduleRef: modMap.get(`${c},${r}`),
        });
      }
    }
    tilesRef.current = arr;
  }, []);

  // Main 60fps Canvas Engine rendering the 3 Procedural Scenes + 162 Refractive Beveled Glass Tiles + Rippling Reflection
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const computeLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);

      const wallW = Math.min(vw * 0.78, 1080);
      const tilePitch = wallW / COLS;
      const startX = (vw - wallW) / 2;
      const startY = vh * 0.21;

      const updated: Array<{ mod: ChronoModuleCaseStudy; x: number; y: number; tileSize: number }> = [];
      for (const m of CHRONO_MODULES) {
        updated.push({
          mod: m,
          x: startX + (m.wallCoord.col + 0.5) * tilePitch,
          y: startY + (m.wallCoord.row + 0.5) * tilePitch,
          tileSize: tilePitch * 0.86,
        });
      }
      setNodePositions(updated);
    };

    computeLayout();
    window.addEventListener('resize', computeLayout);

    // Pre-generate procedural particles for scenes (raindrops / drifting cyan telemetry digits / foliage silhouettes)
    const rainDrops = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 0.04 + Math.random() * 0.08,
      speed: 0.45 + Math.random() * 0.5,
      alpha: 0.08 + Math.random() * 0.22,
    }));

    const waterRipples = Array.from({ length: 14 }, (_, i) => ({
      x: 0.1 + (i * 0.065) % 0.85,
      y: 0.75 + (i % 5) * 0.045,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 0.6,
    }));

    const foliageClusters = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.55,
      r: 30 + Math.random() * 75,
      shade: 12 + Math.floor(Math.random() * 24),
    }));

    const floatDigits = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 0.087) % 1,
      y: (i * 0.13) % 0.68,
      char: ['0', '1', '3', '7', '8', '9'][i % 6],
      speed: 0.015 + Math.random() * 0.025,
      alpha: 0.15 + Math.random() * 0.45,
    }));

    const monolithBlocks = Array.from({ length: 28 }, (_, i) => ({
      x: ((i % 7) / 7) + (Math.floor(i / 7) % 2) * 0.05,
      y: Math.floor(i / 7) * 0.17,
      w: 0.135,
      h: 0.155,
      pulseOffset: i * 0.45,
    }));

    let lastHoverPlayCol = -1;
    const startTime = performance.now();
    let raf = 0;

    const render = (now: number) => {
      const t = (now - startTime) / 1000;

      const w = canvas.width;
      const h = canvas.height;
      const vw = w / dpr;
      const curScene = sceneRef.current;

      ctx.clearRect(0, 0, w, h);

      // Base Obsidian Backdrop (#08080a)
      ctx.fillStyle = '#08080a';
      ctx.fillRect(0, 0, w, h);

      const mxNorm = mouseRef.current.normX;
      const myNorm = mouseRef.current.normY;

      // ─── SCENE BACKDROP RENDERERS ──────────────────────────────────────
      if (curScene === 0) {
        // Scene 01: Obsidian Canopy + Rain + Rippling Mirror Reflection + Tracking Reticles
        const skyGrad = ctx.createRadialGradient(w * 0.5, h * 0.25, 10, w * 0.5, h * 0.35, w * 0.7);
        skyGrad.addColorStop(0, 'rgba(18, 56, 44, 0.38)');
        skyGrad.addColorStop(0.55, 'rgba(10, 26, 28, 0.25)');
        skyGrad.addColorStop(1, '#08080a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h * 0.72);

        // Foliage silhouette depth
        for (const f of foliageClusters) {
          const fx = (f.x + (mxNorm - 0.5) * 0.025) * w;
          const fy = (f.y + (myNorm - 0.5) * 0.015) * h;
          ctx.beginPath();
          ctx.arc(fx, fy, f.r * dpr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${f.shade}, ${f.shade + 18}, ${f.shade + 8}, 0.22)`;
          ctx.fill();
        }

        // Top-left HUD camera tracking reticles (6751 / 6810 linked by diagonal hairline - step_10_shot_1)
        const rx1 = w * 0.12 + Math.sin(t * 0.6) * 8 * dpr;
        const ry1 = h * 0.16 + Math.cos(t * 0.5) * 5 * dpr;
        const rx2 = w * 0.34 + Math.cos(t * 0.55) * 10 * dpr;
        const ry2 = h * 0.13 + Math.sin(t * 0.45) * 6 * dpr;
        ctx.strokeStyle = 'rgba(243, 243, 239, 0.26)';
        ctx.lineWidth = 1 * dpr;
        ctx.strokeRect(rx1 - 8 * dpr, ry1 - 8 * dpr, 16 * dpr, 16 * dpr);
        ctx.strokeRect(rx2 - 12 * dpr, ry2 - 12 * dpr, 24 * dpr, 24 * dpr);
        ctx.beginPath();
        ctx.moveTo(rx1 + 8 * dpr, ry1);
        ctx.lineTo(rx2 - 12 * dpr, ry2);
        ctx.stroke();

        ctx.font = `${9 * dpr}px "Space Mono", monospace`;
        ctx.fillStyle = 'rgba(243, 243, 239, 0.42)';
        ctx.fillText('1.01', rx1 + 12 * dpr, ry1 + 3 * dpr);
        ctx.fillText('37.78', rx2 + 16 * dpr, ry2 - 4 * dpr);

        // Lower reflective dark mirror water plane
        const waterTop = h * 0.7;
        const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
        waterGrad.addColorStop(0, '#040506');
        waterGrad.addColorStop(0.3, '#0b1416');
        waterGrad.addColorStop(1, '#08080a');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, waterTop, w, h - waterTop);

        // Water ripples & shimmering reflections
        for (const rp of waterRipples) {
          const prog = ((t * rp.speed + rp.phase) % 1);
          const rx = rp.x * w;
          const ry = rp.y * h;
          ctx.beginPath();
          ctx.ellipse(rx, ry, (12 + prog * 38) * dpr, (3 + prog * 9) * dpr, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(162, 226, 225, ${(1 - prog) * 0.18})`;
          ctx.lineWidth = 1 * dpr;
          ctx.stroke();
        }

        // Diagonal rain streaks
        ctx.strokeStyle = 'rgba(220, 237, 239, 0.16)';
        ctx.lineWidth = 1 * dpr;
        for (const d of rainDrops) {
          const yProg = (d.y + t * d.speed) % 1;
          const xProg = (d.x - t * d.speed * 0.14 + 10) % 1;
          ctx.beginPath();
          ctx.moveTo(xProg * w, yProg * h);
          ctx.lineTo((xProg - 0.009) * w, (yProg + d.len) * h);
          ctx.globalAlpha = d.alpha;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (curScene === 1) {
        // Scene 02: Sculpted Dark Monolith Blocks + Floating Cyan Digits + Reflective Wireframe Terrain Floor (step_13)
        for (const mb of monolithBlocks) {
          const bx = mb.x * w + (mxNorm - 0.5) * -18 * dpr;
          const by = mb.y * h + (myNorm - 0.5) * -12 * dpr;
          const bw = mb.w * w;
          const bh = mb.h * h;
          const glow = 0.25 + 0.25 * Math.sin(t * 1.4 + mb.pulseOffset);

          ctx.fillStyle = 'rgba(10, 12, 18, 0.9)';
          ctx.strokeStyle = `rgba(34, 211, 238, ${glow * 0.45})`;
          ctx.lineWidth = 1.4 * dpr;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 18 * dpr);
          ctx.fill();
          ctx.stroke();
        }

        // Floating cyan telemetry digits
        ctx.font = `bold ${14 * dpr}px "Space Mono", monospace`;
        for (const fd of floatDigits) {
          const dy = ((fd.y - t * fd.speed + 10) % 0.68) * h;
          const dx = fd.x * w + (mxNorm - 0.5) * 24 * dpr;
          ctx.fillStyle = `rgba(34, 211, 238, ${fd.alpha})`;
          ctx.fillText(fd.char, dx, dy);
        }

        // Reflective wireframe circuit perspective horizon floor
        const floorTop = h * 0.68;
        const fGrad = ctx.createLinearGradient(0, floorTop, 0, h);
        fGrad.addColorStop(0, 'rgba(6, 18, 28, 0.95)');
        fGrad.addColorStop(0.5, 'rgba(22, 88, 128, 0.38)');
        fGrad.addColorStop(1, '#08080a');
        ctx.fillStyle = fGrad;
        ctx.fillRect(0, floorTop, w, h - floorTop);

        ctx.strokeStyle = 'rgba(162, 226, 225, 0.18)';
        ctx.lineWidth = 1 * dpr;
        for (let i = -10; i <= 10; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * 24 * dpr, floorTop);
          ctx.lineTo(w * 0.5 + i * 165 * dpr, h);
          ctx.stroke();
        }
        for (let r = 0; r < 6; r++) {
          const yPos = floorTop + Math.pow(r / 5, 1.8) * (h - floorTop);
          ctx.beginPath();
          ctx.moveTo(0, yPos);
          ctx.lineTo(w, yPos);
          ctx.stroke();
        }
      } else {
        // Scene 03: Volumetric Spectral Horizon Veil (Emerald + Cyan + Crimson Aura behind Glass Wall)
        const aura1 = ctx.createRadialGradient(
          w * (0.35 + Math.sin(t * 0.35) * 0.12),
          h * 0.42,
          20,
          w * 0.45,
          h * 0.45,
          w * 0.55
        );
        aura1.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
        aura1.addColorStop(0.45, 'rgba(16, 185, 129, 0.16)');
        aura1.addColorStop(1, 'transparent');
        ctx.fillStyle = aura1;
        ctx.fillRect(0, 0, w, h);

        const aura2 = ctx.createRadialGradient(
          w * (0.68 + Math.cos(t * 0.28) * 0.1),
          h * 0.48,
          20,
          w * 0.65,
          h * 0.48,
          w * 0.45
        );
        aura2.addColorStop(0, 'rgba(244, 63, 94, 0.22)');
        aura2.addColorStop(0.6, 'rgba(129, 140, 248, 0.12)');
        aura2.addColorStop(1, 'transparent');
        ctx.fillStyle = aura2;
        ctx.fillRect(0, 0, w, h);
      }

      // ─── COMPUTE INTERACTIVE 18x9 GLASS TILE WALL GEOMETRY ─────────────────
      const wallW = Math.min(vw * 0.78, 1080) * dpr;
      const pitch = wallW / COLS;
      const baseTile = pitch * 0.86;
      const startX = (w - wallW) / 2;
      const startY = h * 0.21;

      const mouseX = mouseRef.current.x * dpr;
      const mouseY = mouseRef.current.y * dpr;
      const hoverRadius = pitch * 3.1;

      // Update physics & find active hovered column for pentatonic tone trigger
      let bestHoverCol = -1;
      let minTileDist = 999999;

      for (const tile of tilesRef.current) {
        const cx = startX + (tile.col + 0.5) * pitch;
        const cy = startY + (tile.row + 0.5) * pitch;
        const dx = cx - mouseX;
        const dy = cy - mouseY;
        const dist = Math.hypot(dx, dy);

        if (dist < minTileDist && dist < pitch * 0.65) {
          minTileDist = dist;
          bestHoverCol = tile.col;
        }

        let targetSX = 0;
        let targetSY = 0;
        let targetZ = 0;
        let targetEnergy = 0;

        if (dist < hoverRadius && mouseRef.current.x > 0) {
          const force = Math.pow(1 - dist / hoverRadius, 1.7);
          const angle = Math.atan2(dy, dx);
          // Tiles scatter radially around hovered point just like step_13_shot_1.png
          targetSX = Math.cos(angle) * force * pitch * 0.42;
          targetSY = Math.sin(angle) * force * pitch * 0.42;
          targetZ = force * 0.22;
          targetEnergy = force;
        }

        // Gentle spring easing
        const spring = potatoMode ? 0.4 : 0.14;
        tile.scatterX += (targetSX - tile.scatterX) * spring;
        tile.scatterY += (targetSY - tile.scatterY) * spring;
        tile.zBoost += (targetZ - tile.zBoost) * spring;
        tile.energy += (targetEnergy - tile.energy) * spring;
      }

      if (bestHoverCol !== -1 && bestHoverCol !== lastHoverPlayCol) {
        lastHoverPlayCol = bestHoverCol;
        playTileHoverTone(bestHoverCol / COLS);
      }

      // Draw Water Reflection of Wall (Scene 01 subtle vertical mirror under wall)
      if (curScene === 0) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        for (let r = ROWS - 1; r >= ROWS - 4; r--) {
          for (let c = 0; c < COLS; c++) {
            const tile = tilesRef.current[r * COLS + c];
            if (!tile) continue;
            const cx = startX + (tile.col + 0.5) * pitch + Math.sin(t * 2 + c) * 2 * dpr;
            const reflY = h * 0.72 + (ROWS - 1 - r) * pitch * 0.55;
            ctx.strokeStyle = tile.moduleRef ? tile.moduleRef.accentHex : 'rgba(162, 226, 225, 0.35)';
            ctx.lineWidth = 1 * dpr;
            ctx.strokeRect(cx - baseTile * 0.4, reflY, baseTile * 0.8, baseTile * 0.45);
          }
        }
        ctx.restore();
      }

      // Draw regular non-hovered tiles first, hovered highlighted tiles on top
      const sortedTiles = [...tilesRef.current].sort((a, b) => a.zBoost - b.zBoost);

      for (const tile of sortedTiles) {
        const isModHovered = tile.moduleRef && hoveredIdRef.current === tile.moduleRef.id;
        const scale = 1 + tile.zBoost + (isModHovered ? 0.42 : 0);
        const s = baseTile * scale;
        const cx = startX + (tile.col + 0.5) * pitch + tile.scatterX;
        const cy = startY + (tile.row + 0.5) * pitch + tile.scatterY;
        const rx = cx - s * 0.5;
        const ry = cy - s * 0.5;

        // Chromatic specular glass fill
        const e = tile.energy;
        const accent = tile.moduleRef ? tile.moduleRef.accentHex : '#a2e2e1';

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(rx, ry, s, s, 4 * dpr);

        if (isModHovered && tile.moduleRef) {
          ctx.fillStyle = 'rgba(243, 243, 239, 0.92)';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5 * dpr;
          ctx.stroke();

          // Chromatic diffraction glow around popped tile
          ctx.shadowColor = accent;
          ctx.shadowBlur = 24 * dpr;
          ctx.strokeRect(rx, ry, s, s);
        } else {
          const fillAlpha = tile.moduleRef ? 0.32 + e * 0.25 : 0.14 + e * 0.22;
          ctx.fillStyle = `rgba(14, 16, 22, ${Math.min(0.88, fillAlpha + 0.35)})`;
          ctx.fill();

          // Refractive light sheen
          if (e > 0.08 || tile.moduleRef) {
            const g = ctx.createLinearGradient(rx, ry, rx + s, ry + s);
            g.addColorStop(0, tile.moduleRef ? 'rgba(243, 243, 239, 0.8)' : `rgba(162, 226, 225, ${0.18 + e * 0.5})`);
            g.addColorStop(0.5, `rgba(129, 140, 248, ${e * 0.35})`);
            g.addColorStop(1, 'rgba(255, 255, 255, 0.15)');
            ctx.strokeStyle = g;
            ctx.lineWidth = (tile.moduleRef ? 1.8 : 1 + e * 0.9) * dpr;
          } else {
            ctx.strokeStyle = 'rgba(220, 237, 239, 0.16)';
            ctx.lineWidth = 1 * dpr;
          }
          ctx.stroke();

          // Luminous inner frosted glyph '+' for Project Nodes
          if (tile.moduleRef) {
            ctx.fillStyle = 'rgba(243, 243, 239, 0.88)';
            ctx.fillRect(rx + 2 * dpr, ry + 2 * dpr, s - 4 * dpr, s - 4 * dpr);
            ctx.fillStyle = '#08080a';
            ctx.font = `bold ${Math.max(10, Math.round(s * 0.36))}px "Space Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('+', cx, cy + 1 * dpr);
          }
        }
        ctx.restore();
      }

      if (!potatoMode) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', computeLayout);
    };
  }, [potatoMode]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseRef.current = {
      x: e.clientX,
      y: e.clientY,
      normX: e.clientX / Math.max(1, window.innerWidth),
      normY: e.clientY / Math.max(1, window.innerHeight),
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current = { x: -9999, y: -9999, normX: 0.5, normY: 0.5 };
  };

  const cycleScene = useCallback((dir: -1 | 1) => {
    playTactileClick();
    setSceneIdx((prev) => (prev + dir + 3) % 3);
  }, []);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[100svh] overflow-hidden select-none bg-[#08080a]"
    >
      {/* Full-Viewport Procedural Scene + 3D Refractive Glass Tile Wall Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block pointer-events-none" />

      {/* ─── TOP-RIGHT CALLOUT PROMPT (Exact match to fabiantjoeaon.com) ─── */}
      <div
        className="hidden sm:block absolute z-20 font-mono-tech uppercase tracking-[0.1em] text-right pointer-events-none"
        style={{
          top: '15.5%',
          right: '11%',
          fontSize: 'var(--meta-font-size)',
        }}
      >
        {hoveredModule ? (
          <motion.span
            key={hoveredModule.id}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="text-[#f3f3ef]"
          >
            CLICK TO OPEN{' '}
            <span style={{ color: hoveredModule.accentHex }}>
              [ {hoveredModule.shortLabel} ]
            </span>
          </motion.span>
        ) : (
          <span className="text-[var(--text-muted)]">
            [ SELECT A SYSTEM TILE TO VISIT ]
          </span>
        )}
      </div>

      {/* ─── INTERACTIVE PROJECT NODE HITBOXES & LEADER LINES OVER WALL ─── */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {nodePositions.map(({ mod, x, y, tileSize }) => {
          const isHov = hoveredModule?.id === mod.id;
          const alignLeft = mod.wallCoord.labelAlign === 'left';
          return (
            <div
              key={mod.id}
              className="absolute pointer-events-auto"
              style={{
                left: `${x - tileSize * 0.7}px`,
                top: `${y - tileSize * 0.7}px`,
              }}
            >
              <button
                type="button"
                onMouseEnter={() => {
                  hoveredIdRef.current = mod.id;
                  setHoveredModule(mod);
                  playTactileClick();
                }}
                onMouseLeave={() => {
                  hoveredIdRef.current = null;
                  setHoveredModule(null);
                }}
                onClick={() => {
                  playTactileClick();
                  onSelectModule(mod);
                }}
                aria-label={`Open ${mod.title}`}
                className="relative group cursor-pointer focus:outline-none"
                style={{
                  width: `${tileSize * 1.4}px`,
                  height: `${tileSize * 1.4}px`,
                }}
              >
                {/* Angled Leader Line + Sharp Uppercase Label (Matches step_10_shot_1.png) */}
                <div
                  className={`hidden md:flex items-center absolute pointer-events-none transition-all duration-300 ${
                    alignLeft ? 'right-[72%] flex-row-reverse' : 'left-[72%]'
                  }`}
                  style={{
                    bottom: '84%',
                  }}
                >
                  {/* Diagonal stem */}
                  <div
                    className={`w-4 h-px transition-colors ${
                      alignLeft ? 'rotate-[32deg] origin-right' : '-rotate-[32deg] origin-left'
                    }`}
                    style={{
                      backgroundColor: isHov ? mod.accentHex : 'rgba(243, 243, 239, 0.55)',
                    }}
                  />
                  {/* Horizontal underline under label */}
                  <div
                    className={`flex flex-col ${alignLeft ? 'items-end pr-1' : 'items-start pl-1'}`}
                  >
                    <span
                      className="font-mono-tech uppercase whitespace-nowrap tracking-[0.08em] pb-0.5 transition-colors"
                      style={{
                        fontSize: 'clamp(9.5px, 0.72vw, 11.5px)',
                        color: isHov ? '#ffffff' : 'rgba(243, 243, 239, 0.88)',
                        textShadow: isHov ? `0 0 12px ${mod.accentHex}` : '0 2px 6px rgba(0,0,0,0.9)',
                      }}
                    >
                      {mod.shortLabel}
                    </span>
                    <div
                      className="w-full h-px transition-colors"
                      style={{
                        backgroundColor: isHov ? mod.accentHex : 'rgba(243, 243, 239, 0.45)',
                      }}
                    />
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* ─── MOBILE COMPACT NODE CHIPS (So mobile users can tap any module cleanly too) ─── */}
      <div className="md:hidden absolute inset-x-4 bottom-24 z-30 flex flex-wrap justify-center gap-1.5 pointer-events-auto">
        {CHRONO_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectModule(m)}
            className="px-2.5 py-1 bg-[#08080a]/85 border border-white/20 text-[9px] font-mono-tech uppercase text-[#f3f3ef] tracking-wider"
          >
            [{m.index} {m.shortLabel}]
          </button>
        ))}
      </div>

      {/* ─── BOTTOM-LEFT SCENE SWITCHER (Exact match to fabiantjoeaon.com) ─── */}
      <nav
        aria-label="Scenes"
        className="absolute bottom-0 left-0 z-30 font-mono-tech uppercase tracking-[0.08em]"
        style={{ padding: 'var(--nav-inset) var(--page-gutter)', fontSize: 'var(--meta-font-size)' }}
      >
        <div className="text-[var(--text-muted)] mb-2.5 hidden sm:block">
          [ HOVER TO GENERATE SOUNDS ]
        </div>
        <div className="flex items-center gap-3 text-[#f3f3ef]">
          <button
            type="button"
            onClick={() => cycleScene(-1)}
            aria-label="Previous Scene"
            className="hover:text-[#a2e2e1] transition-colors cursor-pointer px-0.5"
          >
            [ ← ]
          </button>

          <span className="tabular-nums font-bold">0{sceneIdx + 1}</span>

          {/* 1px Scene Track */}
          <div className="w-16 sm:w-28 h-px bg-white/20 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#f3f3ef] transition-all duration-300"
              style={{ width: `${((sceneIdx + 1) / 3) * 100}%` }}
            />
          </div>

          <span className="text-[var(--text-muted)] tabular-nums">03</span>

          <button
            type="button"
            onClick={() => cycleScene(1)}
            aria-label="Next Scene"
            className="hover:text-[#a2e2e1] transition-colors cursor-pointer px-0.5"
          >
            [ → ]
          </button>

          <span className="hidden lg:inline text-[var(--text-muted)] ml-3 opacity-60">
            // {SCENE_NAMES[sceneIdx]}
          </span>
        </div>
      </nav>

      {/* ─── BOTTOM-RIGHT AVAILABILITY & LAUNCH HUD (Exact match to .availability) ─── */}
      <aside
        className="absolute bottom-0 right-0 z-30 text-right font-mono-tech"
        style={{ padding: 'var(--nav-inset) var(--page-gutter)', fontSize: 'var(--meta-font-size)' }}
      >
        <div className="flex items-center justify-end gap-2.5 text-[#f3f3ef]">
          <span className="relative flex items-center justify-center w-2 h-2">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'rgb(0, 255, 82)', boxShadow: '0 0 8px rgb(0, 255, 82)' }}
            />
            <span
              className="availability-halo absolute inset-0 rounded-full"
              style={{ backgroundColor: 'rgb(0, 255, 82)' }}
            />
          </span>
          <span className="w-6 h-px bg-[var(--rule)]" />
          <span className="font-sans-app text-xs tracking-normal text-[#f3f3ef]/90">
            0ms Local Engine Ready
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playTactileClick();
            onLaunchWorkspace();
          }}
          className="mt-2 inline-block text-[var(--text-muted)] hover:text-[#a2e2e1] transition-colors uppercase tracking-[0.1em] cursor-pointer"
        >
          [ ENTER WORKSPACE → ]
        </button>
      </aside>
    </div>
  );
};
