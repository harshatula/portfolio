import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface CanvasSceneProps {
  activeStepIndex: number;
  scrollYRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  cameraRef: React.MutableRefObject<{ x: number; y: number; yaw: number; pitch: number }>;
  snapCount?: number;
}

class BackgroundStar {
  x: number;
  baseY: number;
  z: number;
  size: number;
  color: string;

  constructor() {
    this.x = (Math.random() - 0.5) * 800;
    this.baseY = (Math.random() - 0.5) * 1200;
    this.z = Math.random() * 800 - 400;
    this.size = Math.random() * 1.5 + 0.5;
    this.color = Math.random() > 0.8 ? "rgba(0, 102, 255, 0.4)" : "rgba(255, 255, 255, 0.3)";
  }

  update(scrollAngle: number, globalYOffset: number) {
    const cosAngle = Math.cos(scrollAngle * 0.3);
    const sinAngle = Math.sin(scrollAngle * 0.3);
    return {
      rx: this.x * cosAngle - this.z * sinAngle,
      rz: this.x * sinAngle + this.z * cosAngle,
      ry: this.baseY + globalYOffset * 0.4,
    };
  }
}

class SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;

  constructor(x: number, y: number, intensity: number) {
    this.x = x;
    this.y = y;
    this.vy = -Math.random() * intensity * 140 - 90;
    this.vx = (Math.random() - 0.5) * intensity * 90;
    this.alpha = 0.85;
    this.size = Math.random() * 2.2 + 0.9;
    this.color =
      Math.random() > 0.6
        ? "rgba(96, 165, 250, "
        : "rgba(255, 255, 255, ";
  }

  update(dt: number) {
    this.vy += 420 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= Math.exp(-1.4 * dt);
    this.alpha -= 0.72 * dt;
    return this.alpha > 0.02;
  }
}

class FloatingSpark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  lifetime: number;

  constructor(height: number) {
    this.x = (Math.random() - 0.5) * 600;
    this.y = Math.random() * (height || 800);
    this.z = Math.random() * 600 - 300;
    this.vx = (Math.random() - 0.5) * 24;
    this.vy = -Math.random() * 54 - 18;
    this.size = Math.random() * 1.5 + 0.5;
    this.lifetime = Math.random() * 3.5 + 1.8;
    const colors = [
      "rgba(96, 165, 250, ",
      "rgba(147, 197, 253, ",
      "rgba(255, 255, 255, ",
      "rgba(191, 219, 254, ",
    ];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  reset(height: number) {
    this.x = (Math.random() - 0.5) * 600;
    this.y = (height || 800) + 20;
    this.z = Math.random() * 600 - 300;
    this.vx = (Math.random() - 0.5) * 24;
    this.vy = -Math.random() * 54 - 18;
    this.size = Math.random() * 1.5 + 0.5;
    this.lifetime = Math.random() * 3.5 + 1.8;
  }

  update(dt: number, scrollAngle: number, globalYOffset: number, height: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;

    if (this.lifetime <= 0 || this.y < -50) {
      this.reset(height);
    }

    const cosAngle = Math.cos(scrollAngle * 0.12);
    const sinAngle = Math.sin(scrollAngle * 0.12);
    return {
      rx: this.x * cosAngle - this.z * sinAngle,
      rz: this.x * sinAngle + this.z * cosAngle,
      ry: this.y + globalYOffset * 0.28,
    };
  }
}

const WAVE_POINTS_COUNT = 64;
const SECTION_LABELS = [
  "00 / REVEAL",
  "01 / BIO",
  "02 / SKILLS",
  "03 / INTERESTS",
  "04 / PROJECT A",
  "05 / PROJECT B",
  "06 / WORKFLOW",
  "07 / CONTACT",
];

