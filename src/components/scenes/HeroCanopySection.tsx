import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, Check } from 'lucide-react';
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createText, wipe } from 'lettra/three';
import { getLettraFont, loadGLTF, loadTex } from '../../services/lettraLoader';
import { playKeyClack } from '../../services/lettraAudio';

interface HeroCanopySectionProps {
  onScrollDown: () => void;
}

export const HeroCanopySection: React.FC<HeroCanopySectionProps> = ({ onScrollDown }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [copiedHeroCmd, setCopiedHeroCmd] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    let rafId = 0;
    let renderer: WebGPURenderer | null = null;
    let textMesh: any = null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdce7f3); // Soft sky blue

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 7.5);

    // Warm ambient and sunlight for autumn atmosphere
    const ambientLight = new THREE.AmbientLight(0xfff6ea, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffeedd, 2.2);
    dirLight.position.set(5, 8, 4);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xbad4ea, 0.8);
    fillLight.position.set(-5, -2, -2);
    scene.add(fillLight);

    // Setup WebGPURenderer with WebGL2 fallback
    const initRenderer = async () => {
      try {
        renderer = new WebGPURenderer({
          canvas,
          antialias: true,
          alpha: true,
        });
        await renderer.init();
      } catch (err) {
        console.warn('WebGPU fallback to WebGL:', err);
        try {
          renderer = new WebGPURenderer({
            canvas,
            antialias: true,
            alpha: true,
            forceWebGL: true,
          });
          await renderer.init();
        } catch (e2) {
          console.error('Renderer init failed:', e2);
          return;
        }
      }

      if (isDisposed || !renderer) return;

      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      // 1. Add Cirrus Cloud Background Plane
      try {
        const cloudTex = await loadTex('/lettra-assets/textures/hero/hero-clouds-v2.webp');
        const bgGeo = new THREE.PlaneGeometry(24, 16);
        const bgMat = new THREE.MeshBasicMaterial({
          map: cloudTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        });
        const bgMesh = new THREE.Mesh(bgGeo, bgMat);
        bgMesh.position.set(0, 0, -4.5);
        scene.add(bgMesh);
      } catch (e) {
        console.warn('Cloud texture load error:', e);
      }

      // 2. Load 3D Tree Model (hero-tree.glb with Draco)
      try {
        const tree = await loadGLTF('/lettra-assets/models/hero-tree.glb');
        tree.scale.setScalar(1.4);
        tree.position.set(-1.6, -1.8, 1.2);
        tree.rotation.y = 0.35;
        scene.add(tree);
      } catch (e) {
        console.warn('Tree GLB load error:', e);
      }

      // 3. Load 3D Rocks Model (hero-rocks.glb)
      try {
        const rocks = await loadGLTF('/lettra-assets/models/hero-rocks.glb');
        rocks.scale.setScalar(1.2);
        rocks.position.set(-2.2, -2.6, 2.0);
        scene.add(rocks);
      } catch (e) {
        console.warn('Rocks GLB load error:', e);
      }

      // 4. Create Authentic Lettra 3D Typography
      try {
        const { font, map } = await getLettraFont('display500');
        const wipeFx = wipe({ band: 0.35 });

        textMesh = createText({
          font,
          map,
          text: 'Typography,\nunbound.',
          layout: {
            align: 'center',
            lineHeight: 1.05,
            maxWidth: 1200,
          },
          geometry: {
            anchor: 'ink-center',
            scale: 0.0035, // Em scale into 3D world units
          },
          material: {
            fill: '#ffffff',
            effect: wipeFx,
          },
        });

        // Place typography in 3D space: right behind the foreground tree branches
        textMesh.mesh.position.set(0.3, 0.45, -0.4);
        scene.add(textMesh.mesh);

        // Pre-warm the TSL shader pipeline
        await textMesh.warmup(renderer, camera, scene);

        // Initial wipe state
        textMesh.uniforms.wipeIn.value = 0.0;
        textMesh.uniforms.wipeOut.value = 0.0;
      } catch (e) {
        console.warn('Lettra 3D text creation error:', e);
      }

      // 5. Drifting 3D Falling Leaves
      const leafCount = 35;
      const leafGeo = new THREE.PlaneGeometry(0.28, 0.28);
      let leafMat: THREE.Material;
      try {
        const leafTex = await loadTex('/lettra-assets/textures/hero/falling-leaf.webp');
        leafMat = new THREE.MeshBasicMaterial({
          map: leafTex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
      } catch {
        leafMat = new THREE.MeshBasicMaterial({ color: 0xe85d04, side: THREE.DoubleSide });
      }

      const leavesGroup = new THREE.Group();
      const leafData: Array<{
        mesh: THREE.Mesh;
        speedY: number;
        speedX: number;
        rotSpeedX: number;
        rotSpeedY: number;
        rotSpeedZ: number;
        swingPhase: number;
      }> = [];

      for (let i = 0; i < leafCount; i++) {
        const mesh = new THREE.Mesh(leafGeo, leafMat);
        mesh.position.set(
          (Math.random() - 0.5) * 12,
          Math.random() * 8 - 2,
          (Math.random() - 0.5) * 6 + 1
        );
        mesh.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        mesh.scale.setScalar(0.7 + Math.random() * 0.8);
        leavesGroup.add(mesh);

        leafData.push({
          mesh,
          speedY: 0.008 + Math.random() * 0.014,
          speedX: -0.004 - Math.random() * 0.006,
          rotSpeedX: (Math.random() - 0.5) * 0.04,
          rotSpeedY: (Math.random() - 0.5) * 0.05,
          rotSpeedZ: (Math.random() - 0.5) * 0.03,
          swingPhase: Math.random() * Math.PI * 2,
        });
      }
      scene.add(leavesGroup);

      // Animation Render Loop
      let wipeProgress = 0;
      const clock = new THREE.Clock();

      const animate = () => {
        if (isDisposed || !renderer) return;
        const elapsed = clock.getElapsedTime();

        // Smooth camera mouse parallax
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

        camera.position.x = mouseRef.current.x * 0.9;
        camera.position.y = mouseRef.current.y * 0.6;
        camera.lookAt(0, 0.2, 0);

        // Smooth wipe-in transition for Lettra text
        if (textMesh && wipeProgress < 1.0) {
          wipeProgress = Math.min(1.0, wipeProgress + 0.015);
          textMesh.uniforms.wipeIn.value = wipeProgress;
        }

        // Gently float Lettra text on 3D breeze
        if (textMesh) {
          textMesh.mesh.position.y = 0.45 + Math.sin(elapsed * 1.2) * 0.04;
          textMesh.mesh.rotation.y = mouseRef.current.x * 0.06;
          textMesh.mesh.rotation.x = -mouseRef.current.y * 0.05;
        }

        // Animate drifting leaves
        leafData.forEach((leaf) => {
          leaf.mesh.position.y -= leaf.speedY;
          leaf.mesh.position.x += leaf.speedX + Math.sin(elapsed * 1.5 + leaf.swingPhase) * 0.003;
          leaf.mesh.rotation.x += leaf.rotSpeedX;
          leaf.mesh.rotation.y += leaf.rotSpeedY;
          leaf.mesh.rotation.z += leaf.rotSpeedZ;

          // Wrap around top
          if (leaf.mesh.position.y < -4) {
            leaf.mesh.position.y = 6;
            leaf.mesh.position.x = (Math.random() - 0.5) * 12 + 2;
          }
        });

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };

      animate();
    };

    initRenderer();

    // Resize Handler
    const handleResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Mouse Move Parallax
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
      if (textMesh) {
        textMesh.dispose();
      }
      if (renderer) {
        renderer.dispose();
      }
    };
  }, []);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText('npx skills add joyco-studio/lettra');
    setCopiedHeroCmd(true);
    playKeyClack();
    setTimeout(() => setCopiedHeroCmd(false), 2200);
  };

  return (
    <section
      id="walk-through"
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden select-none bg-[#dce7f3]"
      style={{ minHeight: '680px' }}
    >
      {/* 3D WebGPU Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block cursor-grab active:cursor-grabbing"
      />

      {/* Top Right: Agent Skill Install Command Pill */}
      <div className="absolute top-24 right-6 sm:right-10 z-20 pointer-events-auto">
        <button
          onClick={handleCopy}
          className="group flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#18181b]/80 hover:bg-[#18181b] backdrop-blur-md text-[#f4f4f5] border border-white/10 shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="text-[12px] font-mono tracking-tight text-[#d4d4d8] select-all">
            npx skills add joyco-studio/lettra
          </span>
          <span className="p-1 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors">
            {copiedHeroCmd ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-neutral-300" />
            )}
          </span>
        </button>
      </div>

      {/* Bottom Center: Scroll Down Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          onClick={onScrollDown}
          className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 hover:bg-white/90 backdrop-blur-md text-[#27272a] border border-white/60 shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <span className="text-[13px] font-medium tracking-wide">Scroll down</span>
          <ChevronDown className="w-4 h-4 text-neutral-600 group-hover:translate-y-0.5 transition-transform duration-200" />
        </button>
      </div>
    </section>
  );
};
