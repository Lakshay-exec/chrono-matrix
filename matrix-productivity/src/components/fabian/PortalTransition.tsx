import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PortalTransitionProps {
  active: boolean;
  label?: string;
}

const PORTAL_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  angle: (i / 18) * Math.PI * 2 + (i % 3) * 0.2,
  radius: 130 + (i % 4) * 38,
  size: 4 + (i % 3) * 2,
  delay: (i % 5) * 0.04,
}));

export const PortalTransition: React.FC<PortalTransitionProps> = ({
  active,
  label = '[ LOADING ... ]',
}) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[90] pointer-events-none flex items-center justify-center"
        >
          {/* Dim obsidian veil during route portal warp */}
          <div className="absolute inset-0 bg-[#08080a]/55 backdrop-blur-[3px]" />

          {/* Dashed Rotating Circular WebGL Portal Reticle (Matches step_49_shot_2.png) */}
          <motion.svg
            viewBox="0 0 360 360"
            className="w-[min(70vw,440px)] h-[min(70vw,440px)] relative z-10 overflow-visible"
            initial={{ scale: 0.72, opacity: 0, rotate: -18 }}
            animate={{ scale: 1.05, opacity: 0.85, rotate: 24 }}
            exit={{ scale: 1.25, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
          >
            <circle
              cx="180"
              cy="180"
              r="146"
              fill="none"
              stroke="#a2e2e1"
              strokeWidth="1"
              strokeDasharray="16 14"
              strokeOpacity="0.65"
            />
            <circle
              cx="180"
              cy="180"
              r="112"
              fill="none"
              stroke="#f3f3ef"
              strokeWidth="0.7"
              strokeDasharray="3 18"
              strokeOpacity="0.3"
            />
            {PORTAL_PARTICLES.map((p, idx) => {
              const x = 180 + Math.cos(p.angle) * p.radius;
              const y = 180 + Math.sin(p.angle) * p.radius;
              return (
                <rect
                  key={idx}
                  x={x - p.size / 2}
                  y={y - p.size / 2}
                  width={p.size}
                  height={p.size}
                  fill="none"
                  stroke="rgba(243, 243, 239, 0.55)"
                  strokeWidth="1"
                />
              );
            })}
          </motion.svg>

          {/* Bottom-Center .page-loader ( [ + ] [ LOADING ... ] ) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-9 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 font-mono-tech uppercase text-[11px] tracking-[0.14em] text-[#f3f3ef]"
          >
            <div className="relative w-6 h-6 flex items-center justify-center text-[10px] text-white/80">
              <span className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/70" />
              <span className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/70" />
              <span className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/70" />
              <span className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/70" />
              <span>+</span>
            </div>
            <span>{label}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
