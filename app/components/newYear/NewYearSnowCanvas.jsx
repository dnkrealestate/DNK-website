"use client";

import { useEffect, useRef } from "react";
import { getNewYearSeasonState } from "./newYearSchedule";

const MAX_ACTIVE_SPARKS_DESKTOP = 280;
const MAX_ACTIVE_SPARKS_MOBILE = 120;

const SPARK_PALETTE = [
  "#fff6dc",
  "#fac25a",
  "#ffe39a",
  "#ce8745",
  "#ffffff",
  "#dceeff",
];

function createOffscreenCanvas(size) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

/**
 * Pre-render particle sprites once so the rAF loop only calls drawImage()
 * with zero per-frame createRadialGradient(), path tessellation, or save/restore.
 */
function buildParticleSprites() {
  // Soft radial snowflake (draw size = radius * 1.9 * 2)
  const softSize = 64;
  const softCanvas = createOffscreenCanvas(softSize);
  const softCtx = softCanvas.getContext("2d");
  if (softCtx) {
    const c = softSize / 2;
    const sr = 28;
    const grad = softCtx.createRadialGradient(c, c, 0, c, c, sr);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.55, "rgba(225, 240, 255, 0.55)");
    grad.addColorStop(1, "rgba(225, 240, 255, 0)");
    softCtx.fillStyle = grad;
    softCtx.beginPath();
    softCtx.arc(c, c, sr, 0, Math.PI * 2);
    softCtx.fill();
  }

  // Warm gold stardust + 4-point diamond flare (draw size = radius * 2.8 * 2)
  const goldSize = 64;
  const goldCanvas = createOffscreenCanvas(goldSize);
  const goldCtx = goldCanvas.getContext("2d");
  if (goldCtx) {
    const c = goldSize / 2;
    const sr = 28;
    const grad = goldCtx.createRadialGradient(c, c, 0, c, c, sr);
    grad.addColorStop(0, "rgba(255, 244, 200, 1)");
    grad.addColorStop(0.35, "rgba(250, 194, 90, 0.7)");
    grad.addColorStop(1, "rgba(250, 194, 90, 0)");
    goldCtx.fillStyle = grad;
    goldCtx.beginPath();
    goldCtx.arc(c, c, sr, 0, Math.PI * 2);
    goldCtx.fill();

    const tip = (1.45 / 2.8) * sr;
    const waist = (0.34 / 2.8) * sr;
    goldCtx.fillStyle = "rgba(255, 248, 224, 1)";
    goldCtx.beginPath();
    goldCtx.moveTo(c, c - tip);
    goldCtx.lineTo(c + waist, c - waist);
    goldCtx.lineTo(c + tip, c);
    goldCtx.lineTo(c + waist, c + waist);
    goldCtx.lineTo(c, c + tip);
    goldCtx.lineTo(c - waist, c + waist);
    goldCtx.lineTo(c - tip, c);
    goldCtx.lineTo(c - waist, c - waist);
    goldCtx.closePath();
    goldCtx.fill();
  }

  // 6-arm foreground crystalline snowflake (arm radius 26 inside 64x64)
  const crystalSize = 64;
  const crystalArm = 26;
  const crystalCanvas = createOffscreenCanvas(crystalSize);
  const crystalCtx = crystalCanvas.getContext("2d");
  if (crystalCtx) {
    const c = crystalSize / 2;
    crystalCtx.translate(c, c);
    crystalCtx.strokeStyle = "rgba(235, 245, 255, 1)";
    crystalCtx.lineWidth = Math.max(1.5, crystalArm * 0.14);
    crystalCtx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      crystalCtx.rotate(Math.PI / 3);
      crystalCtx.beginPath();
      crystalCtx.moveTo(0, 0);
      crystalCtx.lineTo(0, -crystalArm);
      crystalCtx.stroke();

      const b1 = -crystalArm * 0.56;
      const bLen = crystalArm * 0.3;
      crystalCtx.beginPath();
      crystalCtx.moveTo(0, b1);
      crystalCtx.lineTo(-bLen * 0.72, b1 - bLen * 0.65);
      crystalCtx.moveTo(0, b1);
      crystalCtx.lineTo(bLen * 0.72, b1 - bLen * 0.65);
      crystalCtx.stroke();
    }
  }

  // Soft burst flash bloom (draw size = radius * 2)
  const bloomSize = 128;
  const bloomCanvas = createOffscreenCanvas(bloomSize);
  const bloomCtx = bloomCanvas.getContext("2d");
  if (bloomCtx) {
    const c = bloomSize / 2;
    const br = 60;
    const grad = bloomCtx.createRadialGradient(c, c, 0, c, c, br);
    grad.addColorStop(0, "rgba(255, 240, 190, 1)");
    grad.addColorStop(0.45, "rgba(250, 194, 90, 0.45)");
    grad.addColorStop(1, "rgba(250, 194, 90, 0)");
    bloomCtx.fillStyle = grad;
    bloomCtx.beginPath();
    bloomCtx.arc(c, c, br, 0, Math.PI * 2);
    bloomCtx.fill();
  }

  // Spark golden glow halo (replaces ctx.shadowBlur & per-spark radial gradients)
  const sparkGlowSize = 64;
  const sparkGlowCanvas = createOffscreenCanvas(sparkGlowSize);
  const sparkGlowCtx = sparkGlowCanvas.getContext("2d");
  if (sparkGlowCtx) {
    const c = sparkGlowSize / 2;
    const gr = 30;
    const grad = sparkGlowCtx.createRadialGradient(c, c, 0, c, c, gr);
    grad.addColorStop(0, "rgba(250, 194, 90, 0.9)");
    grad.addColorStop(1, "rgba(250, 194, 90, 0)");
    sparkGlowCtx.fillStyle = grad;
    sparkGlowCtx.beginPath();
    sparkGlowCtx.arc(c, c, gr, 0, Math.PI * 2);
    sparkGlowCtx.fill();
  }

  return {
    soft: softCanvas,
    softScale: 1.9 * (softSize / 56),
    gold: goldCanvas,
    goldScale: 2.8 * (goldSize / 56),
    crystal: crystalCanvas,
    crystalScale: crystalSize / (crystalArm * 2),
    bloom: bloomCanvas,
    bloomScale: bloomSize / 120,
    sparkGlow: sparkGlowCanvas,
    sparkGlowScale: sparkGlowSize / 60,
  };
}

