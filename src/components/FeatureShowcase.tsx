import { useEffect, useRef, useState } from 'react';
import { Timer, LayoutGrid, Zap, BarChart3 } from 'lucide-react';

/**
 * ACT 4 — DIMENSIONS
 * Feature showcase with 3D-tilt cards and staggered reveals.
 */

const FEATURES = [
  {
    icon: Timer,
    accent: 'accent-cyan',
    accentColor: 'var(--accent-cyan)',
    title: 'Focus Timer',
    description: 'Deep work sessions with Pomodoro precision. Lock in, eliminate distractions, and track your unbroken focus streaks across days and weeks.',
    stat: '94%',
    statLabel: 'avg focus retention',
  },
  {
    icon: LayoutGrid,
    accent: 'accent-amber',
    accentColor: 'var(--accent-amber)',
    title: 'Eisenhower Matrix',
    description: 'Categorize every task by urgency and importance. See your priorities crystallize into a visual command center that updates in real time.',
    stat: '4×',
    statLabel: 'throughput increase',
  },
  {
    icon: Zap,
    accent: 'accent-purple',
    accentColor: 'var(--accent-purple)',
    title: 'Flow State Engine',
    description: 'Detects your peak performance windows using activity patterns. Schedules deep work when you\'re sharpest, meetings when you\'re not.',
    stat: '2.5h',
    statLabel: 'reclaimed daily',
  },
  {
    icon: BarChart3,
    accent: 'accent-green',
    accentColor: '#10b981',
    title: 'Analytics & Insights',
    description: 'Weekly reports, focus heatmaps, task velocity charts. Understand where your time actually goes — and redirect it with intention.',
    stat: '360°',
    statLabel: 'visibility',
  },
];

export default function FeatureShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tilt, setTilt] = useState<Record<number, { x: number; y: number }>>({});

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleCardMouseMove = (index: number, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt((prev) => ({ ...prev, [index]: { x: y * -6, y: x * 8 } }));
  };

  const handleCardMouseLeave = (index: number) => {
    setTilt((prev) => ({ ...prev, [index]: { x: 0, y: 0 } }));
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-32 sm:py-40 px-6 overflow-hidden"
      style={{ zIndex: 2 }}
    >
      {/* Section header */}
      <div className="max-w-6xl mx-auto mb-20 text-center">
        <p
          className={`text-[12px] tracking-[0.4em] uppercase font-medium mb-4 transition-all duration-[1400ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ color: 'var(--text-muted)', transitionDelay: '0.1s' }}
        >
          Built for depth, not noise
        </p>
        <h2
          className={`text-3xl sm:text-5xl font-light tracking-tight transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-10 blur-sm'
          }`}
          style={{ transitionDelay: '0.25s', fontFamily: 'var(--font-display)' }}
        >
          Four dimensions of{' '}
          <span className="shimmer-text">control</span>
        </h2>
      </div>

      {/* Feature cards grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURES.map((feature, i) => {
          const cardTilt = tilt[i] || { x: 0, y: 0 };
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className={`feature-card ${feature.accent} transition-all duration-[1600ms] ease-out cursor-default ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
              }`}
              style={{
                transitionDelay: `${0.4 + i * 0.15}s`,
                transform: visible
                  ? `perspective(800px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg) translateY(${cardTilt.x === 0 ? 0 : -6}px)`
                  : `translateY(60px)`,
              }}
              onMouseMove={(e) => handleCardMouseMove(i, e)}
              onMouseLeave={() => handleCardMouseLeave(i)}
            >
              {/* Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ background: `${feature.accentColor}15` }}
              >
                <Icon className="w-6 h-6" style={{ color: feature.accentColor }} />
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold tracking-tight mb-3">{feature.title}</h3>

              {/* Description */}
              <p className="text-[15px] leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
                {feature.description}
              </p>

              {/* Stat */}
              <div className="flex items-baseline gap-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-2xl font-light" style={{ color: feature.accentColor }}>
                  {feature.stat}
                </span>
                <span className="text-[12px] tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
                  {feature.statLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
