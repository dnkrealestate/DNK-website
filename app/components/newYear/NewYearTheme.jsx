"use client";

import { useCallback, useEffect, useState } from "react";
import NewYearSnowCanvas from "./NewYearSnowCanvas";
import NewYearGreetingBar, { SparkleIcon } from "./NewYearGreetingBar";
import {
  computeNewYearTimeLeft,
  getNewYearSeasonState,
} from "./newYearSchedule";
import "./newYear.css";

const SNOW_STORAGE_KEY = "dnk_newyear_snow_enabled";

function SnowflakeIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`w-4 h-4 ${active ? "text-[#dff0ff] ny-spin-slow" : "text-white/50"}`}
    >
      <path d="M12 2v20" />
      <path d="M2 12h20" />
      <path d="M4.93 4.93l14.14 14.14" />
      <path d="M19.07 4.93L4.93 19.07" />
      <path d="M9.5 4.5L12 7l2.5-2.5" />
      <path d="M9.5 19.5L12 17l2.5 2.5" />
    </svg>
  );
}

/**
 * Shared annual looping New Year Snowfall & Sparkle Burst theme.
 * Automatically activates every year in Dubai time (UTC+4):
 *   - Dec 26–31: Countdown to next year (after Christmas) + snowfall + sparkle burst button
 *   - Jan 1:     Full 24h continuous sparkle bursts + "Cheers to {year}"
 *   - Jan 2–3:   Calm New Year celebration + snowfall
 *   - Jan 4–Dec 25: Completely OFF (renders null)
 *
 * Preview flags:
 *   - ?nydemo=1         -> Preview Jan 1 New Year's Day celebration
 *   - ?nydemo=countdown -> Preview Dec 26–31 countdown
 */
export default function NewYearTheme({ variant = "inline", align = "left" }) {
  const [season, setSeason] = useState(null);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);
  const [mobileLifted, setMobileLifted] = useState(false);

  // Check annual schedule on mount and re-check every 30s so midnight
  // transitions (Dec 26 ON, Jan 1 bursts ON, Jan 4 OFF) happen live
  // without needing a reload or site rebuild.
  useEffect(() => {
    const syncSeason = () => {
      const next = getNewYearSeasonState(new Date(), window.location.search);
      setSeason((prev) => {
        if (
          prev &&
          prev.active === next.active &&
          prev.year === next.year &&
          prev.phase === next.phase &&
          prev.targetMs === next.targetMs
        ) {
          return prev;
        }
        return next;
      });
    };

    syncSeason();
    const id = window.setInterval(syncSeason, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SNOW_STORAGE_KEY);
      if (saved === "0") setSnowEnabled(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (variant !== "floating" || !season?.active || !season.isCountdown) {
      return;
    }
    const update = () => setTimeLeft(computeNewYearTimeLeft(season.targetMs));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [variant, season]);

  // On mobile, landing pages reveal a fixed bottom CTA bar after scrolling past
  // the hero — lift the capsule only while scrolled so it neither covers hero
  // buttons at y=0 nor collides with the sticky mobile bar further down.
  useEffect(() => {
    if (variant !== "floating" || !season?.active) return;
    const onScroll = () => setMobileLifted(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant, season?.active]);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SNOW_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const triggerSparkle = useCallback(() => {
    if (!snowEnabled) {
      setSnowEnabled(true);
      try {
        window.localStorage.setItem(SNOW_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("dnk-ny-sparkle", {
          detail: {
            x: window.innerWidth * 0.5,
            y: Math.min(260, window.innerHeight * 0.32),
            count: 58,
            double: true,
          },
        })
      );
    }, 60);
  }, [snowEnabled]);

  // Off-season (Jan 4 – Dec 25 GST) or before client mount: render nothing at all
  if (!season || !season.active) return null;

  if (variant === "floating") {
    const sideClass =
      align === "right" ? "right-3 md:right-4" : "left-3 md:left-4";
    const mobileBottomClass = mobileLifted
      ? "bottom-[78px] md:bottom-5"
      : "bottom-3 md:bottom-5";

    return (
      <>
        <NewYearSnowCanvas
          enabled={snowEnabled}
          celebrateAllDay={season.isNewYearsDay}
        />

        <div
          dir="ltr"
          role="region"
          aria-label={`New Year ${season.year} controls`}
          className={`ny-floating-capsule fixed ${mobileBottomClass} ${sideClass} z-40 inline-flex items-center gap-1.5 rounded-full p-1 pr-2.5 text-white/90 transition-[bottom] duration-300`}
        >
          <button
            type="button"
            onClick={triggerSparkle}
            title={`Celebrate New Year ${season.year}`}
            aria-label={`Celebrate New Year ${season.year} with sparkle burst`}
            className="ny-year-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] uppercase shrink-0 cursor-pointer"
          >
            <SparkleIcon className="w-3 h-3" />
            <span>{season.year}</span>
          </button>

          {season.isCountdown && timeLeft && !timeLeft.reached ? (
            <span className="hidden sm:inline-flex items-center gap-1 px-1 text-[10.5px] font-semibold tabular-nums text-[#ffe8a8]">
              <span>{timeLeft.days}d</span>
              <span className="text-white/35">:</span>
              <span>{timeLeft.hours}h</span>
              <span className="text-white/35">:</span>
              <span>{timeLeft.mins}m</span>
              <span className="text-white/35">:</span>
              <span>{timeLeft.secs}s</span>
            </span>
          ) : (
            <span className="hidden sm:inline px-1 text-[10.5px] font-semibold tracking-wider uppercase text-[#ffe8a8]">
              Cheers to {season.year}
            </span>
          )}

          <span className="h-4 w-px bg-white/15 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleSnow}
            aria-pressed={snowEnabled}
            aria-label={snowEnabled ? "Turn off snowfall effect" : "Turn on snowfall effect"}
            className="ny-capsule-btn inline-flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 text-[10.5px] font-semibold tracking-wider uppercase text-white/90 hover:text-white cursor-pointer"
          >
            <SnowflakeIcon active={snowEnabled} />
            <span className="hidden sm:inline">{snowEnabled ? "On" : "Off"}</span>
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <NewYearGreetingBar season={season} onCelebrate={triggerSparkle} />
      <NewYearSnowCanvas
        enabled={snowEnabled}
        celebrateAllDay={season.isNewYearsDay}
      />

      {/* Minimal frosted snow toggle pill — bottom-left so it never overlaps
          the floating Call/ChatBot widgets on bottom-right */}
      <button
        type="button"
        onClick={toggleSnow}
        aria-pressed={snowEnabled}
        aria-label={snowEnabled ? "Turn off snowfall effect" : "Turn on snowfall effect"}
        className="ny-snow-toggle fixed bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-wider uppercase text-white/90 cursor-pointer"
      >
        <SnowflakeIcon active={snowEnabled} />
        <span className="hidden sm:inline">{snowEnabled ? "Snow On" : "Snow Off"}</span>
      </button>
    </>
  );
}
