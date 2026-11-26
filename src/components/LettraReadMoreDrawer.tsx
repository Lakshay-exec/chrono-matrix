import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { LettraCodeBlock } from './LettraMarks';

interface LettraReadMoreDrawerProps {
  drawerId: 'leaf' | 'pond' | null;
  onClose: () => void;
}

export const LettraReadMoreDrawer: React.FC<LettraReadMoreDrawerProps> = ({
  drawerId,
  onClose,
}) => {
  const [thresholdBand, setThresholdBand] = useState(0.18);

  return (
    <AnimatePresence>
      {drawerId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex justify-end pointer-events-auto"
          role="dialog"
          aria-modal="true"
        >
          {/* Clickable left fade scrim */}
          <div className="flex-1 cursor-pointer" onClick={onClose} />

          {/* Drawer Container matching exact width 547px + frosted white watercolor fade */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative w-full max-w-[680px] h-full lettra-drawer-bg text-[#191919] overflow-y-auto px-6 sm:pl-28 sm:pr-10 py-10 font-serif-lettra shadow-2xl"
          >
            <div className="max-w-md ml-auto space-y-6">
              {/* Top Close Button */}
              <div className="flex items-start justify-between gap-4 pt-2">
                <h2 className="text-[24px] font-medium leading-[1.15] tracking-tight text-[#191919]">
                  {drawerId === 'leaf' ? 'Words on a leaf' : 'Words in the water'}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="p-1.5 rounded-full text-[#787878] hover:text-[#191919] hover:bg-black/5 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {drawerId === 'leaf' ? (
                <>
                  <p className="text-[16px] leading-[1.45] text-[#787878]">
                    The words aren&apos;t laid over the scene, they&apos;re part of the leaf:
                    they bend, turn and catch the light with it.
                  </p>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      1. Set the words with Lettra
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      <code className="px-1.5 py-0.5 rounded bg-black/5 text-[#191919] font-mono-lettra text-[12px]">
                        createText
                      </code>{' '}
                      lays out &ldquo;From every angle&rdquo; from the baked atlas, centred on two
                      close lines. Each glyph in the atlas stores how far every point is from its
                      edge (a distance field), so the words stay sharp at any size and angle.
                    </p>
                    <LettraCodeBlock
                      code={`import { createText } from 'lettra/three'

const words = createText({
  ...font,
  text: 'From every\\nangle',
  layout: { align: 'center' },
})`}
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      2. Shape them with Lettra&apos;s distance field
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      Lettra doesn&apos;t just draw the letters: it exposes their distance field
                      as shader nodes (<code className="px-1 bg-black/5 rounded font-mono-lettra text-[12px]">distance</code>,{' '}
                      <code className="px-1 bg-black/5 rounded font-mono-lettra text-[12px]">threshold</code>,{' '}
                      <code className="px-1 bg-black/5 rounded font-mono-lettra text-[12px]">coverage</code>).
                      Here they make the words a bit bolder and swap the hard edge for a soft band.
                      The result is drawn once into a texture.
                    </p>

                    {/* Interactive Distance Field Edge Visualizer matching screenshot */}
                    <div className="rounded-xl bg-[#252525] p-5 flex flex-col items-center justify-center gap-3">
                      <div
                        className="text-6xl font-bold text-white select-none transition-all"
                        style={{
                          textShadow: `0 0 ${Math.round(thresholdBand * 35)}px rgba(255, 80, 60, 0.75)`,
                          filter: `blur(${thresholdBand * 4}px)`,
                        }}
                      >
                        T
                      </div>
                      <input
                        type="range"
                        min={0.02}
                        max={0.45}
                        step={0.01}
                        value={thresholdBand}
                        onChange={(e) => setThresholdBand(Number(e.target.value))}
                        aria-label="Soft band width"
                        className="w-40 accent-white h-1 cursor-pointer"
                      />
                    </div>

                    <LettraCodeBlock
                      code={`import { smoothstep } from 'three/tsl'

const { distance, threshold } = words.nodes
const shifted = threshold.sub(0.08)
const edge = smoothstep(shifted.add(0.18), shifted.sub(0.18), distance)`}
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      3. Lay them on the leaf
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      The leaf shader samples that texture in UV space and blends the letters onto
                      its painted colour—so as the leaf tumbles, light rakes smoothly across every
                      curve of the glyphs.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[16px] leading-[1.45] text-[#787878]">
                    The words are never drawn on screen. They&apos;re printed once into a hidden
                    texture and from then on exist only as ink in the water.
                  </p>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      01 · Print the words
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      Lettra turns the text into a regular Three.js mesh of crisp MSDF glyphs. We
                      don&apos;t add it to the scene: we render it once into a hidden texture, the{' '}
                      <strong className="text-[#191919]">stamp</strong>. That&apos;s the shape the ink always returns to.
                    </p>
                    <LettraCodeBlock
                      code={`const title = createText({
  ...font,
  text: 'Make it\\nrespond.',
})

// once, never again
renderer.setRenderTarget(stamp)
renderer.render(printScene, pressCamera)`}
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      02 · Stir the water
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      A second texture, the <strong className="text-[#191919]">waves</strong>,
                      stores the water height per pixel. Each step, every pixel keeps moving the
                      way it was going and gets pulled toward its neighbours. The cursor pushes the
                      water down along its path, and each click drops a dent that opens into rings.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      03 · Let the ink flow
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      A third texture holds the fluid ink particles. Wherever the wave slopes,
                      ink drifts along the gradient and slowly heals back toward the hidden{' '}
                      <code className="px-1 bg-black/5 rounded font-mono-lettra text-[12px]">stamp</code>.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <h3 className="text-[16px] font-medium text-[#191919]">
                      04 · Look through the surface
                    </h3>
                    <p className="text-[14px] leading-[1.5] text-[#787878]">
                      Finally, Voronoi caustics and sunlit refraction sample the deformed heightmap
                      over painted koi geometry below.
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
