import { useEffect, useRef, useState } from 'react';

/**
 * ACT 2 — THE PROBLEM
 * "Your focus is scattered." Floating notification cards drift chaotically,
 * then dissolve as text reveals the cost of distraction.
 */

const NOTIFICATIONS = [
  { text: '23 unread emails', icon: '📧', delay: 0, x: -18, y: -12, rot: -8 },
  { text: 'Slack: 7 mentions', icon: '💬', delay: 0.2, x: 22, y: -8, rot: 12 },
  { text: 'Meeting in 5 min', icon: '📅', delay: 0.4, x: -24, y: 14, rot: -5 },
  { text: 'PR needs review', icon: '🔀', delay: 0.6, x: 28, y: 18, rot: 15 },
  { text: 'Sprint ends tomorrow', icon: '⏰', delay: 0.8, x: -12, y: 22, rot: -12 },
  { text: 'Bug report #847', icon: '🐛', delay: 1.0, x: 16, y: -20, rot: 6 },
];

export default function ProblemScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-32 px-6"
      style={{ zIndex: 2 }}
    >
      {/* Radial dark gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(220, 38, 38, 0.04) 0%, transparent 70%)',
        }}
      />

      {/* Floating notification cards */}
      {NOTIFICATIONS.map((n, i) => (
        <div
          key={i}
          className={`notification-float absolute transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-70 scale-100' : 'opacity-0 scale-75'
          }`}
          style={{
            left: `calc(50% + ${n.x}%)`,
            top: `calc(50% + ${n.y}%)`,
            transform: `rotate(${n.rot}deg) translate(-50%, -50%)`,
            transitionDelay: `${n.delay + 0.3}s`,
            animationDelay: `${i * 1.7}s`,
          }}
        >
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] shadow-2xl">
            <span className="text-lg">{n.icon}</span>
            <span className="text-[13px] text-white/50 font-medium whitespace-nowrap">{n.text}</span>
          </div>
        </div>
      ))}

      {/* Center text content */}
      <div className="relative z-10 max-w-3xl text-center flex flex-col items-center gap-8">
        {/* Stat */}
        <div
          className={`transition-all duration-[1400ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-10 blur-sm'
          }`}
          style={{ transitionDelay: '0.1s' }}
        >
          <span className="text-[64px] sm:text-[88px] font-extralight tracking-tight leading-none" style={{ color: 'var(--accent-amber)', fontFamily: 'var(--font-display)' }}>
            2.5h
          </span>
          <p className="mt-2 text-[14px] tracking-[0.2em] uppercase" style={{ color: 'var(--text-muted)' }}>
            Lost every day to context switching
          </p>
        </div>

        {/* Headline */}
        <h2
          className={`text-3xl sm:text-5xl lg:text-6xl font-light leading-[1.15] tracking-tight transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-12 blur-sm'
          }`}
          style={{ transitionDelay: '0.5s', fontFamily: 'var(--font-display)' }}
        >
          Your focus is{' '}
          <span className="italic" style={{ color: 'var(--text-secondary)' }}>
            everywhere
          </span>
          <br />
          <span style={{ color: 'var(--text-muted)' }}>and nowhere.</span>
        </h2>

        {/* Sub-copy */}
        <p
          className={`max-w-lg text-[16px] sm:text-[17px] leading-relaxed transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-8 blur-sm'
          }`}
          style={{ transitionDelay: '0.9s', color: 'var(--text-secondary)' }}
        >
          Tabs, notifications, meetings, messages — your attention is shattered
          across a dozen surfaces before the morning is over.
        </p>
      </div>
    </section>
  );
}
