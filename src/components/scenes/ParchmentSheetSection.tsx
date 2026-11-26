import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QuercusRubraSvg } from '../LettraMarks';

export const ParchmentSheetSection: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('Notes from the pond');
  const [dateLine, setDateLine] = useState('27 October — clear and cold, a\nlight wind from the west.');
  const [body, setBody] = useState(
    `The canopy over the north bank has begun to thin. The maples went first, their leaves turning like small flames on the water. I can see sky through branches that were once entirely green.\n\nThe pond is low and very still. A skin of fallen leaves drifts toward the outflow, the oaks riding highest, cupped like small boats.\n\nBy December it will be the last thing on the surface, held in the first ice like a pressed page, until the thaw comes and the whole pond turns over again.`
  );

  return (
    <section
      id="rich-text"
      className="relative w-full min-h-[140vh] overflow-hidden select-none flex items-center justify-center py-24 px-4"
      style={{
        background:
          'linear-gradient(104deg, #5e6d49 0%, #7d8f66 24%, #b57e46 34%, #b36628 70%, #8a4417 100%)',
      }}
    >
      {/* Left Bank Water Contour Ripples */}
      <div
        className="absolute inset-y-0 left-0 w-[34%] pointer-events-none opacity-65"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22) 0 42%, transparent 44%), radial-gradient(circle at 60% 72%, rgba(255,255,255,0.16) 0 38%, transparent 40%)',
          borderRight: '4px solid rgba(220, 212, 180, 0.45)',
        }}
      />

      {/* Sculpted Grey Shoreline Rocks */}
      <div
        className="hidden sm:block absolute top-16 left-[24%] w-24 h-16 bg-[#a5a3a1] rounded-2xl rotate-[-8deg] shadow-xl pointer-events-none"
        style={{ clipPath: 'polygon(12% 18%, 74% 4%, 96% 42%, 82% 92%, 18% 88%, 2% 48%)' }}
      />
      <div
        className="hidden sm:block absolute top-[20%] right-[12%] w-32 h-24 bg-[#989795] shadow-2xl pointer-events-none"
        style={{ clipPath: 'polygon(18% 8%, 78% 12%, 95% 48%, 78% 90%, 24% 94%, 5% 58%)' }}
      />
      <div
        className="hidden sm:block absolute bottom-12 right-[10%] w-28 h-24 bg-[#8a8887] shadow-2xl pointer-events-none"
        style={{ clipPath: 'polygon(22% 10%, 84% 16%, 94% 55%, 70% 92%, 16% 86%, 6% 42%)' }}
      />

      {/* Scattered Red/Orange/Yellow Shoreline Maple Leaves */}
      {[
        { top: '12%', right: '18%', rot: 22, color: '#b82515', scale: 1.1 },
        { top: '38%', left: '16%', rot: -35, color: '#f0b429', scale: 0.9 },
        { bottom: '18%', left: '18%', rot: 14, color: '#d62828', scale: 1.2 },
        { bottom: '28%', right: '22%', rot: -18, color: '#e85d04', scale: 1.0 },
        { top: '52%', right: '14%', rot: 45, color: '#c1121f', scale: 0.85 },
      ].map((lf, idx) => (
        <svg
          key={idx}
          viewBox="0 0 64 64"
          className="absolute w-14 h-14 pointer-events-none drop-shadow-md"
          style={{
            top: lf.top,
            bottom: lf.bottom,
            left: lf.left,
            right: lf.right,
            transform: `rotate(${lf.rot}deg) scale(${lf.scale})`,
            fill: lf.color,
          }}
        >
          <path d="M32 6L38 22L54 18L44 32L52 44L36 40L32 54L28 40L12 44L20 32L10 18L26 22Z" />
        </svg>
      ))}

      {/* Centered Torn Parchment Sheet Container */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Hover/Active "Edit" Pill Button above parchment */}
        <div className="mb-4" data-pill-theme="dark">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="lettra-pill h-8 px-4 rounded-full font-serif-lettra font-medium text-xs sm:text-sm cursor-pointer"
          >
            {isEditing ? 'Done editing' : 'Edit'}
          </button>
        </div>

        {/* Diagonal Deckle-Edged Tea-Stained Parchment Sheet */}
        <motion.article
          whileHover={isEditing ? {} : { rotate: -11.5, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className="parchment-sheet relative w-[min(90vw,540px)] px-8 sm:px-11 py-10 sm:py-12 text-[#2d241b] shadow-2xl"
          style={{
            transform: isEditing ? 'rotate(0deg)' : 'rotate(-13deg)',
            clipPath:
              'polygon(1% 2%, 14% 0.5%, 32% 1.8%, 51% 0.4%, 69% 2%, 86% 0.6%, 98% 2%, 99.5% 18%, 98.2% 39%, 99.6% 62%, 98.1% 83%, 99.2% 98%, 85% 99.2%, 67% 97.9%, 46% 99.4%, 25% 98%, 6% 99.1%, 1.2% 97%, 0.4% 78%, 1.6% 54%, 0.5% 32%, 1.4% 12%)',
          }}
        >
          {isEditing ? (
            <div className="space-y-3 select-text">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/5 px-2 py-1 font-serif-lettra font-bold text-2xl outline-none border-b border-black/20"
              />
              <textarea
                rows={2}
                value={dateLine}
                onChange={(e) => setDateLine(e.target.value)}
                className="w-full bg-black/5 px-2 py-1 font-serif-lettra italic text-sm outline-none resize-none"
              />
              <textarea
                rows={9}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-black/5 px-2 py-1 font-serif-lettra text-sm leading-relaxed outline-none resize-none"
              />
            </div>
          ) : (
            <div className="relative">
              <h2 className="font-serif-lettra font-semibold text-2xl sm:text-[28px] tracking-tight text-[#251d14] leading-tight">
                {title}
              </h2>
              <p className="font-serif-lettra italic text-[13px] sm:text-[14px] text-[#3f3122]/85 mt-1.5 whitespace-pre-line leading-snug">
                {dateLine}
              </p>

              {/* Multi-span Body + Botanical Sketch Floating Right */}
              <div className="relative mt-5 flex items-start gap-4">
                <div className="font-serif-lettra text-[12.5px] sm:text-[13.5px] leading-[1.46] text-[#2c2218]/90 whitespace-pre-line flex-1 max-w-[30ch]">
                  {body}
                </div>
                <div className="hidden xs:block shrink-0 pt-2">
                  <QuercusRubraSvg className="w-24 sm:w-28 h-auto" />
                </div>
              </div>
            </div>
          )}
        </motion.article>
      </div>
    </section>
  );
};
