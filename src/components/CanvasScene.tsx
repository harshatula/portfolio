import React, { useEffect, useRef } from "react";

interface CanvasSceneProps {
  activeStepIndex: number;
  scrollYRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  cameraRef: React.MutableRefObject<{ x: number; y: number; yaw: number; pitch: number }>;
}

class BackgroundStar {
  x: number;
  baseY: number;
  z: number;
  size: number;
  isBlue: boolean;

  constructor() {
    this.x = (Math.random() - 0.5) * 800;
    this.baseY = (Math.random() - 0.5) * 1200;
    this.z = Math.random() * 800 - 400;
    this.size = Math.random() * 1.4 + 0.7;
    this.isBlue = Math.random() > 0.78;
  }
}

class SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  isBlue: boolean;

  constructor(x: number, y: number, intensity: number) {
    this.x = x;
    this.y = y;
    this.vy = -Math.random() * intensity * 120 - 70;
    this.vx = (Math.random() - 0.5) * intensity * 75;
    this.alpha = 0.8;
    this.size = Math.random() * 2 + 1;
    this.isBlue = Math.random() > 0.55;
  }

  update(dt: number) {
    this.vy += 420 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= Math.exp(-1.4 * dt);
    this.alpha -= 0.78 * dt;
    return this.alpha > 0.03;
  }
}

class FloatingSpark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  lifetime: number;

  constructor(height: number) {
    this.x = (Math.random() - 0.5) * 600;
    this.y = Math.random() * (height || 800);
    this.z = Math.random() * 600 - 300;
    this.vx = (Math.random() - 0.5) * 24;
    this.vy = -Math.random() * 52 - 18;
    this.size = Math.random() * 1.5 + 0.8;
    this.lifetime = Math.random() * 3.5 + 1.8;
  }

  reset(height: number) {
    this.x = (Math.random() - 0.5) * 600;
    this.y = (height || 800) + 16;
    this.z = Math.random() * 600 - 300;
    this.vx = (Math.random() - 0.5) * 24;
    this.vy = -Math.random() * 52 - 18;
    this.lifetime = Math.random() * 3.5 + 1.8;
  }
}

const WAVE_POINTS_COUNT = 52;
const SECTION_COUNT = 9;

