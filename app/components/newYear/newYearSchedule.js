// Annual looping New Year theme schedule in Dubai time (GST, Asia/Dubai, UTC+4).
// Active window every year (starts right after Christmas, Dec 25):
//   - Dec 26 00:00:00 – Dec 31 23:59:59 GST: Countdown to (year + 1), snowfall + sparkle button
//   - Jan 01 00:00:00 – Jan 01 23:59:59 GST: New Year's Day — continuous 24h sparkle bursts
//   - Jan 02 00:00:00 – Jan 03 23:59:59 GST: Post-New Year calm celebration + snowfall
//   - Jan 04 00:00:00 – Dec 25 23:59:59 GST: OFF completely (nothing rendered)
//
// Preview flags (work year-round):
//   - ?nydemo=1         -> Preview New Year's Day (Jan 1) full sparkle burst + greeting
//   - ?nydemo=countdown -> Preview Dec 26–31 countdown state

export const SEASON_START_MONTH = 12; // December
export const SEASON_START_DAY = 26; // Starts Dec 26 00:00 GST (after Christmas Dec 25)
export const SEASON_END_MONTH = 1; // January
export const SEASON_END_DAY = 3; // Active through end of Jan 3 (3 days: Jan 1, 2, 3); OFF Jan 4 00:00 GST
export const DUBAI_TZ = "Asia/Dubai";

let dubaiDateFormatter = null;

function getDubaiDateFormatter() {
  if (!dubaiDateFormatter) {
    dubaiDateFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: DUBAI_TZ,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    });
  }
  return dubaiDateFormatter;
}

export function getDubaiDateParts(date = new Date()) {
  try {
    const parts = getDubaiDateFormatter().formatToParts(date);

    const pick = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    return {
      year: pick("year"),
      month: pick("month"),
      day: pick("day"),
      hour: pick("hour") === 24 ? 0 : pick("hour"),
      minute: pick("minute"),
      second: pick("second"),
    };
  } catch {
    // Fallback to fixed UTC+4 offset if Intl timeZone is unavailable
    const gst = new Date(date.getTime() + 4 * 60 * 60 * 1000);
    return {
      year: gst.getUTCFullYear(),
      month: gst.getUTCMonth() + 1,
      day: gst.getUTCDate(),
      hour: gst.getUTCHours(),
      minute: gst.getUTCMinutes(),
      second: gst.getUTCSeconds(),
    };
  }
}

export function getNewYearSeasonState(date = new Date(), search = "") {
  const { year, month, day } = getDubaiDateParts(date);

  const demoParam = search
    ? new URLSearchParams(search).get("nydemo")
    : null;

  // Preview mode: simulate Jan 1 New Year's Day celebration
  if (demoParam === "1") {
    const targetYear = month >= SEASON_START_MONTH ? year + 1 : year;
    return {
      active: true,
      year: targetYear,
      phase: "new-years-day",
      isCountdown: false,
      isNewYearsDay: true,
      targetMs: Date.parse(`${targetYear}-01-01T00:00:00+04:00`),
      isDemo: true,
    };
  }

  // Preview mode: simulate Dec 26–31 countdown
  if (demoParam === "countdown") {
    const targetYear = month === 12 ? year + 1 : year + 1;
    const simulatedTargetMs =
      month === 12
        ? Date.parse(`${year + 1}-01-01T00:00:00+04:00`)
        : date.getTime() + (3 * 86400 + 9 * 3600 + 42 * 60 + 18) * 1000;
    return {
      active: true,
      year: targetYear,
      phase: "countdown",
      isCountdown: true,
      isNewYearsDay: false,
      targetMs: simulatedTargetMs,
      isDemo: true,
    };
  }

  // Dec 26–31 -> countdown to upcoming year (year + 1)
  if (month === SEASON_START_MONTH && day >= SEASON_START_DAY) {
    const targetYear = year + 1;
    return {
      active: true,
      year: targetYear,
      phase: "countdown",
      isCountdown: true,
      isNewYearsDay: false,
      targetMs: Date.parse(`${targetYear}-01-01T00:00:00+04:00`),
      isDemo: false,
    };
  }

  // Jan 1 -> full 24h New Year's Day celebration
  if (month === SEASON_END_MONTH && day === 1) {
    return {
      active: true,
      year,
      phase: "new-years-day",
      isCountdown: false,
      isNewYearsDay: true,
      targetMs: Date.parse(`${year}-01-01T00:00:00+04:00`),
      isDemo: false,
    };
  }

  // Jan 2–3 -> remaining 2 days of the 3-day New Year window (calm snowfall)
  if (month === SEASON_END_MONTH && day <= SEASON_END_DAY) {
    return {
      active: true,
      year,
      phase: "post-new-year",
      isCountdown: false,
      isNewYearsDay: false,
      targetMs: Date.parse(`${year}-01-01T00:00:00+04:00`),
      isDemo: false,
    };
  }

  // Jan 4 – Dec 25 -> theme completely OFF
  return {
    active: false,
    year: year + 1,
    phase: "off",
    isCountdown: false,
    isNewYearsDay: false,
    targetMs: Date.parse(`${year + 1}-01-01T00:00:00+04:00`),
    isDemo: false,
  };
}

export function computeNewYearTimeLeft(targetMs, nowMs = Date.now()) {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { reached: true, days: "00", hours: "00", mins: "00", secs: "00" };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return {
    reached: false,
    days: pad(days),
    hours: pad(hours),
    mins: pad(mins),
    secs: pad(secs),
  };
}
