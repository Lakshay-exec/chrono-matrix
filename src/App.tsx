import ParticleField from './components/ParticleField';
import HeroVoid from './components/HeroVoid';
import ProblemScene from './components/ProblemScene';
import SolutionReveal from './components/SolutionReveal';
import FeatureShowcase from './components/FeatureShowcase';
import CallToAction from './components/CallToAction';
import CinemaFooter from './components/CinemaFooter';

/**
 * CHRONO MATRIX — Cinematic Productivity Experience
 *
 * A scroll-driven cinematic website built with:
 * - Lettra MSDF 3D typography (WebGPU + WebGL fallback)
 * - Three.js particle starfield background
 * - Intersection Observer scroll-triggered reveals
 * - Framer Motion compatible dark aesthetic
 *
 * ACT 1: Genesis (Hero) — 3D "CHRONO MATRIX" materializes
 * ACT 2: The Problem — Focus is scattered, notifications chaos
 * ACT 3: Convergence — Dashboard emerges, "Total clarity"
 * ACT 4: Dimensions — Feature cards with 3D tilt
 * ACT 5: The Call — CTA: "Your time starts now"
 */
export default function App() {
  return (
    <div className="relative min-h-screen" style={{ background: 'var(--bg-void)' }}>
      {/* Persistent 3D particle starfield — fixed behind everything */}
      <ParticleField />

      {/* Cinematic sections — stacked with z-index above particles */}
      <main className="relative">
        {/* ACT 1 — GENESIS */}
        <HeroVoid />

        {/* Divider line */}
        <div className="section-line" />

        {/* ACT 2 — THE PROBLEM */}
        <ProblemScene />

        {/* Divider line */}
        <div className="section-line" />

        {/* ACT 3 — CONVERGENCE */}
        <SolutionReveal />

        {/* Divider line */}
        <div className="section-line" />

        {/* ACT 4 — DIMENSIONS */}
        <section id="features">
          <FeatureShowcase />
        </section>

        {/* Divider line */}
        <div className="section-line" />

        {/* ACT 5 — THE CALL */}
        <CallToAction />
      </main>

      {/* Footer */}
      <CinemaFooter />
    </div>
  );
}
