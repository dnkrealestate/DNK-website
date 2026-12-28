"use client";

import { useEffect, useRef } from "react";
import { getNewYearSeasonState } from "./newYearSchedule";

const MAX_ACTIVE_SPARKS = 280;

/**
 * Full-viewport luxury winter snowfall & champagne-gold stardust canvas.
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

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let lastTime = performance.now();
    let pointerWindTarget = 0;
    let pointerWind = 0;
    let lastPointerX = null;

    let allDayCelebration =
      celebrateAllDay ||
      getNewYearSeasonState(new Date(), window.location.search).isNewYearsDay;
    let nextDayCheckIn = 30;
    let nextBurstIn = 0.7;
    const pendingTimers = new Set();
    const scheduleTimeout = (fn, ms) => {
      const id = window.setTimeout(() => {
        pendingTimers.delete(id);
        fn();
      }, ms);
      pendingTimers.add(id);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextH = Math.max(1, Math.round(rect.height || window.innerHeight));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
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

    resize();

    const getFlakeCount = (w) => {
      if (w < 640) return 44;
      if (w < 1024) return 72;
      return 108;
    };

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
      const palette = [
        "#fff6dc",
        "#fac25a",
        "#ffe39a",
        "#ce8745",
        "#ffffff",
        "#dceeff",
      ];
      // Trim oldest sparks if continuous celebration gets dense
      const allowed = Math.max(0, MAX_ACTIVE_SPARKS - sparks.length);
      const actualCount = Math.min(count, allowed > 0 ? allowed : Math.floor(count * 0.4));

      if (blooms.length < 6) {
        blooms.push({
          x: originX,
          y: originY,
          life: 0,
          maxLife: 0.65,
          maxRadius: 54 + Math.random() * 34,
        });
      }

      for (let i = 0; i < actualCount; i++) {
        const theta = (Math.PI * 2 * i) / Math.max(1, actualCount) + (Math.random() - 0.5) * 0.28;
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
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    };

    const triggerRandomSkyBurst = () => {
      const x = width * (0.14 + Math.random() * 0.72);
      const y = height * (0.12 + Math.random() * 0.36);
      const count = 34 + Math.floor(Math.random() * 24);
      spawnBurst(x, y, count);

      // Occasionally launch a companion champagne burst on the opposite side
      if (Math.random() < 0.38) {
        scheduleTimeout(() => {
          if (document.hidden) return;
          const x2 = x < width * 0.5 ? width * (0.58 + Math.random() * 0.28) : width * (0.14 + Math.random() * 0.28);
          const y2 = height * (0.14 + Math.random() * 0.32);
          spawnBurst(x2, y2, 30 + Math.floor(Math.random() * 18));
        }, 260 + Math.floor(Math.random() * 240));
      }
    };

    const drawCrystalFlake = (r, alpha) => {
      ctx.save();
      ctx.strokeStyle = `rgba(235, 245, 255, ${alpha})`;
      ctx.lineWidth = Math.max(0.75, r * 0.14);
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.stroke();

        // Delicate side branches
        const b1 = -r * 0.56;
        const bLen = r * 0.3;
        ctx.beginPath();
        ctx.moveTo(0, b1);
        ctx.lineTo(-bLen * 0.72, b1 - bLen * 0.65);
        ctx.moveTo(0, b1);
        ctx.lineTo(bLen * 0.72, b1 - bLen * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawGoldSpark = (r, alpha) => {
      ctx.save();
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.8);
      grad.addColorStop(0, `rgba(255, 244, 200, ${alpha})`);
      grad.addColorStop(0.35, `rgba(250, 194, 90, ${alpha * 0.7})`);
      grad.addColorStop(1, "rgba(250, 194, 90, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Tiny 4-point diamond flare
      ctx.fillStyle = `rgba(255, 248, 224, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.45);
      ctx.lineTo(r * 0.34, -r * 0.34);
      ctx.lineTo(r * 1.45, 0);
      ctx.lineTo(r * 0.34, r * 0.34);
      ctx.lineTo(0, r * 1.45);
      ctx.lineTo(-r * 0.34, r * 0.34);
      ctx.lineTo(-r * 1.45, 0);
      ctx.lineTo(-r * 0.34, -r * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSoftFlake = (r, alpha) => {
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.9);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.55, `rgba(225, 240, 255, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(225, 240, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (now) => {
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
          nextBurstIn = 1.35 + Math.random() * 1.05;
        }
      }

      // Smooth pointer wind damping
      pointerWind += (pointerWindTarget - pointerWind) * Math.min(1, dt * 3.5);
      pointerWindTarget *= Math.pow(0.25, dt);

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

        const twinkle = f.isGold
          ? 0.5 + 0.5 * Math.sin(t * f.twinkleSpeed + f.phase)
          : 1;
        const alpha = f.opacity * twinkle;

        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.isGold) {
          drawGoldSpark(f.radius, alpha);
        } else if (f.isCrystal) {
          ctx.rotate(f.angle);
          drawCrystalFlake(f.radius, alpha);
        } else {
          drawSoftFlake(f.radius, alpha);
        }
        ctx.restore();
      }

      // Draw soft burst flash blooms
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          blooms.splice(i, 1);
          continue;
        }
        const p = b.life / b.maxLife;
        const radius = 10 + b.maxRadius * (1 - Math.pow(1 - p, 2));
        const alpha = (1 - p) * 0.24;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, radius);
        grad.addColorStop(0, `rgba(255, 240, 190, ${alpha})`);
        grad.addColorStop(0.45, `rgba(250, 194, 90, ${alpha * 0.45})`);
        grad.addColorStop(1, "rgba(250, 194, 90, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw celebratory sparkle bursts with delicate trailing streaks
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

        ctx.save();
        ctx.globalAlpha = Math.max(0, fade * 0.55);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.min(2.6, Math.max(0.6, s.size * 0.65));
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Use a radial gradient glow instead of ctx.shadowBlur — shadowBlur triggers
        // a known Windows Chrome/ANGLE GPU tile-smear bug at fractional DPR (1.25/1.5).
        const coreR = Math.max(0.5, s.size * (1 - progress * 0.45));
        const glowR = coreR * 3.2;
        ctx.globalAlpha = Math.max(0, fade * 0.48);
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
        glow.addColorStop(0, "rgba(250, 194, 90, 0.9)");
        glow.addColorStop(1, "rgba(250, 194, 90, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const handleResize = () => {
      resize();
      const desired = getFlakeCount(width);
      while (flakes.length < desired) flakes.push(makeFlake(true));
      if (flakes.length > desired) flakes.length = desired;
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
      const y = typeof detail.y === "number" ? detail.y : Math.min(260, height * 0.34);
      spawnBurst(x, y, detail.count || 48);
      if (detail.double !== false) {
        scheduleTimeout(() => {
          spawnBurst(width * 0.28, Math.min(220, height * 0.28), 34);
        }, 260);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("dnk-ny-sparkle", handleSparkleEvent);
    document.addEventListener("visibilitychange", handleVisibility);

    rafId = window.requestAnimationFrame(frame);

    // Subtle welcome shimmer burst once after splash settles (when not already in all-day mode)
    scheduleTimeout(() => {
      if (!document.hidden && !allDayCelebration) {
        spawnBurst(width * 0.76, Math.min(250, height * 0.3), 38);
      }
    }, 1500);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      pendingTimers.forEach((id) => window.clearTimeout(id));
      pendingTimers.clear();
      window.removeEventListener("resize", handleResize);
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
