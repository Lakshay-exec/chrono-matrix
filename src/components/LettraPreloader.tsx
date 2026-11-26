import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlowerStampIcon } from './LettraMarks';

interface LettraPreloaderProps {
  onEnter: (withSound: boolean) => void;
}

export const LettraPreloader: React.FC<LettraPreloaderProps> = ({ onEnter }) => {
  const [stage, setStage] = useState<'seeds' | 'rain' | 'ready' | 'wipe'>('seeds');
  const [frame, setFrame] = useState(0);

  // Cycle flower growth frames & labels ("Planting Seeds..." -> "Waiting for Rain...")
  useEffect(() => {
    const fId = setInterval(() => {
      setFrame((f) => (f + 1) % 4);
    }, 240);

    const t1 = setTimeout(() => setStage('rain'), 550);
    const t2 = setTimeout(() => setStage('ready'), 1250);
    // Auto-complete softly after brief hold if user doesn't click first
    const t3 = setTimeout(() => {
      triggerEnter(false);
    }, 2900);

    return () => {
      clearInterval(fId);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const triggerEnter = (withSound: boolean) => {
    setStage((prev) => {
      if (prev === 'wipe') return prev;
      setTimeout(() => onEnter(withSound), 560);
      return 'wipe';
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        onClick={() => triggerEnter(true)}
        initial={{ opacity: 1 }}
        animate={
          stage === 'wipe'
            ? {
                clipPath: 'circle(0% at 50% 50%)',
                opacity: 0,
              }
            : {
                clipPath: 'circle(120% at 50% 50%)',
                opacity: 1,
              }
        }
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[100] bg-[#f2eeea] text-[#1b1b1a] flex flex-col items-center justify-center cursor-pointer select-none"
      >
        <div className="flex flex-col items-center gap-4">
          <FlowerStampIcon frame={frame} className="w-14 h-14 shadow-sm" />
          <p className="font-serif-lettra font-medium text-[21px] tracking-[-0.01em] leading-[1.2] text-[#1b1b1a]">
            {stage === 'seeds' ? 'Planting Seeds…' : 'Waiting for Rain…'}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerEnter(true);
          }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 font-mono-lettra text-[12px] text-[#787878] hover:text-[#1b1b1a] transition-colors tracking-tight"
        >
          Click anywhere to enable sound
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
