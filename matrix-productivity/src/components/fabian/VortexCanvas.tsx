import React, { useEffect, useRef } from 'react';

interface VortexCanvasProps {
  /** Base RGB 0..1 tint of the swirling volumetric vortex (e.g. [0.64, 0.08, 0.14] crimson or [0.06, 0.56, 0.68] cyan) */
  vortexRgb?: [number, number, number];
  /** Vertical normalized center of the vortex eye (e.g. 0.5 in static view, synced to scroll in case study footer) */
  eyeOffsetY?: number;
  /** Disable heavy shader when potato mode or reduced motion is active */
  potatoMode?: boolean;
  className?: string;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_eyeY;
uniform vec3 u_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(1.0, u_res.y);

  // Vortex eye tracks scroll offset & subtle mouse lag
  vec2 center = vec2(0.5 + (u_mouse.x - 0.5) * 0.035, u_eyeY + (u_mouse.y - 0.5) * 0.03);
  vec2 d = (uv - center);
  d.x *= aspect;

  float dist = length(d);
  float angle = atan(d.y, d.x);

  // Swirling volumetric twist strongest near the eye
  float swirl = 2.6 / (dist + 0.35) - u_time * 0.16;
  float twistedAngle = angle + swirl;
  vec2 p = vec2(cos(twistedAngle), sin(twistedAngle)) * pow(dist, 0.72) * 2.4;

  float n1 = fbm(p - vec2(u_time * 0.09, u_time * 0.05));
  float n2 = fbm(p * 1.45 + vec2(n1 * 1.6, -u_time * 0.07));
  float neb = smoothstep(0.18, 0.92, n1 * 0.55 + n2 * 0.55);

  // Luminous radial glow at the vortex eye
  float eyeGlow = exp(-dist * 3.1) * 0.92;
  float ringFade = smoothstep(1.35, 0.08, dist);

  vec3 baseObsidian = vec3(0.031, 0.031, 0.039); // #08080a
  vec3 tint = u_color;
  vec3 hotCore = mix(tint, vec3(0.95, 0.96, 0.98), 0.55);

  vec3 col = baseObsidian;
  col += tint * neb * ringFade * 0.68;
  col += hotCore * eyeGlow * 0.55;

  // Fine orbiting atmospheric grain
  float g = (hash(gl_FragCoord.xy + fract(u_time * 12.0)) - 0.5) * 0.028;
  col += g;