export default function CanvasScene({
  activeStepIndex,
  scrollYRef,
  scrollVelocityRef,
  scrollContainerRef,
  cameraRef,
}: CanvasSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 1280, height: 800, totalScrollable: 5600 });

  const activeStepRef = useRef(activeStepIndex);
  useEffect(() => {
    activeStepRef.current = activeStepIndex;
  }, [activeStepIndex]);

  const mouseRef = useRef({ x: -1000, y: -1000, vx: 0, vy: 0, lastX: 0, lastY: 0 });
  const wavePoints = useRef<{ x: number; y: number; vy: number; targetY: number }[]>([]);
  const leftOffsetsRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const rightOffsetsRef = useRef<Float32Array>(new Float32Array(WAVE_POINTS_COUNT));
  const splashParticles = useRef<SplashParticle[]>([]);
  const sparks = useRef<FloatingSpark[]>([]);
  const stars = useRef<BackgroundStar[]>([]);
  const rotationAngleRef = useRef(0);
  const globalYOffsetRef = useRef(0);

  useEffect(() => {
    stars.current = Array.from({ length: 110 }, () => new BackgroundStar());
    sparks.current = Array.from({ length: 44 }, () => new FloatingSpark(800));
    wavePoints.current = Array.from({ length: WAVE_POINTS_COUNT }, () => ({
      x: 0,
      y: 0,
      vy: 0,
      targetY: 0,
    }));
  }, []);

  // Gentle water ripple on section change (no jarring camera shake!)
  const lastStepIndexRef = useRef(-1);
  useEffect(() => {
    if (activeStepIndex === lastStepIndexRef.current) return;
    lastStepIndexRef.current = activeStepIndex;

    const pts = wavePoints.current;
    if (!pts.length) return;

    const count = 24;
    for (let k = 0; k < count; k++) {
      const idx = Math.floor(Math.random() * (WAVE_POINTS_COUNT - 1));
      const pt = pts[idx];
      if (!pt) continue;
      pt.vy += Math.random() * 95 + 40;
      if (splashParticles.current.length < 60) {
        splashParticles.current.push(new SplashParticle(pt.x, pt.y, Math.random() * 1.1 + 0.6));
      }
    }
  }, [activeStepIndex]);

  // Cache 1x background canvas (radial glow + subtle grid) and cap canvas DPR at 1.5
  useEffect(() => {
    const buildBgCache = (width: number, height: number) => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const bctx = off.getContext("2d");
      if (!bctx) return null;

      bctx.fillStyle = "#040404";
      bctx.fillRect(0, 0, width, height);

      const bgGlow = bctx.createRadialGradient(
        width / 2,
        height / 2,
        50,
        width / 2,
        height / 2,
        width * 0.7
      );
      bgGlow.addColorStop(0, "rgba(5, 12, 38, 0.28)");
      bgGlow.addColorStop(0.5, "rgba(2, 4, 10, 0.12)");
      bgGlow.addColorStop(1, "rgba(4, 4, 4, 1)");
      bctx.fillStyle = bgGlow;
      bctx.fillRect(0, 0, width, height);

      bctx.strokeStyle = "rgba(40, 50, 90, 0.05)";
      bctx.lineWidth = 1;
      const gridSize = 48;
      bctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        bctx.moveTo(x, 0);
        bctx.lineTo(x, height);
      }
      for (let y = height % gridSize; y < height; y += gridSize) {
        bctx.moveTo(0, y);
        bctx.lineTo(width, y);
      }
      bctx.stroke();

      return off;
    };

    const updateSize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const sc = scrollContainerRef.current;
      const totalScrollable = sc ? Math.max(1000, sc.scrollHeight - sc.clientHeight) : height * 7;
      sizeRef.current = { width, height, totalScrollable };
      bgCanvasRef.current = buildBgCache(width, height);

      const pts = wavePoints.current;
      if (pts.length) {
        const step = width / (WAVE_POINTS_COUNT - 1);
        for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
          pts[i].x = i * step;
          pts[i].targetY = height - 34;
          if (pts[i].y === 0) pts[i].y = pts[i].targetY;
        }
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

  // High-speed batched canvas loop (drastically fewer draw calls per frame for crisp 120Hz)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let frameTime = 0;

    const physicsTension = 16;
    const physicsDamping = 4.6;
    const waveSpread = 0.025;
    const focalLength = 320;
    const helixRadius = 110;
    const helixPitch = 0.007;
    const rungsSpacing = 24;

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
      const isAlly = stepIdx === 4;
      const isEmerald = stepIdx === 5;
      const accentRgb = isAlly ? "6, 182, 212" : isEmerald ? "16, 185, 129" : "59, 130, 246";
      const accentLightRgb = isAlly ? "34, 211, 238" : isEmerald ? "52, 211, 153" : "96, 165, 250";

      // 1. Single cached background blit
      if (bgCanvasRef.current) {
        ctx.drawImage(bgCanvasRef.current, 0, 0, width, height);
      } else {
        ctx.fillStyle = "#040404";
        ctx.fillRect(0, 0, width, height);
      }

      const cam = cameraRef.current;
      const scrollRatio = scrollYRef.current / (totalScrollable || 1000);
      const targetAngle = scrollRatio * Math.PI * 4 + cam.yaw * 2.4;
      const lerpFactor = 1 - Math.exp(-10 * dt);
      rotationAngleRef.current += (targetAngle - rotationAngleRef.current) * lerpFactor;

      const targetYOffset = -scrollRatio * 800 - cam.y * 42;
      globalYOffsetRef.current += (targetYOffset - globalYOffsetRef.current) * lerpFactor;

      const centerX = width / 2 - cam.x * 42;
      const centerY = height / 2 - 80 - cam.y * 22;

      // 2. Central vertical guide pole & subtle rings
      ctx.strokeStyle = "rgba(59, 130, 246, 0.07)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX, 50);
      ctx.lineTo(centerX, height - 74);
      ctx.stroke();

      ctx.strokeStyle = "rgba(59, 130, 246, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let h = 100; h < height - 100; h += 160) {
        ctx.moveTo(centerX + 25, h);
        ctx.arc(centerX, h, 25, 0, Math.PI * 2);
      }
      ctx.stroke();

      // 3. Batched background stars (2 fill states instead of 110 path allocations)
      const starCos = Math.cos(rotationAngleRef.current * 0.3);
      const starSin = Math.sin(rotationAngleRef.current * 0.3);
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      for (let i = 0; i < stars.current.length; i++) {
        const s = stars.current[i];
        if (s.isBlue) continue;
        const rx = s.x * starCos - s.z * starSin;
        const rz = s.x * starSin + s.z * starCos;
        const scale = focalLength / (focalLength + rz + 400);
        if (scale < 0) continue;
        const px = centerX + rx * scale;
        const py = centerY + (s.baseY + globalYOffsetRef.current * 0.4) * scale;
        if (px < 0 || px > width || py < 0 || py > height - 42) continue;
        const sz = s.size * scale * 1.4;
        ctx.fillRect(px, py, sz, sz);
      }
      ctx.fillStyle = isAlly ? "rgba(6, 182, 212, 0.4)" : isEmerald ? "rgba(16, 185, 129, 0.38)" : "rgba(59, 130, 246, 0.42)";
      for (let i = 0; i < stars.current.length; i++) {
        const s = stars.current[i];
        if (!s.isBlue) continue;
        const rx = s.x * starCos - s.z * starSin;
        const rz = s.x * starSin + s.z * starCos;
        const scale = focalLength / (focalLength + rz + 400);
        if (scale < 0) continue;
        const px = centerX + rx * scale;
        const py = centerY + (s.baseY + globalYOffsetRef.current * 0.4) * scale;
        if (px < 0 || px > width || py < 0 || py > height - 42) continue;
        const sz = s.size * scale * 1.6;
        ctx.fillRect(px, py, sz, sz);
      }

      // 3b. Batched floating sparks
      const sparkCos = Math.cos(rotationAngleRef.current * 0.12);
      const sparkSin = Math.sin(rotationAngleRef.current * 0.12);
      ctx.fillStyle = isAlly ? "rgba(34, 211, 238, 0.3)" : isEmerald ? "rgba(52, 211, 153, 0.3)" : "rgba(147, 197, 253, 0.3)";
      for (let i = 0; i < sparks.current.length; i++) {
        const sp = sparks.current[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.lifetime -= dt;
        if (sp.lifetime <= 0 || sp.y < -40) sp.reset(height);
        const rx = sp.x * sparkCos - sp.z * sparkSin;
        const rz = sp.x * sparkSin + sp.z * sparkCos;
        const scale = focalLength / (focalLength + rz + 300);
        if (scale < 0) continue;
        const px = centerX + rx * scale;
        const py = sp.y + globalYOffsetRef.current * 0.28;
        if (px < 0 || px > width || py < 0 || py > height - 42) continue;
        const sz = sp.size * scale * 1.5;
        ctx.fillRect(px, py, sz, sz);
      }

      // 4. Batched depth-sorted double helix coil (3 draw calls total instead of ~240!)
      const helixStartY = 40;
      const helixEndY = height - 72;
      const helixYaw = rotationAngleRef.current * 1.3 + cam.yaw * 1.6;
      const tiltShift = cam.y * 12;
      const backDots: { x: number; y: number; r: number }[] = [];
      const frontDots: { x: number; y: number; r: number }[] = [];

      ctx.strokeStyle = `rgba(${accentRgb}, 0.11)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = helixStartY; y < helixEndY; y += 8) {
        const baseAngle = helixYaw + y * helixPitch;
        const radius = helixRadius + Math.sin(frameTime * 1.2 + y * 0.004) * 5;
        const z1 = Math.sin(baseAngle) * radius;
        const z2 = -z1;
        const scale1 = focalLength / (focalLength + z1 + 180);
        const scale2 = focalLength / (focalLength + z2 + 180);
        if (scale1 < 0 || scale2 < 0) continue;

        const px1 = centerX + Math.cos(baseAngle) * radius * scale1;
        const px2 = centerX - Math.cos(baseAngle) * radius * scale2;
        const py = y + tiltShift * ((y - height / 2) / height);

        if ((y - helixStartY) % rungsSpacing === 0) {
          ctx.moveTo(px1, py);
          ctx.lineTo(px2, py);
        }

        if (z1 >= z2) {
          backDots.push({ x: px1, y: py, r: 1.9 * scale1 });
          frontDots.push({ x: px2, y: py, r: 2.5 * scale2 });
        } else {
          backDots.push({ x: px2, y: py, r: 1.9 * scale2 });
          frontDots.push({ x: px1, y: py, r: 2.5 * scale1 });
        }
      }
      ctx.stroke();

      ctx.fillStyle = `rgba(${accentRgb}, 0.18)`;
      for (let i = 0; i < backDots.length; i++) {
        const d = backDots[i];
        ctx.fillRect(d.x - d.r * 0.5, d.y - d.r * 0.5, d.r, d.r);
      }
      ctx.fillStyle = `rgba(${accentLightRgb}, 0.42)`;
      for (let i = 0; i < frontDots.length; i++) {
        const d = frontDots[i];
        ctx.fillRect(d.x - d.r * 0.5, d.y - d.r * 0.5, d.r, d.r);
      }

      // 5. Section orbit rings (simplified ellipse math — crisp and ultra-cheap)
      for (let i = 0; i < SECTION_COUNT; i++) {
        const isActive = stepIdx === i;
        const opacity = Math.max(0.02, 1 - Math.abs(i - stepIdx) * 0.42);
        const py = 82 + i * 54 + globalYOffsetRef.current * 0.15;
        const rx = isActive ? 132 : 112;
        ctx.strokeStyle = `rgba(${accentRgb}, ${(opacity * (isActive ? 0.22 : 0.08)).toFixed(3)})`;
        ctx.lineWidth = isActive ? 1.4 : 0.75;
        ctx.beginPath();
        ctx.ellipse(centerX, py, rx, 10, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (isActive) {
          ctx.fillStyle = `rgba(${accentLightRgb}, ${(opacity * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(centerX, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Bottom spring wave physics
      const pts = wavePoints.current;
      const scrollVel = scrollVelocityRef.current;
      if (scrollVel > 80 && pts.length) {
        const idx = Math.floor(Math.random() * WAVE_POINTS_COUNT);
        pts[idx].vy += Math.min(200, scrollVel * 0.06);
      }

      const mouse = mouseRef.current;
      if (mouse.x > -500 && mouse.y > height - 110 && pts.length) {
        const targetIdx = Math.max(
          0,
          Math.min(WAVE_POINTS_COUNT - 1, Math.floor((mouse.x / width) * (WAVE_POINTS_COUNT - 1)))
        );
        const speed = Math.min(240, Math.hypot(mouse.vx, mouse.vy) * 12 + 30);
        for (let offset = -3; offset <= 3; offset++) {
          const idx = targetIdx + offset;
          if (idx >= 0 && idx < WAVE_POINTS_COUNT) {
            pts[idx].vy += Math.sin(frameTime * 4) * speed * (1 - Math.abs(offset) / 4) * dt * 4;
          }
        }
      }

      if (pts.length) {
        for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
          const displacement = pts[i].y - pts[i].targetY;
          pts[i].vy += (-physicsTension * displacement - physicsDamping * pts[i].vy) * dt;
          pts[i].y += pts[i].vy * dt;
        }

        const leftOffsets = leftOffsetsRef.current;
        const rightOffsets = rightOffsetsRef.current;
        for (let iter = 0; iter < 2; iter++) {
          for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
            if (i > 0) leftOffsets[i] = waveSpread * (pts[i].y - pts[i - 1].y);
            if (i < WAVE_POINTS_COUNT - 1) rightOffsets[i] = waveSpread * (pts[i].y - pts[i + 1].y);
          }
          for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
            if (i > 0) pts[i - 1].y += leftOffsets[i];
            if (i < WAVE_POINTS_COUNT - 1) pts[i + 1].y += rightOffsets[i];
          }
        }
      }

      if (splashParticles.current.length) {
        splashParticles.current = splashParticles.current.filter((p) => {
          const alive = p.update(dt);
          if (alive) {
            ctx.fillStyle = p.isBlue
              ? `rgba(96, 165, 250, ${p.alpha.toFixed(2)})`
              : `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
          return alive;
        });
      }

      if (pts.length) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(pts[0].x, pts[0].y);
        for (let i = 0; i < WAVE_POINTS_COUNT - 1; i++) {
          ctx.quadraticCurveTo(
            pts[i].x,
            pts[i].y,
            (pts[i].x + pts[i + 1].x) / 2,
            (pts[i].y + pts[i + 1].y) / 2
          );
        }
        ctx.lineTo(pts[WAVE_POINTS_COUNT - 1].x, pts[WAVE_POINTS_COUNT - 1].y);
        ctx.lineTo(width, height);
        ctx.closePath();

        const waterGrad = ctx.createLinearGradient(0, height - 68, 0, height);
        waterGrad.addColorStop(0, "rgba(10, 31, 85, 0.36)");
        waterGrad.addColorStop(0.45, "rgba(4, 18, 56, 0.72)");
        waterGrad.addColorStop(1, "rgba(4, 4, 4, 0.98)");
        ctx.fillStyle = waterGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 0; i < WAVE_POINTS_COUNT - 1; i++) {
          ctx.quadraticCurveTo(
            pts[i].x,
            pts[i].y,
            (pts[i].x + pts[i + 1].x) / 2,
            (pts[i].y + pts[i + 1].y) / 2
          );
        }
        ctx.lineTo(pts[WAVE_POINTS_COUNT - 1].x, pts[WAVE_POINTS_COUNT - 1].y);

        const ridgeGrad = ctx.createLinearGradient(0, 0, width, 0);
        ridgeGrad.addColorStop(0, `rgba(${accentRgb}, 0.12)`);
        ridgeGrad.addColorStop(0.5, `rgba(${accentLightRgb}, 0.72)`);
        ridgeGrad.addColorStop(1, `rgba(${accentRgb}, 0.12)`);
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