export default function CanvasScene({
  activeStepIndex,
  scrollYRef,
  scrollVelocityRef,
  scrollContainerRef,
  cameraRef,
  snapCount,
}: CanvasSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 1280, height: 800, dpr: 1, totalScrollable: 5600 });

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

  const cameraShakeRef = useRef(0);
  const ambientPulseRef = useRef(0);
  const gsapShakeRef = useRef({ intensity: 0 });
  const rotationAngleRef = useRef(0);
  const globalYOffsetRef = useRef(0);

  // Initialize particles once
  useEffect(() => {
    stars.current = Array.from({ length: 130 }, () => new BackgroundStar());
    sparks.current = Array.from({ length: 55 }, () => new FloatingSpark(800));
    wavePoints.current = Array.from({ length: WAVE_POINTS_COUNT }, () => ({
      x: 0,
      y: 0,
      vy: 0,
      targetY: 0,
    }));
  }, []);

  // Subtle step-change wave impulse (no jarring full-screen shake)
  const lastStepIndexRef = useRef(-1);
  useEffect(() => {
    if (activeStepIndex === lastStepIndexRef.current) return;
    lastStepIndexRef.current = activeStepIndex;

    const pts = wavePoints.current;
    if (!pts.length) return;

    cameraShakeRef.current = 2.0;
    ambientPulseRef.current = 0.45;

    const count = 48;
    for (let k = 0; k < count; k++) {
      const idx = Math.floor(Math.random() * (WAVE_POINTS_COUNT - 1));
      const pt = pts[idx];
      if (!pt) continue;
      pt.vy += Math.random() * 140 + 60;
      if (splashParticles.current.length < 90) {
        splashParticles.current.push(new SplashParticle(pt.x, pt.y, Math.random() * 1.4 + 0.8));
      }
    }
  }, [activeStepIndex]);

  // Subtle tactile settle bounce on snap stop
  const lastSnapCountRef = useRef(0);
  useEffect(() => {
    if (!snapCount || snapCount === lastSnapCountRef.current) return;
    lastSnapCountRef.current = snapCount;
    gsap.killTweensOf(gsapShakeRef.current);
    gsapShakeRef.current.intensity = 1.8;
    gsap.to(gsapShakeRef.current, {
      intensity: 0,
      duration: 0.35,
      ease: "power2.out",
    });
  }, [snapCount]);

  // Build cached offscreen background canvas (radial glow + grid) & manage canvas resize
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const sc = scrollContainerRef.current;
      const totalScrollable = sc ? Math.max(1000, sc.scrollHeight - sc.clientHeight) : height * 7;

      sizeRef.current = { width, height, dpr, totalScrollable };
      bgCanvasRef.current = buildBgCache(width, height);

      const pts = wavePoints.current;
      if (pts.length) {
        const step = width / (WAVE_POINTS_COUNT - 1);
        for (let i = 0; i < WAVE_POINTS_COUNT; i++) {
          pts[i].x = i * step;
          pts[i].targetY = height - 80;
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

  // Persistent frame-rate-independent rAF loop (NEVER restarts on scroll!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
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
    const rungsSpacing = 18;

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      frameTime += dt;

      const { width, height, totalScrollable } = sizeRef.current;
      const stepIdx = activeStepRef.current;
      const isEmerald = stepIdx === 4;
      const accentRgb = isEmerald ? "16, 185, 129" : "59, 130, 246";
      const accentLightRgb = isEmerald ? "52, 211, 153" : "96, 165, 250";

      // Frame-rate-independent decay
      cameraShakeRef.current *= Math.exp(-9 * dt);
      ambientPulseRef.current *= Math.exp(-5 * dt);

      const totalShake = cameraShakeRef.current + gsapShakeRef.current.intensity;
      const shakeX = totalShake > 0.05 ? (Math.random() - 0.5) * totalShake : 0;
      const shakeY = totalShake > 0.05 ? (Math.random() - 0.5) * totalShake : 0;

      // 1. Draw cached background (single blit instead of gradient + grid loops per frame)
      if (bgCanvasRef.current) {
        ctx.drawImage(bgCanvasRef.current, 0, 0, width, height);
      } else {
        ctx.fillStyle = "#040404";
        ctx.fillRect(0, 0, width, height);
      }

      const cam = cameraRef.current;
      const scrollRatio = scrollYRef.current / (totalScrollable || 1000);
      const targetAngle = scrollRatio * Math.PI * 4 + cam.yaw * 2.4;
      const lerpFactor = 1 - Math.exp(-7 * dt);
      rotationAngleRef.current += (targetAngle - rotationAngleRef.current) * lerpFactor;

      const targetYOffset = -scrollRatio * 800 - cam.y * 42;
      globalYOffsetRef.current += (targetYOffset - globalYOffsetRef.current) * lerpFactor;

      // Stereoscopic camera parallax shift opposite foreground DOM depth layers
      const centerX = width / 2 - cam.x * 46 + shakeX;
      const centerY = height / 2 - 80 - cam.y * 24 + shakeY;

      if (ambientPulseRef.current > 0.01) {
        ctx.fillStyle = `rgba(${accentRgb}, ${(ambientPulseRef.current * 0.08).toFixed(4)})`;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Central vertical pole & subtle rings
      ctx.strokeStyle = "rgba(59, 130, 246, 0.07)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, 50);
      ctx.lineTo(centerX, height - 120);
      ctx.stroke();

      ctx.lineWidth = 1;
      for (let h = 100; h < height - 150; h += 140) {
        const pulse = Math.sin(frameTime * 1.5 + h * 0.01) * 0.4 + 0.6;
        ctx.strokeStyle = `rgba(59, 130, 246, ${(0.05 + pulse * 0.05).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(centerX, h, 25, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Background stars (inverse-Z depth-of-field alpha & size falloff)
      for (let i = 0; i < stars.current.length; i++) {
        const star = stars.current[i];
        const { rx, ry, rz } = star.update(rotationAngleRef.current, globalYOffsetRef.current);
        const scale = focalLength / (focalLength + rz + 400);
        if (scale < 0) continue;
        const px = centerX + rx * scale;
        const py = centerY + ry * scale;
        if (px < 0 || px > width || py < 0 || py > height - 80) continue;
        const dof = Math.max(0.18, Math.min(1, scale * 1.15));
        ctx.fillStyle = star.color.includes("0, 102, 255")
          ? `rgba(59, 130, 246, ${(0.55 * dof).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.42 * dof).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, star.size * scale * (0.9 + dof * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3b. Floating sparks (near particles subtly larger & brighter)
      for (let i = 0; i < sparks.current.length; i++) {
        const spark = sparks.current[i];
        const { rx, ry, rz } = spark.update(dt, rotationAngleRef.current, globalYOffsetRef.current, height);
        const scale = focalLength / (focalLength + rz + 300);
        if (scale < 0) continue;
        const px = centerX + rx * scale;
        const py = centerY + ry * scale;
        if (px < 0 || px > width || py < 0 || py > height - 80) continue;
        const dof = Math.max(0.25, Math.min(1.15, scale));
        const alpha = Math.max(0.01, Math.min(0.42, (py / (height || 600)) * 0.44 * dof));
        ctx.fillStyle = isEmerald ? `rgba(16, 185, 129, ${alpha.toFixed(3)})` : `${spark.color}${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, spark.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Depth-sorted double helix coil (painter's algorithm: far strand behind, near strand in front)
      const helixStartY = 40;
      const helixEndY = height - 120;
      const helixYaw = rotationAngleRef.current * 1.3 + cam.yaw * 1.6;
      const tiltShift = cam.y * 12;
      ctx.lineWidth = 1;
      for (let y = helixStartY; y < helixEndY; y += 6) {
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

        // Sort far strand first, near strand second for genuine 3D occlusion
        const s1IsBack = z1 >= z2;
        const backX = s1IsBack ? px1 : px2;
        const backScale = s1IsBack ? scale1 : scale2;
        const backZ = s1IsBack ? z1 : z2;
        const frontX = s1IsBack ? px2 : px1;
        const frontScale = s1IsBack ? scale2 : scale1;
        const frontZ = s1IsBack ? z2 : z1;

        const backAlpha = Math.max(0.02, ((1 - backZ / radius) * 0.08 + 0.04));
        const frontAlpha = Math.max(0.06, ((1 - frontZ / radius) * 0.16 + 0.1));

        if (Math.round(y) % rungsSpacing === 0) {
          ctx.strokeStyle = `rgba(${accentRgb}, ${((backAlpha + frontAlpha) * 0.34).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(backX, py);
          ctx.lineTo(frontX, py);
          ctx.stroke();

          ctx.fillStyle = `rgba(${accentRgb}, ${backAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(backX, py, 1.45 * backScale, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${accentLightRgb}, ${Math.min(0.65, frontAlpha * 1.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(frontX, py, 2.0 * frontScale, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${accentRgb}, ${(backAlpha * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(backX, py, 1.0 * backScale, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${accentLightRgb}, ${(frontAlpha * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(frontX, py, 1.45 * frontScale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Section orbit rings
      for (let i = 0; i < SECTION_LABELS.length; i++) {
        const relativeY = 82 + i * 54;
        const isActive = stepIdx === i;
        const activePulse = isActive ? Math.sin(frameTime * 4.5) * 0.15 + 0.85 : 0.35;
        const ringRadius = isActive ? 140 : 120;
        const py = relativeY + globalYOffsetRef.current * 0.15;

        ctx.lineWidth = isActive ? 1.4 : 0.75;
        ctx.beginPath();
        const segments = 28;
        for (let s = 0; s <= segments; s++) {
          const sAngle = (s / segments) * Math.PI * 2;
          const depth = focalLength / (focalLength + Math.sin(sAngle) * ringRadius + 180);
          if (depth < 0) continue;
          const px = centerX + Math.cos(sAngle) * ringRadius * depth;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const opacity = Math.max(0.01, 1 - Math.abs(i - stepIdx) * 0.42);
        ctx.strokeStyle = `rgba(${accentRgb}, ${(opacity * activePulse * 0.2).toFixed(3)})`;
        ctx.stroke();

        if (isActive) {
          const fDepth = focalLength / (focalLength - ringRadius + 180);
          ctx.fillStyle = `rgba(${accentRgb}, ${(opacity * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(centerX, py, 3.8 * fDepth, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Bottom spring water physics
      const pts = wavePoints.current;
      const scrollVel = scrollVelocityRef.current;
      if (scrollVel > 60 && pts.length) {
        const idx = Math.floor(Math.random() * WAVE_POINTS_COUNT);
        pts[idx].vy += Math.min(240, scrollVel * 0.08);
      }

      const mouse = mouseRef.current;
      if (mouse.x > -500 && mouse.y > height - 180 && pts.length) {
        const targetIdx = Math.max(
          0,
          Math.min(WAVE_POINTS_COUNT - 1, Math.floor((mouse.x / width) * (WAVE_POINTS_COUNT - 1)))
        );
        const speed = Math.min(260, Math.hypot(mouse.vx, mouse.vy) * 14 + 35);
        for (let offset = -4; offset <= 4; offset++) {
          const idx = targetIdx + offset;
          if (idx >= 0 && idx < WAVE_POINTS_COUNT) {
            pts[idx].vy += Math.sin(frameTime * 4) * speed * (1 - Math.abs(offset) / 5) * dt * 4;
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
        for (let iter = 0; iter < 3; iter++) {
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

      // Splash particles
      if (splashParticles.current.length) {
        splashParticles.current = splashParticles.current.filter((p) => {
          const alive = p.update(dt);
          if (alive) {
            ctx.fillStyle = `${p.color}${p.alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          return alive;
        });
      }

      // Draw water fill & highlight ridge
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

        const waterGrad = ctx.createLinearGradient(0, height - 130, 0, height);
        waterGrad.addColorStop(0, "rgba(10, 31, 85, 0.44)");
        waterGrad.addColorStop(0.35, "rgba(4, 18, 56, 0.72)");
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

  // Passive mouse tracking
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
