import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PillarId } from '../types';

const SPOTLIGHT_R = 260;

// Monochrome architectural obsidian grid (Base Layer)
const BASE_LAYER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="voidGrad" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#141419"/>
      <stop offset="55%" stop-color="#0a0a0d"/>
      <stop offset="100%" stop-color="#040406"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#voidGrad)"/>
  <rect width="1600" height="900" fill="url(#grid)"/>
  <circle cx="800" cy="450" r="340" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <circle cx="800" cy="450" r="520" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1" stroke-dasharray="6 10"/>
</svg>
`)}`;

// Luminous compounding trajectory & celestial matrix (Reveal Layer)
const REVEAL_LAYER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="cyanGlow" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#0f2933"/>
      <stop offset="50%" stop-color="#0a161c"/>
      <stop offset="100%" stop-color="#05070a"/>
    </radialGradient>
    <linearGradient id="curveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.25"/>
      <stop offset="60%" stop-color="#22d3ee" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.95"/>
    </linearGradient>
    <pattern id="activeGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(34,211,238,0.16)" stroke-width="1"/>
      <circle cx="24" cy="24" r="1.5" fill="rgba(34,211,238,0.35)"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#cyanGlow)"/>
  <rect width="1600" height="900" fill="url(#activeGrid)"/>
  <path d="M 80 780 Q 620 740 1040 480 T 1520 110" fill="none" stroke="url(#curveGrad)" stroke-width="3"/>
  <path d="M 80 800 Q 700 790 1180 620 T 1520 280" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="6 8"/>
  <circle cx="800" cy="450" r="240" fill="none" stroke="rgba(34,211,238,0.28)" stroke-width="1.5"/>
  <circle cx="800" cy="450" r="340" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
  <circle cx="1040" cy="480" r="6" fill="#22d3ee"/>
  <circle cx="1310" cy="260" r="5" fill="#ffffff"/>
</svg>
`)}`;

interface RevealLayerProps {
  image: string;
  cursorX: number;
  cursorY: number;
}

