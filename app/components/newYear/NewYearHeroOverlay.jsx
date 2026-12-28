"use client";

import { useEffect, useState } from "react";
import { getNewYearSeasonState } from "./newYearSchedule";

// Subtle winter-midnight aurora, twinkling gold stars & soft snowdrift crest
// layered cleanly over the hero background and BELOW hero headline/CTA (z-10).
// Automatically hides outside the annual New Year season (Jan 4 – Dec 19 GST).

const STARS = [
  { left: "6%", top: "14%", size: 2.5, gold: true, dur: "3.8s", delay: "0s" },
  { left: "14%", top: "24%", size: 2, gold: false, dur: "4.6s", delay: "1.1s" },
  { left: "23%", top: "10%", size: 3, gold: true, dur: "5.2s", delay: "0.4s" },
  { left: "34%", top: "19%", size: 1.8, gold: false, dur: "4.1s", delay: "2.0s" },
  { left: "44%", top: "8%", size: 2.4, gold: true, dur: "3.5s", delay: "0.7s" },
  { left: "56%", top: "16%", size: 2.2, gold: false, dur: "4.9s", delay: "1.6s" },
  { left: "64%", top: "9%", size: 3.2, gold: true, dur: "4.3s", delay: "0.2s" },
  { left: "73%", top: "22%", size: 2, gold: false, dur: "5.0s", delay: "2.3s" },
  { left: "81%", top: "12%", size: 2.8, gold: true, dur: "3.9s", delay: "0.9s" },
  { left: "90%", top: "18%", size: 2.2, gold: false, dur: "4.5s", delay: "1.4s" },
  { left: "95%", top: "9%", size: 2.6, gold: true, dur: "3.6s", delay: "0.5s" },
  { left: "49%", top: "29%", size: 1.8, gold: true, dur: "4.8s", delay: "1.9s" },
  { left: "77%", top: "32%", size: 1.8, gold: false, dur: "4.2s", delay: "2.6s" },
  { left: "11%", top: "40%", size: 1.8, gold: false, dur: "5.3s", delay: "1.2s" },
];

export default function NewYearHeroOverlay() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const check = () => {
      const state = getNewYearSeasonState(new Date(), window.location.search);
      setActive(state.active);
    };
    check();
    const id = window.setInterval(check, 60000);
    return () => window.clearInterval(id);
  }, []);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-[2] overflow-hidden"
    >
      {/* Midnight champagne & frost atmospheric wash */}
      <div className="ny-hero-aurora absolute inset-0" />

      {/* Delicate inner frost rim along hero top edge */}
      <div className="ny-frost-vignette absolute inset-0" />

      {/* Twinkling sky stars */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          className="ny-hero-star absolute rounded-full"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.gold ? "#ffe8a3" : "#edf6ff",
            boxShadow: star.gold
              ? "0 0 10px 2px rgba(250, 194, 90, 0.55)"
              : "0 0 8px 1px rgba(220, 238, 255, 0.45)",
            "--ny-dur": star.dur,
            "--ny-delay": star.delay,
          }}
        />
      ))}

      {/* Soft translucent winter snowdrift edge transitioning into #040406 */}
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className="ny-snow-crest absolute bottom-0 left-0 w-full h-[22px] sm:h-[30px] md:h-[38px]"
      >
        <defs>
          <linearGradient id="ny-drift-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(232, 244, 255, 0.24)" />
            <stop offset="100%" stopColor="rgba(4, 4, 6, 0.6)" />
          </linearGradient>
          <linearGradient id="ny-drift-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.16)" />
            <stop offset="45%" stopColor="rgba(16, 20, 28, 0.85)" />
            <stop offset="100%" stopColor="#040406" />
          </linearGradient>
        </defs>
        <path
          d="M0,34 C160,12 310,44 500,26 C690,8 840,42 1040,22 C1210,6 1340,32 1440,20 L1440,56 L0,56 Z"
          fill="url(#ny-drift-back)"
        />
        <path
          d="M0,40 C190,26 360,50 560,34 C760,18 930,48 1140,30 C1280,18 1380,38 1440,32 L1440,56 L0,56 Z"
          fill="url(#ny-drift-front)"
        />
      </svg>

      {/* Subtle golden hairline along bottom transition */}
      <div
        className="absolute bottom-0 inset-x-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(250, 194, 90, 0.28) 25%, rgba(235, 245, 255, 0.42) 50%, rgba(250, 194, 90, 0.28) 75%, transparent 100%)",
        }}
      />
    </div>
  );
}