  outColor = vec4(col, 1.0);
}`;

interface OrbitStreak {
  angle: number;
  radius: number;
  speed: number;
  length: number;
  alpha: number;
}

export const VortexCanvas: React.FC<VortexCanvasProps> = ({
  vortexRgb = [0.06, 0.56, 0.68],
  eyeOffsetY = 0.52,
  potatoMode = false,
  className = '',
}) => {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const streakCanvasRef = useRef<HTMLCanvasElement>(null);
  const targetColorRef = useRef<[number, number, number]>(vortexRgb);
  const currentColorRef = useRef<[number, number, number]>([...vortexRgb]);
  const targetEyeYRef = useRef<number>(eyeOffsetY);
  const currentEyeYRef = useRef<number>(eyeOffsetY);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  useEffect(() => {
    targetColorRef.current = vortexRgb;
  }, [vortexRgb]);

  useEffect(() => {
    targetEyeYRef.current = eyeOffsetY;
  }, [eyeOffsetY]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX / Math.max(1, window.innerWidth);
      mouseRef.current.y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const streakCanvas = streakCanvasRef.current;
    if (!glCanvas || !streakCanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      glCanvas.width = Math.floor(w * dpr * 0.75);
      glCanvas.height = Math.floor(h * dpr * 0.75);
      streakCanvas.width = Math.floor(w * dpr);
      streakCanvas.height = Math.floor(h * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    // Initialize orbiting wind streaks (always works smoothly on 2D layer)
    const streaks: OrbitStreak[] = Array.from({ length: potatoMode ? 10 : 34 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.14 + Math.random() * 0.72,
      speed: (0.06 + Math.random() * 0.12) * (Math.random() > 0.2 ? 1 : -1),
      length: 0.08 + Math.random() * 0.16,
      alpha: 0.12 + Math.random() * 0.34,
    }));

    // Attempt WebGL2 shader initialization
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;
    let uEyeY: WebGLUniformLocation | null = null;
    let uColor: WebGLUniformLocation | null = null;

    if (!potatoMode) {
      try {
        gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false });
        if (gl) {
          const compile = (type: number, src: string) => {
            const s = gl!.createShader(type);
            if (!s) return null;
            gl!.shaderSource(s, src);
            gl!.compileShader(s);
            if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
              gl!.deleteShader(s);
              return null;
            }
            return s;
          };
          const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
          const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
          if (vs && fs) {
            program = gl.createProgram();
            if (program) {
              gl.attachShader(program, vs);
              gl.attachShader(program, fs);
              gl.linkProgram(program);
              if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
                gl.useProgram(program);
                const buf = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferData(
                  gl.ARRAY_BUFFER,
                  new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
                  gl.STATIC_DRAW
                );
                const loc = gl.getAttribLocation(program, 'a_pos');
                gl.enableVertexAttribArray(loc);
                gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

                uTime = gl.getUniformLocation(program, 'u_time');
                uRes = gl.getUniformLocation(program, 'u_res');
                uMouse = gl.getUniformLocation(program, 'u_mouse');
                uEyeY = gl.getUniformLocation(program, 'u_eyeY');
                uColor = gl.getUniformLocation(program, 'u_color');
              } else {
                program = null;
              }
            }
          }
        }
      } catch {
        gl = null;
      }
    }

    const ctx2d = streakCanvas.getContext('2d');
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Smoothly interpolate color & scroll-linked vortex eye Y
      for (let i = 0; i < 3; i++) {
        currentColorRef.current[i] += (targetColorRef.current[i] - currentColorRef.current[i]) * 0.06;
      }
      currentEyeYRef.current += (targetEyeYRef.current - currentEyeYRef.current) * 0.1;

      if (gl && program) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
        gl.uniform1f(uEyeY, currentEyeYRef.current);
        gl.uniform3f(
          uColor,
          currentColorRef.current[0],
          currentColorRef.current[1],
          currentColorRef.current[2]
        );
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (ctx2d) {
        // Fallback Canvas2D obsidian vortex gradient when WebGL or Potato mode
        const w = glCanvas.width;
        const h = glCanvas.height;
        const gCtx = glCanvas.getContext('2d');
        if (gCtx) {
          const [r, g, b] = currentColorRef.current.map((c) => Math.round(c * 255));
          const cx = w * 0.5;
          const cy = h * (1 - currentEyeYRef.current);
          const grad = gCtx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.7);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.55)`);
          grad.addColorStop(0.45, `rgba(${Math.round(r * 0.35)}, ${Math.round(g * 0.35)}, ${Math.round(b * 0.35)}, 0.25)`);
          grad.addColorStop(1, '#08080a');
          gCtx.fillStyle = grad;
          gCtx.fillRect(0, 0, w, h);
        }
      }

      // Draw fine curved orbiting streak arcs in streakCanvas
      if (ctx2d && !potatoMode) {
        const w = streakCanvas.width;
        const h = streakCanvas.height;
        ctx2d.clearRect(0, 0, w, h);

        const cx = w * (0.5 + (mouseRef.current.x - 0.5) * 0.035);
        const cy = h * (1 - currentEyeYRef.current + (0.5 - mouseRef.current.y) * 0.03);
        const maxDim = Math.max(w, h);

        for (const s of streaks) {
          s.angle += s.speed * dt;
          const rPx = s.radius * maxDim * 0.65;
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, rPx, s.angle, s.angle + s.length);
          ctx2d.strokeStyle = `rgba(243, 243, 239, ${s.alpha * 0.55})`;
          ctx2d.lineWidth = 1.1 * dpr;
          ctx2d.stroke();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [potatoMode]);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#08080a] ${className}`} aria-hidden>
      <canvas ref={glCanvasRef} className="absolute inset-0 w-full h-full block" />
      <canvas ref={streakCanvasRef} className="absolute inset-0 w-full h-full block" />
      {/* Subtle perimeter vignette ensuring razor-sharp UI contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 75% at 50% 50%, transparent 30%, rgba(8, 8, 10, 0.72) 100%)',
        }}
      />
    </div>
  );
};
