import React, { useState, useRef } from 'react';
import { Sun, Moon, Copy, Check } from 'lucide-react';
import { FlowerStampIcon, LettraCodeBlock } from './LettraMarks';

interface LettraDocsPageProps {
  onBackHome: () => void;
}

export const LettraDocsPage: React.FC<LettraDocsPageProps> = ({ onBackHome }) => {
  const [scheme, setScheme] = useState<'light' | 'dark'>('dark');

  // fig. 01 Pond experiment controls
  const [pondFont, setPondFont] = useState<'Respira' | 'Roboto Serif'>('Respira');
  const [pondAlign, setPondAlign] = useState<'left' | 'center' | 'right'>('center');
  const [tracking, setTracking] = useState(0);
  const [pondText, setPondText] = useState('Make it\nrespond.');
  const [copiedPkg, setCopiedPkg] = useState(false);

  // fig. 02 Families & italics controls
  const [italicStyle, setItalicStyle] = useState<'roman' | 'italic'>('italic');
  const [weight, setWeight] = useState(400);

  // fig. 04 Erosion wipes
  const [wipeVisible, setWipeVisible] = useState(true);

  // fig. 05 Glyph scramble
  const [scrambleText, setScrambleText] = useState('YETTDA TE4DINAL SI.0');
  const scrambleTimerRef = useRef<number | null>(null);

  // fig. 06 Break the wall
  const [tearMarks, setTearMarks] = useState<Array<{ x: number; y: number }>>([]);

  // Expandables
  const [showPipeline, setShowPipeline] = useState(false);
  const [showStageCode, setShowStageCode] = useState(false);

  const runScrambleDecode = () => {
    const target = 'LETDRA TERMINAL v1.0';
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.$#@';
    if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);

    let step = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      step += 1;
      const out = target
        .split('')
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (i < step) return ch;
          return glyphs[Math.floor(Math.random() * glyphs.length)];
        })
        .join('');
      setScrambleText(out);
      if (step >= target.length && scrambleTimerRef.current) {
        clearInterval(scrambleTimerRef.current);
      }
    }, 55);
  };

  const handleWallPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setTearMarks((prev) => [...prev.slice(-36), { x, y }]);
  };

  return (
    <div
      data-docs-scheme={scheme}
      className="min-h-screen w-full transition-colors duration-300 font-serif-lettra py-10 px-5 sm:px-8"
      style={{
        backgroundColor: 'var(--paper-page)',
        color: 'var(--paper-black)',
      }}
    >
      <div className="max-w-[740px] mx-auto space-y-12">
        {/* Top Bar: [Flower] Lettra | Sun / Moon switcher */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2.5 cursor-pointer group"
          >
            <FlowerStampIcon
              inverted={scheme === 'dark'}
              className="w-8 h-8 transition-transform group-hover:scale-105"
            />
            <span className="italic font-semibold text-3xl tracking-tight">Lettra</span>
          </button>

          <div
            className="flex items-center p-1 rounded-full border"
            style={{
              backgroundColor: 'var(--paper-track)',
              borderColor: 'var(--paper-code-border)',
            }}
          >
            <button
              type="button"
              onClick={() => setScheme('light')}
              aria-label="Light paper mode"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                scheme === 'light' ? 'bg-white text-black shadow-xs' : 'opacity-50 hover:opacity-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScheme('dark')}
              aria-label="Night paper mode"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                scheme === 'dark' ? 'bg-[#2d2823] text-white shadow-xs' : 'opacity-50 hover:opacity-100'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Intro Hero */}
        <section className="space-y-5">
          <div className="flex items-baseline gap-3">
            <h1 className="font-medium tracking-tight" style={{ fontSize: 'clamp(28px, 3vw, 34px)', lineHeight: 1.15 }}>
              Sharp text, baked flat
            </h1>
            <span className="font-mono-lettra text-[11px] uppercase tracking-wider" style={{ color: 'var(--paper-ink)' }}>
              [WEBGPU]
            </span>
          </div>

          <p className="text-[16px] leading-[1.5]" style={{ color: 'var(--paper-black)' }}>
            Lettra renders kerned text on the GPU from a font baked once into a multi-channel signed
            distance field (MSDF). No runtime shaper, no wasm: a few kilobytes of layout and a
            Three.js node material, sharp at any scale and angle.
          </p>

          <p className="text-[15px] leading-[1.45]" style={{ color: 'var(--paper-ink)' }}>
            Every figure below is a live view, kept in sync with the page controls.
          </p>

          <div className="pt-2 space-y-3">
            <h2 className="text-[20px] font-medium">Getting started</h2>
            <div className="flex items-center gap-2 max-w-md">
              <div
                className="flex-1 px-4 py-2.5 rounded-full font-mono-lettra text-xs border"
                style={{
                  backgroundColor: 'var(--paper-track)',
                  borderColor: 'var(--paper-code-border)',
                }}
              >
                pnpm add lettra three
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('pnpm add lettra three').catch(() => {});
                  setCopiedPkg(true);
                  setTimeout(() => setCopiedPkg(false), 1500);
                }}
                aria-label="Copy install command"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[#191919] text-white cursor-pointer"
              >
                {copiedPkg ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </section>

        {/* Flower Divider */}
        <div className="flex items-center justify-center gap-2 opacity-30">
          <FlowerStampIcon inverted={scheme === 'dark'} className="w-5 h-5" />
          <FlowerStampIcon inverted={scheme === 'dark'} className="w-5 h-5" />
          <FlowerStampIcon inverted={scheme === 'dark'} className="w-5 h-5" />
        </div>

        {/* ─── fig. 01: TRY THE POND EXPERIMENT ─── */}
        <section className="space-y-4">
          <h2 className="text-[24px] font-medium">Try the Pond experiment</h2>

          {/* Controls row */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-lettra">
            <div className="flex items-center gap-1 p-1 rounded-full border" style={{ borderColor: 'var(--paper-code-border)', backgroundColor: 'var(--paper-track)' }}>
              {(['Respira', 'Roboto Serif'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setPondFont(f)}
                  className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                    pondFont === f ? 'bg-[#d7d2cd] text-[#191919] font-bold' : ''
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-full border" style={{ borderColor: 'var(--paper-code-border)', backgroundColor: 'var(--paper-track)' }}>
              {(['left', 'center', 'right'] as const).map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => setPondAlign(al)}
                  className={`px-2.5 py-1 rounded-full capitalize cursor-pointer ${
                    pondAlign === al ? 'bg-[#d7d2cd] text-[#191919] font-bold' : ''
                  }`}
                >
                  {al}
                </button>
              ))}
            </div>
          </div>

          <div
            className="p-3 rounded-full border flex items-center gap-4 text-xs font-mono-lettra"
            style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}
          >
            <span>Tracking</span>
            <input
              type="range"
              min={-4}
              max={16}
              value={tracking}
              onChange={(e) => setTracking(Number(e.target.value))}
              className="flex-1 accent-current h-1 cursor-pointer"
            />
            <span>{tracking}px</span>
          </div>

          {/* Interactive Live Pond Specimen Figure */}
          <div className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--paper-code-border)' }}>
            <div
              className="h-56 sm:h-64 w-full relative flex items-center justify-center px-6 overflow-hidden"
              style={{
                background: 'radial-gradient(circle at 50% 50%, #0d4b39 0%, #04241b 100%)',
              }}
            >
              {/* Chartreuse caustics overlay */}
              <div
                className="absolute inset-0 pointer-events-none opacity-35"
                style={{
                  backgroundImage:
                    'radial-gradient(ellipse 65px 42px at 30% 40%, rgba(120,235,75,0.45) 0 4%, transparent 6%), radial-gradient(ellipse 75px 48px at 70% 60%, rgba(120,235,75,0.45) 0 4%, transparent 6%)',
                  backgroundSize: '140px 110px',
                }}
              />
              <div
                className="relative z-10 whitespace-pre-line text-[#24cca4] font-semibold leading-[1.08] w-full max-w-md"
                style={{
                  textAlign: pondAlign,
                  letterSpacing: `${tracking}px`,
                  fontFamily: pondFont === 'Respira' ? 'var(--font-display)' : 'var(--font-serif)',
                  fontSize: 'clamp(28px, 4vw, 44px)',
                }}
              >
                {pondText}
              </div>
            </div>

            <div className="p-4 space-y-1.5" style={{ backgroundColor: 'var(--paper-beige)' }}>
              <label className="block font-mono-lettra text-[11px]" style={{ color: 'var(--paper-ink)' }}>
                Your Text
              </label>
              <textarea
                rows={2}
                value={pondText}
                onChange={(e) => setPondText(e.target.value)}
                className="w-full bg-transparent outline-none font-serif-lettra font-semibold text-base resize-none"
              />
            </div>
          </div>

          <div className="text-xs font-serif-lettra" style={{ color: 'var(--paper-ink)' }}>
            fig. 01 · live specimen on the pond · drag or edit text above
          </div>

          <LettraCodeBlock
            lightPaper={scheme === 'light'}
            filename="specimen.ts"
            code={`import { createText, loadFont, loadFontTexture } from 'lettra/three'

const [font, map] = await Promise.all([
  loadFont('/fonts/display.json'),
  loadFontTexture('/fonts/display.webp'),
])

const text = createText({
  font,
  map,
  text: '${pondText.replace(/\n/g, '\\n')}',
  layout: { align: '${pondAlign}', letterSpacing: ${tracking} },
})
scene.add(text.mesh)`}
          />
        </section>

        {/* ─── fig. 02: FAMILIES & ITALICS ─── */}
        <section className="space-y-4">
          <div className="flex items-baseline gap-3">
            <h2 className="text-[24px] font-medium">Families &amp; italics</h2>
            <span className="font-mono-lettra text-[11px]" style={{ color: 'var(--paper-ink)' }}>
              [FAMILY]
            </span>
          </div>
          <p className="text-[15px] leading-[1.48]" style={{ color: 'var(--paper-ink)' }}>
            Three weights and two italics are baked here. Weight is never synthesized: slider picks the closest baked atlas.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-lettra">
            <div className="flex p-1 rounded-full border" style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}>
              {(['roman', 'italic'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setItalicStyle(s)}
                  className={`px-3 py-1 rounded-full capitalize cursor-pointer ${
                    italicStyle === s ? 'bg-[#d7d2cd] text-[#191919] font-bold' : ''
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex-1 min-w-[200px] px-4 py-1.5 rounded-full border flex items-center gap-3" style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}>
              <span>Weight</span>
              <input
                type="range"
                min={200}
                max={800}
                step={100}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="flex-1 accent-current h-1 cursor-pointer"
              />
              <span>{weight}</span>
            </div>
          </div>

          <div
            className="h-52 rounded-2xl border flex flex-col items-center justify-center relative overflow-hidden"
            style={{
              background: 'radial-gradient(circle at 50% 60%, #e85d04 0%, #9d1a0b 65%, #160c08 100%)',
              borderColor: 'var(--paper-code-border)',
            }}
          >
            <div
              className="text-4xl sm:text-5xl text-[#fff3e6] transition-all"
              style={{
                fontWeight: weight,
                fontStyle: italicStyle === 'italic' ? 'italic' : 'normal',
              }}
            >
              Exact Bake {weight}
            </div>
            <div className="mt-2 font-mono-lettra text-[11px] text-white/75">
              Exact Bake {weight} {italicStyle} · Exact variant hit
            </div>
          </div>
        </section>

        {/* ─── PIPELINE EXPANDABLE ─── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <h2 className="text-[24px] font-medium">How it works</h2>
              <span className="font-mono-lettra text-[11px]" style={{ color: 'var(--paper-ink)' }}>
                [PIPELINE]
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowPipeline(!showPipeline)}
              className="px-3 py-1 rounded-full border text-xs font-mono-lettra cursor-pointer"
              style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}
            >
              {showPipeline ? 'hide recipe' : 'view recipe'}
            </button>
          </div>
          {showPipeline && (
            <LettraCodeBlock
              lightPaper={scheme === 'light'}
              filename="bake.sh"
              code={`npx lettra bake font.ttf \\
  --weights 400,700 \\
  --italic italic.ttf \\
  --charset latin-es \\
  --size 64 --pxrange 8 \\
  --out public/fonts/name`}
            />
          )}
        </section>

        {/* ─── EFFECTS: EROSION WIPES (fig. 04) ─── */}
        <section className="space-y-4">
          <div className="flex items-baseline gap-3">
            <h2 className="text-[24px] font-medium">Opt-in effects</h2>
            <span className="font-mono-lettra text-[11px]" style={{ color: 'var(--paper-ink)' }}>
              [EFFECTS]
            </span>
          </div>
          <h3 className="text-[19px] font-medium">Erosion wipes</h3>
          <p className="text-[14px]" style={{ color: 'var(--paper-ink)' }}>
            A front sweeps across the text and raises the distance threshold as it passes: thin edges go first, stroke centers last.
          </p>

          <div className="inline-flex p-1 rounded-full border gap-1 font-mono-lettra text-xs" style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}>
            <button
              type="button"
              onClick={() => setWipeVisible(true)}
              className={`px-3 py-1 rounded-full cursor-pointer ${wipeVisible ? 'bg-[#d7d2cd] text-[#191919] font-bold' : ''}`}
            >
              in
            </button>
            <button
              type="button"
              onClick={() => setWipeVisible(false)}
              className={`px-3 py-1 rounded-full cursor-pointer ${!wipeVisible ? 'bg-[#d7d2cd] text-[#191919] font-bold' : ''}`}
            >
              out
            </button>
          </div>

          <div
            className="h-48 rounded-2xl border flex items-center justify-center overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #0b85f4 0%, #6ac4ff 80%, #f1f9ff 100%)',
              borderColor: 'var(--paper-code-border)',
            }}
          >
            <div
              className="font-serif-lettra text-4xl sm:text-5xl text-white font-medium transition-all duration-700"
              style={{
                opacity: wipeVisible ? 1 : 0,
                filter: wipeVisible ? 'blur(0px)' : 'blur(12px)',
                transform: wipeVisible ? 'scale(1)' : 'scale(0.95)',
              }}
            >
              Typography, unbound.
            </div>
          </div>

          <LettraCodeBlock
            lightPaper={scheme === 'light'}
            filename="wipe.ts"
            code={`import { createText, wipe } from 'lettra/three'

const text = createText({ font, map, text: 'SOFT EDGES GO', material: wipe() })
text.uniforms.wipeIn.value = 1`}
          />
        </section>

        {/* ─── EFFECTS: GLYPH SCRAMBLE (fig. 05) ─── */}
        <section className="space-y-4">
          <h3 className="text-[19px] font-medium">Glyph scramble</h3>
          <button
            type="button"
            onClick={runScrambleDecode}
            className="px-4 py-1.5 rounded-full border font-mono-lettra text-xs cursor-pointer"
            style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}
          >
            decode
          </button>

          <div
            className="rounded-2xl border p-6 bg-[#0b0d10] font-mono-lettra text-amber-200 text-sm sm:text-base tracking-wider crt-scanlines"
            style={{ borderColor: 'var(--paper-code-border)' }}
          >
            <div>{scrambleText}</div>
            <div className="text-white/50 text-xs mt-1">[ OK ] ATLAS SHADER READY · DECODE SIGNAL</div>
          </div>
        </section>

        {/* ─── EFFECTS: BREAK THE WALL (fig. 06) ─── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[19px] font-medium">Break the wall</h3>
            <button
              type="button"
              onClick={() => setTearMarks([])}
              className="px-3 py-1 rounded-full border font-mono-lettra text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}
            >
              reset
            </button>
          </div>

          <div
            onPointerMove={handleWallPointerMove}
            className="relative h-56 rounded-2xl border overflow-hidden flex items-center justify-center cursor-crosshair select-none"
            style={{
              backgroundColor: '#2a2618',
              backgroundImage: 'radial-gradient(ellipse 24px 40px at 20px 26px, rgba(168,152,92,0.22) 0 42%, transparent 45%)',
              backgroundSize: '64px 74px',
              borderColor: 'var(--paper-code-border)',
            }}
          >
            {tearMarks.map((pt, i) => (
              <span
                key={i}
                className="absolute w-14 h-14 rounded-full bg-black/85 blur-[2px] pointer-events-none -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
              />
            ))}
            <div className="relative z-10 text-center font-serif-lettra font-extrabold text-3xl sm:text-5xl text-black/85 tracking-tight leading-none pointer-events-none">
              BREAK
              <br />
              THE WALL
            </div>
          </div>
          <div className="text-xs font-serif-lettra" style={{ color: 'var(--paper-ink)' }}>
            fig. 06 · the words&apos; distance field tearing the wallpaper · rub to tear
          </div>
        </section>

        {/* Colophon & Ecosystem code */}
        <section className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--paper-code-border)' }}>
          <div className="flex items-center justify-between">
            <span className="font-mono-lettra text-xs" style={{ color: 'var(--paper-ink)' }}>
              stage.ts · ThreeDOM + WebGPURenderer
            </span>
            <button
              type="button"
              onClick={() => setShowStageCode(!showStageCode)}
              className="px-3 py-1 rounded-full border text-xs font-mono-lettra cursor-pointer"
              style={{ backgroundColor: 'var(--paper-track)', borderColor: 'var(--paper-code-border)' }}
            >
              {showStageCode ? 'hide code' : 'view code'}
            </button>
          </div>
          {showStageCode && (
            <LettraCodeBlock
              lightPaper={scheme === 'light'}
              filename="stage.ts"
              code={`import { WebGPURenderer } from 'three/webgpu'
import { ThreeDOM } from 'portalgl/three'

const renderer = new WebGPURenderer({ antialias: true })
await renderer.init()`}
            />
          )}
          <div className="text-xs font-mono-lettra flex justify-between pt-4" style={{ color: 'var(--paper-ink)' }}>
            <span>lettra · MIT License</span>
            <span>joyco.studio</span>
          </div>
        </section>
      </div>
    </div>
  );
};