/**
 * Full-viewport luxury winter snowfall & champagne-gold stardust canvas.
 * - Pre-rendered offscreen sprite atlas (zero per-frame gradients or save/restore)
 * - 3 parallax depth layers (distant mist, soft snow, foreground crystalline flakes)
 * - Subtle gold New Year sparkles that gently twinkle
 * - Organic sine-wave wind + soft pointer breeze on desktop
 * - On-demand golden firework sparkle burst via window event "dnk-ny-sparkle"
 * - On New Year's Day (full 24h Jan 1 Dubai time, or ?nydemo=1 preview), plays
 *   continuous rhythmic champagne-gold sparkle bursts automatically
 * - Respects prefers-reduced-motion & pauses automatically when tab is hidden
 */
export default function NewYearSnowCanvas({
  enabled = true,
  celebrateAllDay = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let cancelled = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let startupRafId = null;
    let resizeTimer = null;
    let lastTime = performance.now();
    let pointerWindTarget = 0;
    let pointerWind = 0;
    let lastPointerX = null;

    const isCoarsePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;

    let allDayCelebration =
      celebrateAllDay ||
      getNewYearSeasonState(new Date(), window.location.search).isNewYearsDay;
    let nextDayCheckIn = 30;
    let nextBurstIn = 1.6;
    const pendingTimers = new Set();
    const scheduleTimeout = (fn, ms) => {
      const id = window.setTimeout(() => {
        pendingTimers.delete(id);
        if (!cancelled) fn();
      }, ms);
      pendingTimers.add(id);
    };

    const sprites = buildParticleSprites();

    const resize = (force = false) => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextH = Math.max(1, Math.round(rect.height || window.innerHeight));

      // Ignore minor mobile URL-bar shrink events to avoid reallocating the
      // GPU backing store texture mid-scroll.
      if (
        !force &&
        isCoarsePointer &&
        width > 0 &&
        Math.abs(nextW - width) < 2 &&
        nextH <= height &&
        height - nextH < 140
      ) {
        return;
      }

      // Cap DPR at 1.5 on narrow mobile viewports (~44% fewer pixels than 2x)
      // while keeping desktop up to 2x.
      const maxDpr = nextW < 640 ? 1.5 : 2;
      const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const pixelW = Math.ceil(nextW * nextDpr);
      const pixelH = Math.ceil(nextH * nextDpr);

      width = nextW;
      height = nextH;
      dpr = nextDpr;

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      // Reset to identity before clearing so fractional Windows DPR (1.25/1.5)
      // never leaves un-cleared stale GPU edge pixels.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize(true);

    const getFlakeCount = (w) => {
      if (w < 640) return 44;
      if (w < 1024) return 72;
      return 108;
    };

    const getMaxSparks = () =>
      width < 640 ? MAX_ACTIVE_SPARKS_MOBILE : MAX_ACTIVE_SPARKS_DESKTOP;

    const makeFlake = (randomY = true) => {
      const layerRoll = Math.random();
      // 0: distant mist, 1: mid snow, 2: foreground crystal/bokeh
      const layer = layerRoll < 0.52 ? 0 : layerRoll < 0.86 ? 1 : 2;
      const isGold = Math.random() < (layer === 0 ? 0.14 : 0.18);
      const isCrystal = !isGold && layer === 2 && Math.random() < 0.42;

      const radius =
        layer === 0
          ? 0.9 + Math.random() * 1.1
          : layer === 1
          ? 1.7 + Math.random() * 1.6
          : isCrystal
          ? 4.2 + Math.random() * 2.8
          : 2.8 + Math.random() * 2.2;

      const speedY =
        layer === 0
          ? 18 + Math.random() * 18
          : layer === 1
          ? 34 + Math.random() * 28
          : 50 + Math.random() * 34;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 40,
        radius,
        speedY,
        swayAmp: (layer + 1) * (6 + Math.random() * 8),
        swayFreq: 0.45 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        opacity:
          layer === 0
            ? 0.24 + Math.random() * 0.26
            : layer === 1
            ? 0.42 + Math.random() * 0.3
            : 0.58 + Math.random() * 0.32,
        twinkleSpeed: 1.2 + Math.random() * 2.4,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * (isCrystal ? 0.55 : 0.2),
        isGold,
        isCrystal,
        layer,
      };
    };

    const flakes = [];
    const targetCount = getFlakeCount(width);
    for (let i = 0; i < targetCount; i++) {
      flakes.push(makeFlake(true));
    }

    // Celebratory champagne-gold spark particles + soft burst bloom rings
    const sparks = [];
    const blooms = [];

    const spawnBurst = (originX, originY, count = 46) => {
      const maxSparks = getMaxSparks();
      const allowed = Math.max(0, maxSparks - sparks.length);
      const actualCount = Math.min(
        count,
        allowed > 0 ? allowed : Math.floor(count * 0.35)
      );

      if (blooms.length < (width < 640 ? 4 : 6)) {
        blooms.push({
          x: originX,
          y: originY,
          life: 0,
          maxLife: 0.65,
          maxRadius: 54 + Math.random() * 34,
        });
      }

      for (let i = 0; i < actualCount; i++) {
        const theta =
          (Math.PI * 2 * i) / Math.max(1, actualCount) +
          (Math.random() - 0.5) * 0.28;
        const speed = 55 + Math.random() * 205;
        sparks.push({
          x: originX,
          y: originY,
          px: originX,
          py: originY,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - 24,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.85,
          size: 1.2 + Math.random() * 2.4,
          color: SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)],
        });
      }
    };

    const triggerRandomSkyBurst = () => {
      const isMobile = width < 640;
      const x = width * (0.14 + Math.random() * 0.72);
      const y = height * (0.12 + Math.random() * 0.36);
      const count = isMobile
        ? 22 + Math.floor(Math.random() * 14)
        : 34 + Math.floor(Math.random() * 24);
      spawnBurst(x, y, count);

      // Occasionally launch a companion champagne burst on the opposite side
      if (Math.random() < (isMobile ? 0.28 : 0.38)) {
        scheduleTimeout(() => {
          if (document.hidden) return;
          const x2 =
            x < width * 0.5
              ? width * (0.58 + Math.random() * 0.28)
              : width * (0.14 + Math.random() * 0.28);
          const y2 = height * (0.14 + Math.random() * 0.32);
          spawnBurst(
            x2,
            y2,
            isMobile
              ? 18 + Math.floor(Math.random() * 12)
              : 30 + Math.floor(Math.random() * 18)
          );
        }, 260 + Math.floor(Math.random() * 240));
      }
    };

    const frame = (now) => {
      if (cancelled) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      // Always clear the entire raw backing store in identity transform to
      // prevent fractional-DPR edge residue / smeared GPU tiles on Chrome/Windows.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Re-check annual Dubai-time schedule every 30s for midnight transitions
      nextDayCheckIn -= dt;
      if (nextDayCheckIn <= 0) {
        nextDayCheckIn = 30;
        allDayCelebration =
          celebrateAllDay ||
          getNewYearSeasonState(new Date(), window.location.search).isNewYearsDay;
      }

      // Full-day New Year's Day continuous sparkle burst scheduler
      // (runs inside rAF so hidden tabs never queue backlogs)
      if (allDayCelebration) {
        nextBurstIn -= dt;
        if (nextBurstIn <= 0) {
          triggerRandomSkyBurst();
          nextBurstIn = (width < 640 ? 1.85 : 1.35) + Math.random() * 1.05;
        }
      }

      // Smooth pointer wind damping
      pointerWind += (pointerWindTarget - pointerWind) * Math.min(1, dt * 3.5);
      pointerWindTarget *= Math.pow(0.25, dt);

      const crystalFlakes = [];

      // Pass 1: Update all flakes & draw non-rotated soft/gold sprites with zero transform changes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const depthFactor = 0.55 + f.layer * 0.38;
        const sway = Math.sin(t * f.swayFreq + f.phase) * f.swayAmp * dt;
        const wind = pointerWind * depthFactor * dt;

        f.x += sway + wind;
        f.y += f.speedY * dt;
        f.angle += f.spin * dt;

        if (f.y > height + 24) {
          Object.assign(f, makeFlake(false));
        } else if (f.x < -28) {
          f.x = width + 24;
        } else if (f.x > width + 28) {
          f.x = -24;
        }

        if (f.isCrystal) {
          crystalFlakes.push(f);
          continue;
        }

        const twinkle = f.isGold
          ? 0.5 + 0.5 * Math.sin(t * f.twinkleSpeed + f.phase)
          : 1;
        ctx.globalAlpha = f.opacity * twinkle;

        if (f.isGold) {
          const half = f.radius * sprites.goldScale;
          ctx.drawImage(sprites.gold, f.x - half, f.y - half, half * 2, half * 2);
        } else {
          const half = f.radius * sprites.softScale;
          ctx.drawImage(sprites.soft, f.x - half, f.y - half, half * 2, half * 2);
        }
      }

      // Pass 2: Draw foreground crystal flakes rotated directly via setTransform
      if (crystalFlakes.length > 0) {
        for (let i = 0; i < crystalFlakes.length; i++) {
          const f = crystalFlakes[i];
          const cos = Math.cos(f.angle) * dpr;
          const sin = Math.sin(f.angle) * dpr;
          const half = f.radius * sprites.crystalScale;
          ctx.globalAlpha = f.opacity;
          ctx.setTransform(cos, sin, -sin, cos, f.x * dpr, f.y * dpr);
          ctx.drawImage(sprites.crystal, -half, -half, half * 2, half * 2);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Pass 3: Soft burst flash blooms (pre-rendered sprite)
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          blooms.splice(i, 1);
          continue;
        }
        const p = b.life / b.maxLife;
        const radius = 10 + b.maxRadius * (1 - Math.pow(1 - p, 2));
        const half = radius * sprites.bloomScale;
        ctx.globalAlpha = (1 - p) * 0.24;
        ctx.drawImage(sprites.bloom, b.x - half, b.y - half, half * 2, half * 2);
      }

      // Pass 4: Celebratory sparkle bursts (trails + pre-rendered glow sprite + core)
      if (sparks.length > 0) {
        ctx.lineCap = "round";
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          const progress = s.life / s.maxLife;
          const fade = 1 - progress * progress;
          s.px = s.x;
          s.py = s.y;
          s.vx *= Math.pow(0.22, dt);
          s.vy = s.vy * Math.pow(0.28, dt) + 82 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          ctx.globalAlpha = Math.max(0, fade * 0.55);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.min(2.6, Math.max(0.6, s.size * 0.65));
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          const coreR = Math.max(0.5, s.size * (1 - progress * 0.45));
          const glowHalf = coreR * 3.2 * sprites.sparkGlowScale;
          ctx.globalAlpha = Math.max(0, fade * 0.48);
          ctx.drawImage(
            sprites.sparkGlow,
            s.x - glowHalf,
            s.y - glowHalf,
            glowHalf * 2,
            glowHalf * 2
          );

          ctx.globalAlpha = Math.max(0, fade);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, coreR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        if (cancelled) return;
        resize(false);
        const desired = getFlakeCount(width);
        while (flakes.length < desired) flakes.push(makeFlake(true));
        if (flakes.length > desired) flakes.length = desired;
      }, 120);
    };

    const handleOrientationChange = () => {
      scheduleTimeout(() => {
        resize(true);
        const desired = getFlakeCount(width);
        while (flakes.length < desired) flakes.push(makeFlake(true));
        if (flakes.length > desired) flakes.length = desired;
      }, 180);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== "mouse") return;
      if (lastPointerX !== null) {
        const delta = Math.max(-28, Math.min(28, e.clientX - lastPointerX));
        pointerWindTarget = delta * 3.2;
      }
      lastPointerX = e.clientX;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        lastTime = performance.now();
        if (rafId === null) rafId = window.requestAnimationFrame(frame);
      }
    };

    const handleSparkleEvent = (e) => {
      const detail = e?.detail || {};
      const x = typeof detail.x === "number" ? detail.x : width * 0.72;
      const y =
        typeof detail.y === "number"
          ? detail.y
          : Math.min(260, height * 0.34);
      const scale = width < 640 ? 0.65 : 1;
      spawnBurst(x, y, Math.round((detail.count || 48) * scale));
      if (detail.double !== false) {
        scheduleTimeout(() => {
          spawnBurst(
            width * 0.28,
            Math.min(220, height * 0.28),
            Math.round(34 * scale)
          );
        }, 260);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientationChange);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("dnk-ny-sparkle", handleSparkleEvent);
    document.addEventListener("visibilitychange", handleVisibility);

    // Wait two frames before entering the continuous loop so initial hydration
    // and first mobile paint finish without competing for the main thread.
    startupRafId = window.requestAnimationFrame(() => {
      startupRafId = window.requestAnimationFrame(() => {
        startupRafId = null;
        if (cancelled || document.hidden || rafId !== null) return;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      });
    });

    // Subtle welcome shimmer burst once after splash settles (when not already in all-day mode)
    const welcomeDelay = width < 640 ? 2200 : 1500;
    scheduleTimeout(() => {
      if (!document.hidden && !allDayCelebration) {
        spawnBurst(
          width * 0.76,
          Math.min(250, height * 0.3),
          width < 640 ? 24 : 38
        );
      }
    }, welcomeDelay);

    return () => {
      cancelled = true;
      if (startupRafId !== null) window.cancelAnimationFrame(startupRafId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      pendingTimers.forEach((id) => window.clearTimeout(id));
      pendingTimers.clear();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("dnk-ny-sparkle", handleSparkleEvent);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [enabled, celebrateAllDay]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-30 pointer-events-none select-none overflow-hidden"
      style={{ transform: "translateZ(0)" }}
    />
  );
}
