import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Persistent full-viewport 3D particle starfield.
 * Runs behind the entire site with fixed positioning.
 * Reacts subtly to mouse movement for depth parallax.
 */
export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    // Setup
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // ─── Particle System ───────────────────────────────
    const PARTICLE_COUNT = 2800;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const alphas = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      // Distribute in a large box
      positions[i3]     = (Math.random() - 0.5) * 30;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 25 - 2;

      sizes[i] = Math.random() * 3.5 + 0.5;
      alphas[i] = Math.random() * 0.6 + 0.1;
      speeds[i] = Math.random() * 0.3 + 0.05;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const vertexShader = `
      attribute float aSize;
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (200.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `;

    const fragmentShader = `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.15, d) * vAlpha;
        gl_FragColor = vec4(0.75, 0.85, 0.95, alpha);
      }
    `;

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // ─── Nebula Glow Sprites ───────────────────────────
    const nebulaColors = [
      new THREE.Color(0x00e5ff).multiplyScalar(0.08),
      new THREE.Color(0xa855f7).multiplyScalar(0.05),
      new THREE.Color(0xf59e0b).multiplyScalar(0.04),
    ];

    nebulaColors.forEach((color, i) => {
      const spriteMat = new THREE.SpriteMaterial({
        color,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(18 + i * 4, 12 + i * 3, 1);
      sprite.position.set(
        (i - 1) * 6,
        (i % 2 === 0 ? 1 : -1) * 3,
        -12 - i * 2
      );
      scene.add(sprite);
    });

    // ─── Animation Loop ────────────────────────────────
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;

      const elapsed = clock.getElapsedTime();
      const posArr = geo.attributes.position.array as Float32Array;

      // Drift particles slowly
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        posArr[i3]     += Math.sin(elapsed * speeds[i] + i) * 0.001;
        posArr[i3 + 1] += Math.cos(elapsed * speeds[i] * 0.7 + i * 0.5) * 0.0008;

        // Wrap around
        if (posArr[i3] > 15) posArr[i3] = -15;
        if (posArr[i3] < -15) posArr[i3] = 15;
        if (posArr[i3 + 1] > 10) posArr[i3 + 1] = -10;
        if (posArr[i3 + 1] < -10) posArr[i3 + 1] = 10;
      }
      geo.attributes.position.needsUpdate = true;

      // Smooth mouse parallax
      mouse.x += (mouse.tx - mouse.x) * 0.03;
      mouse.y += (mouse.ty - mouse.y) * 0.03;

      camera.position.x = mouse.x * 0.6;
      camera.position.y = mouse.y * 0.4;
      camera.lookAt(0, 0, 0);

      // Slow scene rotation for life
      points.rotation.y = elapsed * 0.012;
      points.rotation.x = Math.sin(elapsed * 0.08) * 0.03;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    // ─── Event Handlers ────────────────────────────────
    const onResize = () => {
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
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
}
