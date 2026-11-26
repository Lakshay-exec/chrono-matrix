import { useEffect, useRef, useState } from 'react';

/**
 * ACT 3 — THE CONVERGENCE
 * Everything converges. A clean dashboard UI materializes from the void.
 * "One system. Total clarity."
 */
export default function SolutionReveal() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden py-32 px-6"
      style={{ zIndex: 2 }}
    >
      {/* Convergence glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-[2500ms]"
        style={{
          opacity: visible ? 1 : 0,
          background: 'radial-gradient(ellipse 50% 45% at 50% 55%, rgba(0, 229, 255, 0.06) 0%, transparent 70%)',
        }}
      />

      {/* Headline */}
      <div className="relative z-10 text-center max-w-4xl mb-16">
        <p
          className={`text-[13px] tracking-[0.35em] uppercase font-medium mb-6 transition-all duration-[1400ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ color: 'var(--accent-cyan)', transitionDelay: '0.1s' }}
        >
          Introducing Chrono Matrix
        </p>
        <h2
          className={`text-4xl sm:text-5xl lg:text-7xl font-light leading-[1.1] tracking-tight transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-12 blur-sm'
          }`}
          style={{ transitionDelay: '0.3s', fontFamily: 'var(--font-display)' }}
        >
          One system.
          <br />
          <span className="glow-cyan">Total clarity.</span>
        </h2>
      </div>

      {/* Dashboard Mockup */}
      <div
        className={`relative z-10 w-full max-w-5xl transition-all duration-[2000ms] ease-out ${
          visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-[0.92]'
        }`}
        style={{ transitionDelay: '0.7s', perspective: '1200px' }}
      >
        <div
          className="rounded-2xl border overflow-hidden glow-box-cyan"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            transform: 'rotateX(4deg)',
            transformOrigin: 'center bottom',
          }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 px-5 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <div className="w-3 h-3 rounded-full bg-[#28c840]" />
            </div>
            <span className="ml-3 text-[12px] font-mono" style={{ color: 'var(--text-muted)' }}>
              chrono-matrix.app
            </span>
          </div>

          {/* Dashboard Content */}
          <div className="p-6 sm:p-8 grid grid-cols-12 gap-5 min-h-[380px]">
            {/* Sidebar */}
            <div className="col-span-3 flex flex-col gap-3">
              {['Dashboard', 'Focus Timer', 'Task Matrix', 'Flow Analytics', 'Deep Work'].map((item, i) => (
                <div
                  key={item}
                  className={`px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-700 ${
                    i === 0 ? 'text-[#00e5ff]' : ''
                  } ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}
                  style={{
                    background: i === 0 ? 'var(--accent-cyan-dim)' : 'transparent',
                    color: i === 0 ? 'var(--accent-cyan)' : 'var(--text-muted)',
                    transitionDelay: `${1.2 + i * 0.1}s`,
                  }}
                >
                  {item}
                </div>
              ))}
            </div>

            {/* Main area */}
            <div className="col-span-9 flex flex-col gap-4">
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Focus Score', value: '94', unit: '%', color: 'var(--accent-cyan)' },
                  { label: 'Deep Work', value: '4.2', unit: 'hrs', color: 'var(--accent-amber)' },
                  { label: 'Tasks Done', value: '12', unit: '/15', color: '#10b981' },
                ].map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`p-4 rounded-xl border transition-all duration-700 ${
                      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                    style={{
                      background: 'var(--bg-card)',
                      borderColor: 'var(--border-subtle)',
                      transitionDelay: `${1.4 + i * 0.15}s`,
                    }}
                  >
                    <p className="text-[11px] tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
                      {stat.label}
                    </p>
                    <p className="text-2xl font-light mt-1" style={{ color: stat.color }}>
                      {stat.value}
                      <span className="text-sm ml-0.5" style={{ color: 'var(--text-muted)' }}>{stat.unit}</span>
                    </p>
                  </div>
                ))}
              </div>

              {/* Chart area placeholder */}
              <div
                className={`flex-1 rounded-xl border p-5 flex items-end gap-1.5 transition-all duration-700 ${
                  visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                  transitionDelay: '1.8s',
                  minHeight: '160px',
                }}
              >
                {/* Animated bar chart */}
                {[40, 65, 50, 80, 72, 90, 85, 55, 95, 70, 88, 60].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm transition-all duration-1000"
                    style={{
                      height: visible ? `${h}%` : '4%',
                      background: i === 8
                        ? 'var(--accent-cyan)'
                        : `rgba(0, 229, 255, ${0.1 + (h / 100) * 0.25})`,
                      transitionDelay: `${2.0 + i * 0.08}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Reflection */}
        <div
          className="w-full h-32 mt-1 rounded-2xl opacity-20 blur-sm pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, var(--bg-surface), transparent)',
            transform: 'rotateX(180deg) scaleY(0.4)',
          }}
        />
      </div>
    </section>
  );
}
