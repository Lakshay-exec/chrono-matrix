import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * ACT 5 — THE CALL
 * Final cinematic CTA. "Your time starts now."
 */
export default function CallToAction() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden px-6"
      style={{ zIndex: 2 }}
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-[3000ms]"
        style={{
          opacity: visible ? 1 : 0,
          background:
            'radial-gradient(ellipse 40% 35% at 50% 50%, rgba(0, 229, 255, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl">
        {/* Overline */}
        <p
          className={`text-[12px] tracking-[0.4em] uppercase font-medium mb-8 transition-all duration-[1400ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ color: 'var(--text-muted)', transitionDelay: '0.1s' }}
        >
          Ready?
        </p>

        {/* Giant headline */}
        <h2
          className={`text-5xl sm:text-7xl lg:text-8xl font-light tracking-tight leading-[1.05] mb-6 transition-all duration-[2000ms] ease-out ${
            visible ? 'opacity-100 translate-y-0 blur-0 scale-100' : 'opacity-0 translate-y-16 blur-md scale-95'
          }`}
          style={{ transitionDelay: '0.3s', fontFamily: 'var(--font-display)' }}
        >
          Your time
          <br />
          <span className="glow-cyan" style={{ color: 'var(--accent-cyan)' }}>
            starts now.
          </span>
        </h2>

        {/* Sub-copy */}
        <p
          className={`text-[16px] sm:text-[18px] max-w-lg leading-relaxed mb-12 transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ color: 'var(--text-secondary)', transitionDelay: '0.7s' }}
        >
          Join the focused few who refuse to let their time dissolve into noise.
          Build your matrix. Reclaim your days.
        </p>

        {/* CTA Buttons */}
        <div
          className={`flex flex-col sm:flex-row items-center gap-4 transition-all duration-[1600ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: '1.0s' }}
        >
          <button className="cta-button group flex items-center gap-3">
            <span>Enter the Matrix</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
          </button>

          <a
            href="#features"
            className="px-6 py-3.5 rounded-full text-[15px] font-medium border transition-all duration-300 hover:bg-white/[0.04]"
            style={{ borderColor: 'var(--border-hover)', color: 'var(--text-secondary)' }}
          >
            See how it works
          </a>
        </div>

        {/* Trust badges */}
        <div
          className={`mt-16 flex items-center gap-6 transition-all duration-[1400ms] ease-out ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: '1.4s' }}
        >
          {['Free forever', 'No credit card', 'Open source'].map((badge) => (
            <span
              key={badge}
              className="text-[12px] tracking-wider uppercase flex items-center gap-1.5"
              style={{ color: 'var(--text-muted)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent-cyan)' }} />
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
