import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createText, wipe, scramble, composeEffects } from 'lettra/three';
import { getLettraFont } from '../services/lettraLoader';

/**
 * ACT 1 — THE GENESIS
 * Full-viewport hero with Lettra 3D MSDF typography.
 * "CHRONO" materializes with a wipe reveal, then "MATRIX" scrambles in.
 */
export default function HeroVoid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;
    let titleText: any = null;
    let subtitleText: any = null;
    let renderer: WebGPURenderer | null = null;

    const scene = new THREE.Scene();
    // Don't set background — let the ParticleField show through
    
    const camera = new THREE.PerspectiveCamera(
      42, window.innerWidth / window.innerHeight, 0.1, 100
    );
    camera.position.set(0, 0, 8);

    // Soft illumination
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const keyLight = new THREE.DirectionalLight(0x00e5ff, 0.6);
    keyLight.position.set(4, 4, 6);
    scene.add(keyLight);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const init = async () => {
      // Initialize WebGPU renderer with WebGL fallback
      try {
        renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true });
        await renderer.init();
      } catch {
        try {
          renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true, forceWebGL: true });
          await renderer.init();
        } catch (e) {
          console.error('Hero renderer failed:', e);
          return;
        }
      }

      if (disposed || !renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      // ─── Lettra 3D Title: "CHRONO" ───────────────────
      try {
        const { font, map } = await getLettraFont('display500');
        const wipeFx = wipe({ band: 0.4 });

        titleText = createText({
          font, map,
          text: 'CHRONO',
          layout: { align: 'center', maxWidth: 1200, letterSpacing: 80 },
          geometry: { anchor: 'ink-center', scale: 0.006 },
          material: { fill: '#ffffff', effect: wipeFx },
        });
        titleText.mesh.position.set(0, 0.55, 0);
        scene.add(titleText.mesh);
        await titleText.warmup(renderer, camera, scene);
        titleText.uniforms.wipeIn.value = 0;
        titleText.uniforms.wipeOut.value = 0;
      } catch (e) {
        console.warn('Lettra title error:', e);
      }

      // ─── Lettra 3D Subtitle: "MATRIX" ────────────────
      try {
        const { font, map } = await getLettraFont('regular400');
        const scrambleFx = scramble({
          font,
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789█▓▒░',
        });
        const wipeFx = wipe({ band: 0.3 });

        subtitleText = createText({
          font, map,
          text: 'MATRIX',
          layout: { align: 'center', maxWidth: 1000, letterSpacing: 120 },
          geometry: { anchor: 'ink-center', scale: 0.004 },
          material: {
            fill: '#00e5ff',
            effect: composeEffects(wipeFx, scrambleFx),
          },
        });
        subtitleText.mesh.position.set(0, -0.35, 0);
        scene.add(subtitleText.mesh);
        await subtitleText.warmup(renderer, camera, scene);
        subtitleText.uniforms.wipeIn.value = 0;
        subtitleText.uniforms.scramble.value = 1.0;
      } catch (e) {
        console.warn('Lettra subtitle error:', e);
      }

      // Start reveal after short delay
      setTimeout(() => setRevealed(true), 400);

      // ─── Render Loop ─────────────────────────────────
      const clock = new THREE.Clock();
      let titleWipe = 0;
      let subtitleWipe = 0;
      let scrambleVal = 1.0;

      const animate = () => {
        if (disposed || !renderer) return;
        const elapsed = clock.getElapsedTime();

        // Smooth mouse parallax
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;

        camera.position.x = mouse.x * 0.4;
        camera.position.y = mouse.y * 0.3;
        camera.lookAt(0, 0.1, 0);

        // Animate title wipe-in
        if (titleText) {
          titleWipe = Math.min(1, titleWipe + 0.012);
          titleText.uniforms.wipeIn.value = titleWipe;

          // Gentle float
          titleText.mesh.position.y = 0.55 + Math.sin(elapsed * 0.8) * 0.03;
          titleText.mesh.rotation.y = mouse.x * 0.04;
          titleText.mesh.rotation.x = -mouse.y * 0.03;
        }

        // Animate subtitle: wipe in then de-scramble
        if (subtitleText) {
          if (titleWipe > 0.4) {
            subtitleWipe = Math.min(1, subtitleWipe + 0.015);
            subtitleText.uniforms.wipeIn.value = subtitleWipe;

            // De-scramble after wipe starts
            if (subtitleWipe > 0.3) {
              scrambleVal = Math.max(0, scrambleVal - 0.008);
              subtitleText.uniforms.scramble.value = scrambleVal;
            }
          }

          subtitleText.mesh.position.y = -0.35 + Math.sin(elapsed * 0.6 + 1) * 0.025;
          subtitleText.mesh.rotation.y = mouse.x * 0.03;
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };

      animate();
    };

    init();

    const onResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      if (titleText) titleText.dispose();
      if (subtitleText) subtitleText.dispose();
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
      {/* Lettra 3D Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 1 }}
      />

      {/* HTML Overlay Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pointer-events-none" style={{ marginTop: '12vh' }}>
        {/* Tagline below the 3D text */}
        <p
          className={`text-[15px] sm:text-[17px] tracking-[0.25em] uppercase font-light transition-all duration-[1800ms] ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{
            color: 'var(--text-secondary)',
            transitionDelay: '1.8s',
            fontFamily: 'var(--font-body)',
          }}
        >
          Master your time. Command your reality.
        </p>

        {/* Scroll indicator */}
        <div
          className={`mt-20 flex flex-col items-center gap-2 transition-all duration-1000 ${
            revealed ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: '2.8s' }}
        >
          <span className="text-[11px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>
            Scroll
          </span>
          <div className="w-px h-10 relative overflow-hidden">
            <div
              className="w-full h-3 rounded-full"
              style={{
                background: 'var(--accent-cyan)',
                animation: 'scrollChevron 2s ease-in-out infinite',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
