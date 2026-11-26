import React, { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createText, wipe } from 'lettra/three';
import { getLettraFont, loadGLTF } from '../../services/lettraLoader';
import { playKeyClack } from '../../services/lettraAudio';

interface SurfacesTvSectionProps {
  onJumpToSection: (id: string) => void;
}

export const SurfacesTvSection: React.FC<SurfacesTvSectionProps> = ({ onJumpToSection }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [typedText, setTypedText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textMeshRef = useRef<any>(null);

  // Focus hidden input when section is clicked
  const focusTerminal = () => {
    inputRef.current?.focus();
    setIsFocused(true);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    let rafId = 0;
    let renderer: WebGPURenderer | null = null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 6.2);

    const ambientLight = new THREE.AmbientLight(0xffeedd, 1.2);
    scene.add(ambientLight);

    const spotLight = new THREE.SpotLight(0xfff5dd, 2.5);
    spotLight.position.set(2, 6, 4);
    spotLight.angle = Math.PI / 4;
    spotLight.penumbra = 0.8;
    scene.add(spotLight);

    const tvGroup = new THREE.Group();
    scene.add(tvGroup);

    const init = async () => {
      try {
        renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true });
        await renderer.init();
      } catch {
        renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true, forceWebGL: true });
        await renderer.init();
      }

      if (isDisposed || !renderer) return;

      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      // 1. Load Real 3D TV Stack Model (tv-stack-flying-next_4.glb)
      try {
        const tvModel = await loadGLTF('/lettra-assets/models/compressed/tv-stack-flying-next_4.glb');
        tvModel.scale.setScalar(1.2);
        tvModel.position.set(0, -0.2, 0);
        tvGroup.add(tvModel);
      } catch (e) {
        console.warn('TV stack GLB load error:', e);
      }

      // 2. Lettra 3D Typography Onto The Center CRT Screen
      try {
        const { font, map } = await getLettraFont('display500');
        const wipeFx = wipe({ band: 0.3 });

        const textMesh = createText({
          font,
          map,
          text: "Now it's\nyour turn.",
          layout: { align: 'center', lineHeight: 1.05, maxWidth: 650 },
          geometry: { anchor: 'ink-center', scale: 0.0028 },
          material: {
            fill: '#74f29a', // Vintage cathode ray green phosphor
            effect: wipeFx,
          },
        });

        textMesh.mesh.position.set(0, 0.1, 0.45);
        tvGroup.add(textMesh.mesh);
        await textMesh.warmup(renderer, camera, scene);
        textMesh.uniforms.wipeIn.value = 1.0;
        textMeshRef.current = textMesh;
      } catch (e) {
        console.warn('Lettra TV text error:', e);
      }

      // 3. Render Loop
      const clock = new THREE.Clock();
      const animate = () => {
        if (isDisposed || !renderer) return;
        const elapsed = clock.getElapsedTime();

        // Subtle floating drift for the TV stack
        tvGroup.position.y = Math.sin(elapsed * 0.9) * 0.08;
        tvGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.05;
        tvGroup.rotation.x = Math.cos(elapsed * 0.7) * 0.03;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      animate();
    };

    init();

    const handleResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (textMeshRef.current) textMeshRef.current.dispose();
      if (renderer) renderer.dispose();
    };
  }, []);

  // Update text when user types using official setText()
  useEffect(() => {
    if (textMeshRef.current && textMeshRef.current.setText) {
      const displayText = typedText.trim() ? typedText : "Now it's\nyour turn.";
      try {
        textMeshRef.current.setText(displayText, {
          align: 'center',
          lineHeight: 1.05,
          maxWidth: 650,
        });
      } catch (e) {
        console.warn('setText error:', e);
      }
    }
  }, [typedText]);

  return (
    <section
      id="surfaces"
      onClick={focusTerminal}
      className="relative w-full min-h-screen bg-[#18160d] overflow-hidden flex flex-col justify-between select-none cursor-text"
    >
      {/* Hidden input for synchronized keyboard typing */}
      <input
        ref={inputRef}
        type="text"
        value={typedText}
        onChange={(e) => {
          setTypedText(e.target.value);
          playKeyClack();
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="Type on the television"
        className="sr-only"
      />

      {/* Vintage Damask Wallpaper Texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundColor: '#282516',
          backgroundImage: `
            radial-gradient(ellipse 32px 58px at 26px 38px, rgba(168, 152, 92, 0.28) 0 42%, transparent 45%),
            radial-gradient(ellipse 26px 46px at 64px 72px, rgba(132, 118, 66, 0.24) 0 42%, transparent 45%)
          `,
          backgroundSize: '86px 104px',
        }}
      />

      {/* Atmospheric Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle 750px at 50% 50%, rgba(255, 230, 180, 0.12) 0%, rgba(10, 9, 6, 0.85) 65%, #080705 100%)',
        }}
      />

      {/* 3D TV Stack Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Top Banner / Type Instructions */}
      <div className="relative z-20 w-full pt-20 px-8 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-mono tracking-widest text-amber-200/50 uppercase">
            Surface Mapping · Three.js WebGPU
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#fef3c7] font-normal tracking-tight">
            Surfaces
          </h2>
        </div>

        <div className="pointer-events-auto">
          <button
            onClick={focusTerminal}
            className={`px-4 py-2 rounded-full border text-[13px] font-mono transition-all duration-300 ${
              isFocused
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.3)]'
                : 'bg-black/40 border-white/15 text-neutral-300 hover:border-white/30'
            }`}
          >
            {isFocused ? '● Keyboard active · Type now' : 'Click to type on CRT'}
          </button>
        </div>
      </div>

      {/* Bottom Scene Switcher Cards */}
      <div className="relative z-20 w-full pb-10 px-8 flex flex-wrap items-center justify-center gap-4 pointer-events-auto">
        {[
          { id: 'walk-through', label: '1. Canopy', poster: '/lettra-assets/loops/posters/canopy.webp' },
          { id: 'perspective', label: '2. Leaves', poster: '/lettra-assets/loops/posters/leaves.webp' },
          { id: 'interaction', label: '3. Pond', poster: '/lettra-assets/loops/posters/pond.webp' },
          { id: 'rich-text', label: '4. Lost page', poster: '/lettra-assets/loops/posters/lost-paper.webp' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onJumpToSection(item.id)}
            className="group flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 hover:border-amber-400/50 transition-all duration-300 hover:scale-105"
          >
            <div
              className="w-7 h-7 rounded-md bg-cover bg-center border border-white/20"
              style={{ backgroundImage: `url(${item.poster})` }}
            />
            <span className="text-[12px] font-mono text-neutral-300 group-hover:text-amber-200 transition-colors">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
