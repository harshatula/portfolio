import React, { useEffect, useRef } from "react";

interface CanvasSceneProps {
  activeStepIndex: number;
  scrollYRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  cameraRef: React.MutableRefObject<{ x: number; y: number; yaw: number; pitch: number }>;
}

const STAR_COUNT = 80;
const SPARK_COUNT = 32;
const WAVE_POINTS_COUNT = 44;
const SECTION_COUNT = 9;
const MAX_HELIX_ROWS = 140;

export default function CanvasScene({
  activeStepIndex,
  scrollYRef,
  scrollVelocityRef,
  scrollContainerRef,
  cameraRef,
}: CanvasSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ width: 1280, height: 800, totalScrollable: 5600 });

  const activeStepRef = useRef(activeStepIndex);
  useEffect(() => {
    activeStepRef.current = activeStepIndex;
  }, [activeStepIndex]);

  const mouseRef = useRef({ x: -1000, y: -1000, vx: 0, vy: 0, lastX: 0, lastY: 0 });
  const rotationAngleRef = useRef(0);
  const globalYOffsetRef = useRef(0);

  // Pre-allocated typed buffers (ZERO heap allocations per frame)
  const starsRef = useRef<{ x: Float32Array; y: Float32Array; z: Float32Array; s: Float32Array; b: Uint8Array } | null>(null);
  const sparksRef = useRef<{ x: Float32Array; y: Float32Array; z: Float32Array; vx: Float32Array; vy: Float32Array; s: Float32Array; life: Float32Array } | null>(null);
  const waveYRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const waveVyRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const waveXRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const waveTargetYRef = useRef(766);
  const leftOffRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const rightOffRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const backDotXRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));
  const backDotYRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));
  const backDotRRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));
  const frontDotXRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));
  const frontDotYRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));
  const frontDotRRef = useRef<Float32Array>(new Float32Array(MAX_HELIX_ROWS));

  const waterGradRef = useRef<CanvasGradient | null>(null);
  const ridgeGradsRef = useRef<Record<string, CanvasGradient>>({});

  useEffect(() => {
    const sx = new Float32Array(STAR_COUNT);
    const sy = new Float32Array(STAR_COUNT);
    const sz = new Float32Array(STAR_COUNT);
    const ss = new Float32Array(STAR_COUNT);
    const sb = new Uint8Array(STAR_COUNT);
    for (let i = 0; i < STAR_COUNT; i++) {
      sx[i] = (Math.random() - 0.5) * 800;
      sy[i] = (Math.random() - 0.5) * 1200;
      sz[i] = Math.random() * 800 - 400;
      ss[i] = Math.random() * 1.4 + 0.8;
      sb[i] = Math.random() > 0.78 ? 1 : 0;
    }
    starsRef.current = { x: sx, y: sy, z: sz, s: ss, b: sb };

    const px = new Float32Array(SPARK_COUNT);
    const py = new Float32Array(SPARK_COUNT);
    const pz = new Float32Array(SPARK_COUNT);
    const pvx = new Float32Array(SPARK_COUNT);
    const pvy = new Float32Array(SPARK_COUNT);
    const ps = new Float32Array(SPARK_COUNT);
    const pl = new Float32Array(SPARK_COUNT);
    for (let i = 0; i < SPARK_COUNT; i++) {
      px[i] = (Math.random() - 0.5) * 600;
      py[i] = Math.random() * 800;
      pz[i] = Math.random() * 600 - 300;
      pvx[i] = (Math.random() - 0.5) * 24;
      pvy[i] = -Math.random() * 52 - 18;
      ps[i] = Math.random() * 1.5 + 0.9;
      pl[i] = Math.random() * 3.5 + 1.8;
    }
    sparksRef.current = { x: px, y: py, z: pz, vx: pvx, vy: pvy, s: ps, life: pl };
  }, []);

  // Gentle ripple on section change
  const lastStepIndexRef = useRef(-1);
  useEffect(() => {
    if (activeStepIndex === lastStepIndexRef.current) return;
    lastStepIndexRef.current = activeStepIndex;
    const vy = waveVyRef.current;
    for (let k = 0; k < 10; k++) {
      const idx = Math.floor(Math.random() * WAVE_POINTS_COUNT);
      vy[idx] += Math.random() * 80 + 35;
    }
  }, [activeStepIndex]);

  useEffect(() => {
    const updateSize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      // 1x ambient canvas keeps frame cost tiny while DOM text stays razor-sharp at native DPR
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);

      const sc = scrollContainerRef.current;
      const totalScrollable = sc ? Math.max(1000, sc.scrollHeight - sc.clientHeight) : height * 8;
      sizeRef.current = { width, height, totalScrollable };

      const targetY = height - 34;
      waveTargetYRef.current = targetY;
      const step = width / (WAVE_POINTS_COUNT - 1);
      const wx = waveXRef.current;
      const wy = waveYRef.current;
      for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
        wx[i] = i * step;
        if (wy[i] === 0) wy[i] = targetY;
      }

      const ctx = canvas.getContext("2d");
      if (ctx) {
        const wg = ctx.createLinearGradient(0, height - 68, 0, height);
        wg.addColorStop(0, "rgba(10, 31, 85, 0.34)");
        wg.addColorStop(0.5, "rgba(4, 18, 56, 0.72)");
        wg.addColorStop(1, "rgba(4, 4, 4, 0.96)");
        waterGradRef.current = wg;

        const makeRidge = (rgb: string, lightRgb: string) => {
          const rg = ctx.createLinearGradient(0, 0, width, 0);
          rg.addColorStop(0, `rgba(${rgb}, 0.14)`);
          rg.addColorStop(0.5, `rgba(${lightRgb}, 0.72)`);
          rg.addColorStop(1, `rgba(${rgb}, 0.14)`);
          return rg;
        };
        ridgeGradsRef.current = {
          ally: makeRidge("6, 182, 212", "34, 211, 238"),
          emerald: makeRidge("16, 185, 129", "52, 211, 153"),
          blue: makeRidge("59, 130, 246", "96, 165, 250"),
        };
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", updateSize, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [scrollContainerRef]);

  // Ultra-light transparent canvas loop (zero bg blit, zero per-frame allocations)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let frameTime = 0;

    const focalLength = 320;
    const helixRadius = 110;
    const helixPitch = 0.007;
    const helixStep = 10;

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      frameTime += dt;

      const { width, height, totalScrollable } = sizeRef.current;
      const stepIdx = activeStepRef.current;
      const themeKey = stepIdx === 4 ? "ally" : stepIdx === 5 ? "emerald" : "blue";
      const accentRgb = themeKey === "ally" ? "6, 182, 212" : themeKey === "emerald" ? "16, 185, 129" : "59, 130, 246";
      const accentLightRgb = themeKey === "ally" ? "34, 211, 238" : themeKey === "emerald" ? "52, 211, 153" : "96, 165, 250";

      ctx.clearRect(0, 0, width, height);

      const cam = cameraRef.current;
      const scrollRatio = scrollYRef.current / (totalScrollable || 1000);
      const targetAngle = scrollRatio * Math.PI * 4 + cam.yaw * 2.2;
      const lerp = 1 - Math.exp(-10 * dt);
      rotationAngleRef.current += (targetAngle - rotationAngleRef.current) * lerp;
      globalYOffsetRef.current += (-scrollRatio * 800 - cam.y * 40 - globalYOffsetRef.current) * lerp;

      const centerX = width * 0.5 - cam.x * 38;
      const centerY = height * 0.5 - 80 - cam.y * 20;

      // Central vertical line
      ctx.strokeStyle = "rgba(59, 130, 246, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX, 50);
      ctx.lineTo(centerX, height - 74);
      ctx.stroke();

      // Stars
      const stars = starsRef.current;
      if (stars) {
        const starCos = Math.cos(rotationAngleRef.current * 0.3);
        const starSin = Math.sin(rotationAngleRef.current * 0.3);
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        for (let i = 0; i < STAR_COUNT; i++) {
          if (stars.b[i]) continue;
          const rx = stars.x[i] * starCos - stars.z[i] * starSin;
          const rz = stars.x[i] * starSin + stars.z[i] * starCos;
          const scale = focalLength / (focalLength + rz + 400);
          if (scale < 0) continue;
          const px = centerX + rx * scale;
          const py = centerY + (stars.y[i] + globalYOffsetRef.current * 0.4) * scale;
          if (px < 0 || px > width || py < 0 || py > height - 42) continue;
          const sz = stars.s[i] * scale * 1.4;
          ctx.fillRect(px, py, sz, sz);
        }
        ctx.fillStyle = `rgba(${accentRgb}, 0.4)`;
        for (let i = 0; i < STAR_COUNT; i++) {
          if (!stars.b[i]) continue;
          const rx = stars.x[i] * starCos - stars.z[i] * starSin;
          const rz = stars.x[i] * starSin + stars.z[i] * starCos;
          const scale = focalLength / (focalLength + rz + 400);
          if (scale < 0) continue;
          const px = centerX + rx * scale;
          const py = centerY + (stars.y[i] + globalYOffsetRef.current * 0.4) * scale;
          if (px < 0 || px > width || py < 0 || py > height - 42) continue;
          const sz = stars.s[i] * scale * 1.6;
          ctx.fillRect(px, py, sz, sz);
        }
      }

      // Sparks
      const sparks = sparksRef.current;
      if (sparks) {
        const sc = Math.cos(rotationAngleRef.current * 0.12);
        const ss = Math.sin(rotationAngleRef.current * 0.12);
        ctx.fillStyle = `rgba(${accentLightRgb}, 0.28)`;
        for (let i = 0; i < SPARK_COUNT; i++) {
          sparks.x[i] += sparks.vx[i] * dt;
          sparks.y[i] += sparks.vy[i] * dt;
          sparks.life[i] -= dt;
          if (sparks.life[i] <= 0 || sparks.y[i] < -40) {
            sparks.x[i] = (Math.random() - 0.5) * 600;
            sparks.y[i] = height + 16;
            sparks.life[i] = Math.random() * 3.5 + 1.8;
          }
          const rx = sparks.x[i] * sc - sparks.z[i] * ss;
          const rz = sparks.x[i] * ss + sparks.z[i] * sc;
          const scale = focalLength / (focalLength + rz + 300);
          if (scale < 0) continue;
          const px = centerX + rx * scale;
          const py = sparks.y[i] + globalYOffsetRef.current * 0.28;
          if (px < 0 || px > width || py < 0 || py > height - 42) continue;
          const sz = sparks.s[i] * scale * 1.5;
          ctx.fillRect(px, py, sz, sz);
        }
      }

      // Depth-sorted double helix using pre-allocated typed arrays
      const helixStartY = 40;
      const helixEndY = height - 72;
      const helixYaw = rotationAngleRef.current * 1.3 + cam.yaw * 1.6;
      const tiltShift = cam.y * 12;
      const bdx = backDotXRef.current;
      const bdy = backDotYRef.current;
      const bdr = backDotRRef.current;
      const fdx = frontDotXRef.current;
      const fdy = frontDotYRef.current;
      const fdr = frontDotRRef.current;
      let dotCount = 0;

      ctx.strokeStyle = `rgba(${accentRgb}, 0.11)`;
      ctx.beginPath();
      for (let y = helixStartY; y < helixEndY && dotCount < MAX_HELIX_ROWS; y += helixStep) {
        const baseAngle = helixYaw + y * helixPitch;
        const radius = helixRadius + Math.sin(frameTime * 1.1 + y * 0.004) * 4;
        const z1 = Math.sin(baseAngle) * radius;
        const s1 = focalLength / (focalLength + z1 + 180);
        const s2 = focalLength / (focalLength - z1 + 180);
        if (s1 < 0 || s2 < 0) continue;

        const px1 = centerX + Math.cos(baseAngle) * radius * s1;
        const px2 = centerX - Math.cos(baseAngle) * radius * s2;
        const py = y + tiltShift * ((y - height * 0.5) / height);

        if ((dotCount & 1) === 0) {
          ctx.moveTo(px1, py);
          ctx.lineTo(px2, py);
        }

        if (z1 >= 0) {
          bdx[dotCount] = px1; bdy[dotCount] = py; bdr[dotCount] = 1.9 * s1;
          fdx[dotCount] = px2; fdy[dotCount] = py; fdr[dotCount] = 2.5 * s2;
        } else {
          bdx[dotCount] = px2; bdy[dotCount] = py; bdr[dotCount] = 1.9 * s2;
          fdx[dotCount] = px1; fdy[dotCount] = py; fdr[dotCount] = 2.5 * s1;
        }
        dotCount++;
      }
      ctx.stroke();

      ctx.fillStyle = `rgba(${accentRgb}, 0.18)`;
      for (let i = 0; i < dotCount; i++) {
        const r = bdr[i];
        ctx.fillRect(bdx[i] - r * 0.5, bdy[i] - r * 0.5, r, r);
      }
      ctx.fillStyle = `rgba(${accentLightRgb}, 0.42)`;
      for (let i = 0; i < dotCount; i++) {
        const r = fdr[i];
        ctx.fillRect(fdx[i] - r * 0.5, fdy[i] - r * 0.5, r, r);
      }

      // Section orbit rings
      for (let i = 0; i < SECTION_COUNT; i++) {
        const isActive = stepIdx === i;
        const opacity = Math.max(0.02, 1 - Math.abs(i - stepIdx) * 0.42);
        const py = 82 + i * 50 + globalYOffsetRef.current * 0.14;
        if (py < -20 || py > height - 40) continue;
        const rx = isActive ? 132 : 112;
        ctx.strokeStyle = `rgba(${accentRgb}, ${(opacity * (isActive ? 0.22 : 0.08)).toFixed(3)})`;
        ctx.lineWidth = isActive ? 1.4 : 0.75;
        ctx.beginPath();
        ctx.ellipse(centerX, py, rx, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Bottom spring wave
      const wx = waveXRef.current;
      const wy = waveYRef.current;
      const wvy = waveVyRef.current;
      const targetY = waveTargetYRef.current;
      const scrollVel = scrollVelocityRef.current;
      if (scrollVel > 80) {
        const idx = Math.floor(Math.random() * WAVE_POINTS_COUNT);
        wvy[idx] += Math.min(180, scrollVel * 0.05);
      }
      const mouse = mouseRef.current;
      if (mouse.x > -500 && mouse.y > height - 110) {
        const tIdx = Math.max(0, Math.min(WAVE_POINTS_COUNT - 1, Math.floor((mouse.x / width) * (WAVE_POINTS_COUNT - 1))));
        const speed = Math.min(200, Math.hypot(mouse.vx, mouse.vy) * 10 + 24);
        for (let off = -3; off <= 3; off++) {
          const idx = tIdx + off;
          if (idx >= 0 && idx < WAVE_POINTS_COUNT) {
            wvy[idx] += Math.sin(frameTime * 4) * speed * (1 - Math.abs(off) * 0.25) * dt * 4;
          }
        }
      }

      for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
        wvy[i] += (-16 * (wy[i] - targetY) - 4.6 * wvy[i]) * dt;
        wy[i] += wvy[i] * dt;
      }
      const lo = leftOffRef.current;
      const ro = rightOffRef.current;
      for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
          if (i > 0) lo[i] = 0.025 * (wy[i] - wy[i - 1]);
          if (i < WAVE_POINTS_COUNT - 1) ro[i] = 0.025 * (wy[i] - wy[i + 1]);
        }
        for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
          if (i > 0) wy[i - 1] += lo[i];
          if (i < WAVE_POINTS_COUNT - 1) wy[i + 1] += ro[i];
        }
      }

      if (waterGradRef.current) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(wx[0], wy[0]);
        for (let i = 0; i < WAVE_POINTS_COUNT - 1; i++) {
          ctx.quadraticCurveTo(wx[i], wy[i], (wx[i] + wx[i + 1]) * 0.5, (wy[i] + wy[i + 1]) * 0.5);
        }
        ctx.lineTo(wx[WAVE_POINTS_COUNT - 1], wy[WAVE_POINTS_COUNT - 1]);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = waterGradRef.current;
        ctx.fill();
      }

      const ridgeGrad = ridgeGradsRef.current[themeKey];
      if (ridgeGrad) {
        ctx.beginPath();
        ctx.moveTo(wx[0], wy[0]);
        for (let i = 0; i < WAVE_POINTS_COUNT - 1; i++) {
          ctx.quadraticCurveTo(wx[i], wy[i], (wx[i] + wx[i + 1]) * 0.5, (wy[i] + wy[i + 1]) * 0.5);
        }
        ctx.lineTo(wx[WAVE_POINTS_COUNT - 1], wy[WAVE_POINTS_COUNT - 1]);
        ctx.strokeStyle = ridgeGrad;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [scrollYRef, scrollVelocityRef, cameraRef]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const m = mouseRef.current;
      m.vx = e.clientX - m.lastX;
      m.vy = e.clientY - m.lastY;
      m.lastX = e.clientX;
      m.lastY = e.clientY;
      m.x = e.clientX;
      m.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none z-0 select-none">
      <canvas ref={canvasRef} className="w-full h-full pointer-events-none block" />
    </div>
  );
}
