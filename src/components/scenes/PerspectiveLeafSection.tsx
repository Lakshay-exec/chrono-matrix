import React, { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createText, wipe } from 'lettra/three';
import { getLettraFont, loadTex } from '../../services/lettraLoader';

interface PerspectiveLeafSectionProps {
  onOpenDrawer: () => void;
}

export const PerspectiveLeafSection: React.FC<PerspectiveLeafSectionProps> = ({ onOpenDrawer }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isDown: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    let rafId = 0;
    let renderer: WebGPURenderer | null = null;
    let textMesh1: any = null;
    let textMesh2: any = null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e8bf7); // Vibrant cobalt sky

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 7.2);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5ea, 2.0);
    dirLight.position.set(6, 6, 6);
    scene.add(dirLight);

    const leafGroup = new THREE.Group();
    scene.add(leafGroup);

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

      // 1. Add Curved 3D Leaf Mesh
      try {
        const leafTex = await loadTex('/lettra-assets/textures/hero/falling-leaf.webp');
        const leafGeo = new THREE.PlaneGeometry(4.8, 4.8, 24, 24);
        
        // Curve leaf subtly in 3D along spine and edges
        const pos = leafGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const zCurvature = -Math.sin((x / 2.4) * Math.PI * 0.5) * 0.45 + (y * y * 0.04);
          pos.setZ(i, zCurvature);
        }
        leafGeo.computeVertexNormals();

        const leafMat = new THREE.MeshStandardMaterial({
          map: leafTex,
          transparent: true,
          side: THREE.DoubleSide,
          roughness: 0.4,
          metalness: 0.1,
        });

        const leafMesh = new THREE.Mesh(leafGeo, leafMat);
        leafMesh.position.set(0, 0, 0);
        leafGroup.add(leafMesh);
      } catch (e) {
        console.warn('Leaf texture error:', e);
      }

      // 2. Add Lettra MSDF 3D Typography Onto The Leaf
      try {
        const { font, map } = await getLettraFont('display500');

        // Headline
        textMesh1 = createText({
          font,
          map,
          text: 'From every angle',
          layout: { align: 'center', maxWidth: 800 },
          geometry: { anchor: 'ink-center', scale: 0.0036 },
          material: {
            fill: '#ffffff',
            effect: wipe({ band: 0.25 }),
          },
        });
        textMesh1.mesh.position.set(0, 0.45, 0.15);
        leafGroup.add(textMesh1.mesh);
        await textMesh1.warmup(renderer, camera, scene);
        textMesh1.uniforms.wipeIn.value = 1.0;

        // Subtitle
        const { font: subFont, map: subMap } = await getLettraFont('italic400');
        textMesh2 = createText({
          font: subFont,
          map: subMap,
          text: 'Turn it in space. See how the letters hold.',
          layout: { align: 'center', maxWidth: 750 },
          geometry: { anchor: 'ink-center', scale: 0.0022 },
          material: {
            fill: '#ffe5b4',
            effect: wipe({ band: 0.25 }),
          },
        });
        textMesh2.mesh.position.set(0, -0.4, 0.18);
        leafGroup.add(textMesh2.mesh);
        await textMesh2.warmup(renderer, camera, scene);
        textMesh2.uniforms.wipeIn.value = 1.0;
      } catch (e) {
        console.warn('Lettra perspective text error:', e);
      }

      // 3. Render Loop
      const clock = new THREE.Clock();
      const animate = () => {
        if (isDisposed || !renderer) return;
        const elapsed = clock.getElapsedTime();

        // Target rotation from mouse
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.06;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.06;

        // Natural organic leaf drift + interactive mouse tilt
        leafGroup.rotation.x = -mouseRef.current.y * 0.8 + Math.sin(elapsed * 0.8) * 0.08 + 0.1;
        leafGroup.rotation.y = mouseRef.current.x * 0.95 + Math.cos(elapsed * 0.6) * 0.12 - 0.2;
        leafGroup.rotation.z = mouseRef.current.x * -0.25 + Math.sin(elapsed * 0.4) * 0.05;

        leafGroup.position.y = Math.sin(elapsed * 1.1) * 0.15;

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
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.targetX = nx;
      mouseRef.current.targetY = ny;
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (textMesh1) textMesh1.dispose();
      if (textMesh2) textMesh2.dispose();
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <section
      id="perspective"
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden select-none bg-gradient-to-b from-[#0077ea] via-[#0d96f7] to-[#85ccff]"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Floating Read More Pill */}
      <div className="absolute bottom-10 left-10 z-20 pointer-events-auto">
        <button
          onClick={onOpenDrawer}
          className="group flex items-center gap-3 px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md text-white border border-white/30 shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
            <Plus className="w-3.5 h-3.5 text-white" />
          </span>
          <span className="text-[13px] font-medium tracking-wide">Read more</span>
        </button>
      </div>

      {/* Subtle Bottom Instruction */}
      <div className="absolute bottom-10 right-10 z-20 pointer-events-none text-white/70 text-[12px] font-mono tracking-wider uppercase">
        Move pointer to inspect perspective
      </div>
    </section>
  );
};
