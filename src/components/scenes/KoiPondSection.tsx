import React, { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createText, scramble, composeEffects, wipe } from 'lettra/three';
import { getLettraFont, loadGLTF, loadTex } from '../../services/lettraLoader';
import { playWaterDrop } from '../../services/lettraAudio';

interface KoiPondSectionProps {
  onOpenDrawer: () => void;
}

export const KoiPondSection: React.FC<KoiPondSectionProps> = ({ onOpenDrawer }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, worldX: 0, worldY: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    let rafId = 0;
    let renderer: WebGPURenderer | null = null;
    let textMesh: any = null;
    let scrambleFx: any = null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a261f); // Deep emerald pond

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 7.5);

    const ambientLight = new THREE.AmbientLight(0x75d5b7, 1.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xdcf8ec, 2.4);
    sunLight.position.set(4, 6, 5);
    scene.add(sunLight);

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

      // 1. Water Bed / Caustics Texture Plane
      try {
        const voronoiTex = await loadTex('/lettra-assets/textures/compressed/voronoi-tiled.webp');
        voronoiTex.wrapS = THREE.RepeatWrapping;
        voronoiTex.wrapT = THREE.RepeatWrapping;
        voronoiTex.repeat.set(3, 2);

        const pondBedGeo = new THREE.PlaneGeometry(16, 12);
        const pondBedMat = new THREE.MeshBasicMaterial({
          map: voronoiTex,
          color: 0x073229,
          transparent: true,
          opacity: 0.6,
        });
        const pondBedMesh = new THREE.Mesh(pondBedGeo, pondBedMat);
        pondBedMesh.position.set(0, 0, -2.5);
        scene.add(pondBedMesh);
      } catch (e) {
        console.warn('Caustics texture error:', e);
      }

      // 2. Lettra MSDF 3D Typography Deep In The Pond
      try {
        const { font, map } = await getLettraFont('display500');

        scrambleFx = scramble({
          font,
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?',
        });

        const wipeFx = wipe({ band: 0.3 });

        textMesh = createText({
          font,
          map,
          text: 'Make it\nrespond.',
          layout: { align: 'center', lineHeight: 1.05, maxWidth: 900 },
          geometry: { anchor: 'ink-center', scale: 0.0042 },
          material: {
            fill: '#4eedc5', // Glowing turquoise aqua
            effect: composeEffects(wipeFx, scrambleFx),
          },
        });

        textMesh.mesh.position.set(-0.2, 0.2, -1.2);
        scene.add(textMesh.mesh);
        await textMesh.warmup(renderer, camera, scene);
        textMesh.uniforms.wipeIn.value = 1.0;
        textMesh.uniforms.scramble.value = 0.0;
      } catch (e) {
        console.warn('Lettra pond text error:', e);
      }

      // 3. 3D Swimming Koi Fish Model
      let koiMesh: THREE.Group | null = null;
      try {
        koiMesh = await loadGLTF('/lettra-assets/models/koi.glb');
        koiMesh.scale.setScalar(0.42);
        koiMesh.position.set(1.5, -0.6, 0.4);
        scene.add(koiMesh);
      } catch (e) {
        console.warn('Koi GLB error:', e);
      }

      // 4. Floating Water Lilies & Flowers
      try {
        const flowerTex = await loadTex('/lettra-assets/textures/hero/pond-flowers.webp');
        const lilyGeo = new THREE.PlaneGeometry(1.2, 1.2);
        const lilyMat = new THREE.MeshBasicMaterial({
          map: flowerTex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });

        const lily1 = new THREE.Mesh(lilyGeo, lilyMat);
        lily1.position.set(2.8, 1.6, 0.8);
        lily1.rotation.z = 0.4;
        scene.add(lily1);

        const lily2 = new THREE.Mesh(lilyGeo, lilyMat);
        lily2.position.set(-3.2, -1.8, 0.6);
        lily2.rotation.z = -1.2;
        lily2.scale.setScalar(0.85);
        scene.add(lily2);
      } catch (e) {
        console.warn('Pond flowers texture error:', e);
      }

      // Render Loop
      const clock = new THREE.Clock();
      let currentScramble = 0;

      const animate = () => {
        if (isDisposed || !renderer) return;
        const elapsed = clock.getElapsedTime();

        // Animate Swimming Koi on Spline Path with body wiggle
        if (koiMesh) {
          const koiAngle = elapsed * 0.45;
          const rx = 2.4;
          const ry = 1.6;
          const kx = Math.cos(koiAngle) * rx;
          const ky = Math.sin(koiAngle * 2) * (ry * 0.5) - 0.2;
          const kz = Math.sin(koiAngle) * 0.8;

          koiMesh.position.set(kx, ky, kz);

          // Compute forward heading
          const nextAngle = koiAngle + 0.05;
          const nx = Math.cos(nextAngle) * rx;
          const ny = Math.sin(nextAngle * 2) * (ry * 0.5) - 0.2;
          const heading = Math.atan2(ny - ky, nx - kx);

          koiMesh.rotation.y = -heading + Math.PI / 2;
          koiMesh.rotation.z = Math.sin(elapsed * 4.5) * 0.12; // Natural swim wiggle
        }

        // Pointer Proximity Text Scrambling
        if (textMesh && textMesh.uniforms && textMesh.uniforms.scramble) {
          const dx = pointerRef.current.worldX - textMesh.mesh.position.x;
          const dy = pointerRef.current.worldY - textMesh.mesh.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Scramble activates when pointer is within 2.5 units
          const targetScramble = pointerRef.current.active && dist < 2.5 ? Math.max(0, 1.0 - dist / 2.5) : 0;
          currentScramble += (targetScramble - currentScramble) * 0.1;
          textMesh.uniforms.scramble.value = currentScramble;

          // Water ripple sway on the text
          textMesh.mesh.position.y = 0.2 + Math.sin(elapsed * 1.5) * 0.04;
        }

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

    const handleMouseMove = (e: MouseEvent) => {
      pointerRef.current.active = true;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      // Convert normalized screen pos to approximate world pos at z = -1.2
      pointerRef.current.worldX = nx * 3.5;
      pointerRef.current.worldY = ny * 2.5;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener('mouseleave', handlePointerLeave);

    const handleClick = () => {
      playWaterDrop();
    };
    window.addEventListener('click', handleClick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('click', handleClick);
      if (textMesh) textMesh.dispose();
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <section
      id="interaction"
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden select-none bg-[#0a261f]"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block cursor-pointer" />

      {/* Floating Read More Pill */}
      <div className="absolute bottom-10 left-10 z-20 pointer-events-auto">
        <button
          onClick={onOpenDrawer}
          className="group flex items-center gap-3 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-[#dcf8ec] border border-white/20 shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
            <Plus className="w-3.5 h-3.5 text-[#dcf8ec]" />
          </span>
          <span className="text-[13px] font-medium tracking-wide">Read more</span>
        </button>
      </div>

      {/* Interactive Helper Cue */}
      <div className="absolute bottom-10 right-10 z-20 pointer-events-none text-emerald-300/60 text-[12px] font-mono tracking-wider uppercase">
        Move pointer over water to scramble text
      </div>
    </section>
  );
};