function RevealLayer({ image, cursorX, cursorY }: RevealLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [maskUrl, setMaskUrl] = useState<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (cursorX > -500 && cursorY > -500) {
      const grad = ctx.createRadialGradient(
        cursorX,
        cursorY,
        0,
        cursorX,
        cursorY,
        SPOTLIGHT_R
      );
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.4, 'rgba(255,255,255,1)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.75)');
      grad.addColorStop(0.75, 'rgba(255,255,255,0.4)');
      grad.addColorStop(0.88, 'rgba(255,255,255,0.12)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cursorX, cursorY, SPOTLIGHT_R, 0, Math.PI * 2);
      ctx.fill();
    }

    setMaskUrl(canvas.toDataURL());
  }, [cursorX, cursorY]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0"
        style={{ display: 'none' }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-30 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url("${image}")`,
          maskImage: maskUrl ? `url(${maskUrl})` : 'none',
          WebkitMaskImage: maskUrl ? `url(${maskUrl})` : 'none',
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      />
    </>
  );
}

interface HeroSpotlightProps {
  onSelectPillar: (pillar: PillarId) => void;
  onEnterWorkspace: () => void;
}

const NAV_ITEMS: { label: string; pillar?: PillarId }[] = [
  { label: 'Overview' },
  { label: 'Ritual Matrix', pillar: 'matrix' },
  { label: '1% Trajectory', pillar: 'curve' },
  { label: 'Circadian Sleep', pillar: 'sleep' },
  { label: 'Tribunal', pillar: 'tribunal' },
];

export function HeroSpotlight({ onSelectPillar, onEnterWorkspace }: HeroSpotlightProps) {
  const mouse = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number>(0);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  const [activeNav, setActiveNav] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };
    window.addEventListener('mousemove', onMove);

    const tick = () => {
      smooth.current.x += (mouse.current.x - smooth.current.x) * 0.1;
      smooth.current.y += (mouse.current.y - smooth.current.y) * 0.1;
      setCursorPos({ x: smooth.current.x, y: smooth.current.y });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleNavClick = (item: { label: string; pillar?: PillarId }) => {
    setActiveNav(item.label);
    setMobileOpen(false);
    if (item.pillar) {
      onSelectPillar(item.pillar);
      onEnterWorkspace();
    }
  };

  return (
    <div className="tracking-[-0.02em]">
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between p-4 sm:p-5">
        <a
          href="#top"
          className="flex items-center gap-2.5"
          onClick={() => setActiveNav('Overview')}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 256 256"
            fill="#ffffff"
            aria-hidden="true"
          >
            <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
          </svg>
          <span className="font-playfair text-2xl italic text-white">Chrono Matrix</span>
        </a>

        {/* Center Glassmorphic Pill */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/30 bg-white/20 px-2 py-2 backdrop-blur-md md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-white/80 hover:bg-white/20 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Desktop CTA */}
        <button
          type="button"
          onClick={onEnterWorkspace}
          className="hidden rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-100 md:block"
        >
          Open Matrix
        </button>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="rounded-full border border-white/25 bg-white/15 p-2 text-white backdrop-blur-md md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-4 top-20 z-[95] rounded-2xl border border-white/20 bg-zinc-950/90 p-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-white/90 hover:bg-white/10"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnterWorkspace();
              }}
              className="mt-2 rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-zinc-950"
            >
              Open Matrix
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Hero Section */}
      <section
        id="top"
        className="relative h-screen w-full overflow-hidden bg-black"
        style={{ height: '100dvh' }}
      >
        {/* 1. Base Image (z-10) */}
        <div
          className="hero-zoom absolute inset-0 z-10 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url("${BASE_LAYER_SVG}")` }}
        />

        {/* 2. Cursor Spotlight Reveal Layer (z-30) */}
        <RevealLayer
          image={REVEAL_LAYER_SVG}
          cursorX={cursorPos.x}
          cursorY={cursorPos.y}
        />

        {/* 3. Heading (z-50) */}
        <div className="pointer-events-none absolute top-[14%] left-0 right-0 z-50 flex flex-col items-center px-5 text-center">
          <h1 className="leading-[0.95] text-white">
            <span
              className="hero-anim hero-reveal font-playfair block text-5xl font-normal italic sm:text-7xl md:text-8xl"
              style={{ letterSpacing: '-0.05em', animationDelay: '0.25s' }}
            >
              Days compound
            </span>
            <span
              className="hero-anim hero-reveal -mt-1 block text-5xl font-normal sm:text-7xl md:text-8xl"
              style={{ letterSpacing: '-0.08em', animationDelay: '0.42s' }}
            >
              into destiny
            </span>
          </h1>
        </div>

        {/* 4. Bottom-left Paragraph (z-50) */}
        <div
          className="hero-anim hero-fade absolute bottom-14 left-10 z-50 hidden max-w-[260px] sm:block md:left-14"
          style={{ animationDelay: '0.7s' }}
        >
          <p className="text-sm leading-relaxed text-white/80">
            Every daily ritual writes a line in your trajectory—from 1% compounding growth at
            37.78× to the quiet discipline of showing up.
          </p>
        </div>

        {/* 5. Bottom-right Block (z-50) */}
        <div
          className="hero-anim hero-fade absolute bottom-10 left-5 right-5 z-50 flex max-w-full flex-col items-start gap-4 sm:bottom-24 sm:left-auto sm:right-10 sm:max-w-[260px] sm:gap-5 md:right-14"
          style={{ animationDelay: '0.85s' }}
        >
          <p className="text-xs leading-relaxed text-white/80 sm:text-sm">
            Peel back the noise to track 30-day rituals, circadian recovery, and stoic
            accountability—built for zero-distraction execution.
          </p>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="rounded-full bg-[#22d3ee] px-7 py-3 text-sm font-medium text-zinc-950 transition-all hover:scale-[1.03] hover:bg-[#06b6d4] hover:shadow-lg hover:shadow-[#22d3ee]/30 active:scale-95"
          >
            Enter Matrix
          </button>
        </div>
      </section>
    </div>
  );
}
