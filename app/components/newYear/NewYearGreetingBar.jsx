"use client";

import { useEffect, useState } from "react";
import { computeNewYearTimeLeft } from "./newYearSchedule";

export function SparkleIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.5l2.1 7.2L21.5 11l-7.4 2.3L12 20.5l-2.1-7.2L2.5 11l7.4-2.3L12 1.5z" />
    </svg>
  );
}

export default function NewYearGreetingBar({ season, onCelebrate }) {
  const targetYear = season.year;
  const targetMs = season.targetMs;
  const dismissKey = `dnk_ny_${targetYear}_bar_dismissed`;

  const [dismissed, setDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() =>
    computeNewYearTimeLeft(targetMs)
  );

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(dismissKey) === "1");
    } catch {
      // Ignore storage failures
    }
  }, [dismissKey]);

  useEffect(() => {
    if (!season.isCountdown) {
      setTimeLeft({
        reached: true,
        days: "00",
        hours: "00",
        mins: "00",
        secs: "00",
      });
      return;
    }

    const update = () => setTimeLeft(computeNewYearTimeLeft(targetMs));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [season.isCountdown, targetMs]);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(dismissKey, "1");
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <div
      role="region"
      aria-label={`New Year ${targetYear} greeting`}
      className="ny-greeting-bar w-full overflow-hidden"
    >
      <div className="relative z-10 max-w-[1240px] mx-auto px-3 sm:px-4 py-2 min-h-[44px] flex flex-col items-center justify-center gap-1.5 sm:flex-row sm:justify-between sm:gap-4">
        {/* Top row on mobile (centered) / Left side on desktop */}
        <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 min-w-0 px-7 sm:px-0">
          <button
            type="button"
            onClick={onCelebrate}
            title={`Celebrate New Year ${targetYear}`}
            className="ny-year-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-bold tracking-[0.14em] uppercase shrink-0 cursor-pointer"
          >
            <SparkleIcon className="w-3 h-3" />
            <span>{targetYear}</span>
          </button>

          <p className="m-0 text-[12px] sm:text-[13px] font-medium text-white/90 whitespace-nowrap sm:truncate">
            <span className="ny-gold-text font-semibold">Happy New Year</span>
            <span className="hidden lg:inline text-white/60">
              {" "}
              · Wishing you a prosperous year in Dubai Real Estate
            </span>
          </p>
        </div>

        {/* Bottom row on mobile (centered uniform chips) / Right side on desktop (Dec 26–31 countdown or Jan 1–3 Cheers) */}
        <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-3 shrink-0">
          {season.isCountdown && !timeLeft.reached ? (
            <div
              className="flex items-center gap-1 text-[11px] tabular-nums"
              aria-label={`Countdown to New Year ${targetYear} Dubai time: ${timeLeft.days} days ${timeLeft.hours} hours ${timeLeft.mins} minutes ${timeLeft.secs} seconds`}
            >
              {[
                { value: timeLeft.days, label: "D" },
                { value: timeLeft.hours, label: "H" },
                { value: timeLeft.mins, label: "M" },
                { value: timeLeft.secs, label: "S" },
              ].map((unit, idx) => (
                <span key={unit.label} className="inline-flex items-center gap-1">
                  <span className="ny-countdown-chip inline-flex items-baseline justify-center gap-0.5 rounded-md min-w-[42px] sm:min-w-[40px] px-1.5 py-0.5">
                    <span className="font-semibold text-[#ffe8a8]">{unit.value}</span>
                    <span className="text-[9px] font-medium text-white/50">{unit.label}</span>
                  </span>
                  {idx < 3 && (
                    <span className="text-[10px] font-bold text-[#fac25a]/55 select-none" aria-hidden="true">
                      :
                    </span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#ffe8a8]">
              <SparkleIcon className="w-3 h-3 text-[#fac25a]" />
              Cheers to {targetYear}
            </span>
          )}

          {/* Pinned top-right on mobile so both rows stay perfectly centered */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss New Year banner"
            className="ny-dismiss-btn absolute right-2 top-1.5 sm:static w-7 h-7 rounded-full flex items-center justify-center text-white/55 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
