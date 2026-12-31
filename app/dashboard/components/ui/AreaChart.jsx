"use client";

import { useMemo, useState, useId } from "react";
import { MdBarChart, MdShowChart } from "react-icons/md";
import { formatBucketLabel } from "../../utils/timeSeries";

function niceMax(value) {
  if (value <= 4) return 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / magnitude;
  if (normalized <= 1.5) return 1.5 * magnitude;
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 3) return 3 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  if (normalized <= 8) return 8 * magnitude;
  return 10 * magnitude;
}

export default function AreaChart({
  series = [],
  valueKey = "views",
  granularity = "day",
  unitSingular = "view",
  unitPlural = "views",
  accentColor = "#0D9488",
  height = 220,
  defaultMode = "area",
  title,
  subtitle,
}) {
  const [mode, setMode] = useState(defaultMode);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const gradientId = useId().replace(/:/g, "");

  const stats = useMemo(() => {
    const vals = series.map((d) => Number(d[valueKey] || 0));
    const total = vals.reduce((a, b) => a + b, 0);
    const peak = vals.length ? Math.max(...vals) : 0;
    const avg = vals.length ? Math.round(total / vals.length) : 0;
    const yMax = niceMax(peak);
    return { total, peak, avg, yMax };
  }, [series, valueKey]);

  // SVG coordinate system
  const width = 680;
  const padLeft = 40;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 10;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = useMemo(() => {
    if (!series.length) return [];
    return series.map((d, i) => {
      const val = Number(d[valueKey] || 0);
      const x =
        series.length === 1
          ? padLeft + innerW / 2
          : padLeft + (i / (series.length - 1)) * innerW;
      const y = padTop + innerH - (val / stats.yMax) * innerH;
      return { x, y, val, item: d };
    });
  }, [series, valueKey, innerW, innerH, stats.yMax]);

  const { linePath, areaPath } = useMemo(() => {
    if (!points.length) return { linePath: "", areaPath: "" };
    if (points.length === 1) {
      const p = points[0];
      return {
        linePath: `M ${p.x} ${p.y}`,
        areaPath: `M ${p.x} ${padTop + innerH} L ${p.x} ${p.y} Z`,
      };
    }
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    const base = padTop + innerH;
    const area = `${d} L ${points[points.length - 1].x} ${base} L ${points[0].x} ${base} Z`;
    return { linePath: d, areaPath: area };
  }, [points, innerH]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padTop + innerH - t * innerH,
    label: Math.round(t * stats.yMax),
  }));

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;
  const midIdx = Math.floor((series.length - 1) / 2);

  return (
    <div>
      {(title || subtitle) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-3 pr-2 text-[11px] text-slate-500 sm:flex">
              <span>
                Peak <strong className="font-semibold text-slate-800">{stats.peak.toLocaleString()}</strong>
              </span>
              <span className="h-3 w-px bg-slate-200" />
              <span>
                Avg <strong className="font-semibold text-slate-800">{stats.avg.toLocaleString()}</strong>/{granularity}
              </span>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
              <button
                type="button"
                onClick={() => setMode("area")}
                title="Area chart"
                aria-label="Area chart"
                className={`rounded-md p-1.5 transition-all ${
                  mode === "area"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <MdShowChart className="text-sm" />
              </button>
              <button
                type="button"
                onClick={() => setMode("bar")}
                title="Bar chart"
                aria-label="Bar chart"
                className={`rounded-md p-1.5 transition-all ${
                  mode === "bar"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <MdBarChart className="text-sm" />
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === "area" ? (
        <div className="relative select-none" onMouseLeave={() => setHoveredIdx(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full overflow-visible"
            style={{ height }}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
                <stop offset="85%" stopColor={accentColor} stopOpacity="0.03" />
                <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((t, i) => (
              <g key={i}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={t.y}
                  y2={t.y}
                  stroke="#E2E8F0"
                  strokeDasharray={i === 0 ? "0" : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={t.y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {t.label >= 1000 ? `${(t.label / 1000).toFixed(1)}k` : t.label}
                </text>
              </g>
            ))}

            {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={accentColor}
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {hovered && (
              <g>
                <line
                  x1={hovered.x}
                  x2={hovered.x}
                  y1={padTop}
                  y2={padTop + innerH}
                  stroke={accentColor}
                  strokeDasharray="3 3"
                  strokeOpacity="0.55"
                  strokeWidth="1.25"
                />
                <circle
                  cx={hovered.x}
                  cy={hovered.y}
                  r="5"
                  fill="#FFFFFF"
                  stroke={accentColor}
                  strokeWidth="2.5"
                />
              </g>
            )}

            {points.map((p, i) => {
              const slotW = series.length > 1 ? innerW / (series.length - 1) : innerW;
              return (
                <rect
                  key={p.item.date}
                  x={Math.max(padLeft, p.x - slotW / 2)}
                  y={padTop}
                  width={slotW}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                />
              );
            })}
          </svg>

          {hovered && (
            <div
              className="pointer-events-none absolute top-0 z-20 -translate-x-1/2 rounded-xl border border-slate-700/60 bg-slate-900 px-3 py-1.5 text-xs text-white shadow-lg"
              style={{
                left: `${Math.min(Math.max((hovered.x / width) * 100, 12), 88)}%`,
              }}
            >
              <p className="whitespace-nowrap font-medium text-slate-300">
                {formatBucketLabel(hovered.item, granularity)}
              </p>
              <p className="whitespace-nowrap font-bold tabular-nums text-white">
                {hovered.val.toLocaleString()} {hovered.val === 1 ? unitSingular : unitPlural}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          className="relative flex items-end gap-[4px] border-b border-slate-200 px-1 pt-6"
          style={{ height }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {series.map((d, i) => {
            const val = Number(d[valueKey] || 0);
            const heightPct = Math.max((val / stats.yMax) * 100, val > 0 ? 4 : 1.5);
            const isHovered = hoveredIdx === i;
            return (
              <div
                key={d.date}
                className="relative flex h-full flex-1 items-end"
                onMouseEnter={() => setHoveredIdx(i)}
              >
                {isHovered && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-slate-700/60 bg-slate-900 px-3 py-1.5 text-xs text-white shadow-lg">
                    <p className="font-medium text-slate-300">
                      {formatBucketLabel(d, granularity)}
                    </p>
                    <p className="font-bold tabular-nums text-white">
                      {val.toLocaleString()} {val === 1 ? unitSingular : unitPlural}
                    </p>
                  </div>
                )}
                <div
                  className="w-full rounded-t-md transition-all duration-150"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: isHovered ? "#0F2C45" : accentColor,
                    opacity: hoveredIdx !== null && !isHovered ? 0.55 : 1,
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {series.length > 0 && (
        <div className="mt-2.5 flex justify-between px-1 text-[11px] font-medium text-slate-400">
          <span>{formatBucketLabel(series[0], granularity)}</span>
          {series.length > 4 && (
            <span className="hidden sm:inline">
              {formatBucketLabel(series[midIdx], granularity)}
            </span>
          )}
          <span>{formatBucketLabel(series[series.length - 1], granularity)}</span>
        </div>
      )}
    </div>
  );
}
