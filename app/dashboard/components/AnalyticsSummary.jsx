"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  MdVisibility,
  MdPeople,
  MdTrendingUp,
  MdCircle,
  MdPeopleAlt,
  MdOpenInNew,
  MdDevices,
  MdPublic,
  MdLanguage,
  MdComputer,
  MdShare,
} from "react-icons/md";
import { useAnalyticsServices } from "@/services/analyticsServices";
import { useLeadServices } from "@/services/leadServices";
import Card from "./ui/Card";
import LiveIndicator from "./ui/LiveIndicator";
import DateRangeSelect from "./ui/DateRangeSelect";
import DeltaBadge from "./ui/DeltaBadge";
import AreaChart from "./ui/AreaChart";
import DonutChart from "./ui/DonutChart";
import EmptyState from "./ui/EmptyState";
import { KpiSkeletonGrid, Skeleton } from "./ui/Skeleton";
import { usePolling } from "../hooks/usePolling";
import { bucketDailySeries } from "../utils/timeSeries";

const POLL_INTERVAL_MS = 20000;

function KpiCard({
  icon: Icon,
  iconBg,
  label,
  value,
  sub,
  current,
  previous,
  pulse = false,
  href,
}) {
  const inner = (
    <Card
      hover={Boolean(href)}
      className="relative flex h-full flex-col justify-between overflow-hidden p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {value}
            </p>
            {pulse && (
              <span className="relative mb-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
            )}
          </div>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon className="text-xl" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="truncate text-xs text-slate-500">{sub}</span>
        {current !== undefined && (
          <DeltaBadge current={current} previous={previous} />
        )}
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}

function BreakdownCard({ title, icon: Icon, items = [], barColor = "bg-teal-600" }) {
  const total = items.reduce((sum, i) => sum + i.count, 0) || 1;
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && (
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Icon className="text-sm" />
            </span>
          )}
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
        {items.length > 0 && (
          <span className="text-[11px] font-medium text-slate-400">
            Top {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-400">No data yet</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const pct = Math.round((item.count / total) * 100);
            return (
              <li key={item.value}>
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span
                    className="truncate font-medium text-slate-700"
                    title={item.value}
                  >
                    {item.value || "Unknown"}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                    <span className="font-semibold text-slate-900">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="w-8 text-right text-[11px] text-slate-400">
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-300`}
                    style={{ width: `${(item.count / max) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default function AnalyticsSummary() {
  const { getAnalyticsSummary, getAllPageViews } = useAnalyticsServices();
  const { getLeadsSummary } = useLeadServices();
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState(null);
  const [leadSummary, setLeadSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allPages, setAllPages] = useState(null);
  const [loadingAllPages, setLoadingAllPages] = useState(false);
  const [showAllPages, setShowAllPages] = useState(false);

  const fetchSummary = useCallback(async () => {
    try {
      const [analyticsRes, leadsRes] = await Promise.allSettled([
        getAnalyticsSummary(days),
        getLeadsSummary(days),
      ]);
      if (analyticsRes.status === "fulfilled" && analyticsRes.value?.success) {
        setSummary(analyticsRes.value.data);
      }
      if (leadsRes.status === "fulfilled" && leadsRes.value?.success) {
        setLeadSummary(leadsRes.value.data);
      }
    } catch (err) {
      console.error("Failed to load analytics summary:", err);
    } finally {
      setLoading(false);
    }
  }, [days]);

  const { lastUpdated, refreshing, refresh } = usePolling(fetchSummary, {
    intervalMs: POLL_INTERVAL_MS,
    deps: [days],
  });

  const handleRangeChange = (value) => {
    setDays(value);
    setLoading(true);
    setShowAllPages(false);
    setAllPages(null);
  };

  const handleToggleAllPages = async () => {
    if (showAllPages) {
      setShowAllPages(false);
      return;
    }
    setShowAllPages(true);
    if (!allPages) {
      setLoadingAllPages(true);
      try {
        const response = await getAllPageViews(days);
        if (response.success) setAllPages(response.data);
      } catch (err) {
        console.error("Failed to load full page list:", err);
      } finally {
        setLoadingAllPages(false);
      }
    }
  };

  const periodLabel =
    days === 1 ? "last 24h" : days === 7 ? "last 7 days" : days === 30 ? "last 30 days" : days === 182 ? "last 6 months" : "last 12 months";

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-9 w-64 rounded-xl" />
          <Skeleton className="h-8 w-36 rounded-xl" />
        </div>
        <KpiSkeletonGrid count={4} cols="sm:grid-cols-2 lg:grid-cols-4" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <Skeleton className="mb-4 h-4 w-36" />
            <Skeleton className="h-52 w-full rounded-xl" />
          </Card>
          <Card className="p-5">
            <Skeleton className="mb-4 h-4 w-36" />
            <Skeleton className="h-52 w-full rounded-xl" />
          </Card>
        </div>
      </section>
    );
  }

  const hasTraffic = summary && summary.totalViews > 0;
  const totalLeads = leadSummary?.total ?? 0;

  if (!hasTraffic) {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Traffic & Performance</h2>
            <p className="text-xs text-slate-500">Live website analytics overview</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <DateRangeSelect value={days} onChange={handleRangeChange} />
            <LiveIndicator lastUpdated={lastUpdated} refreshing={refreshing} onRefresh={refresh} />
          </div>
        </div>
        <Card>
          <EmptyState
            icon={MdTrendingUp}
            title="No traffic recorded yet"
            description="Once visitors start browsing your website during this time range, views, devices, and referrers will appear here automatically."
          />
        </Card>
      </section>
    );
  }

  const { series, granularity } = bucketDailySeries(summary.dailyViews, days, "views");
  const maxPageViews = Math.max(...summary.topPages.map((p) => p.views), 1);
  const pageList = showAllPages ? allPages || [] : summary.topPages;
  const deviceItems = (summary.breakdowns?.device || []).map((d) => ({
    label: d.value || "Other",
    value: d.count,
  }));

  return (
    <section className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Traffic & Performance</h2>
          <p className="text-xs text-slate-500">
            Showing metrics for the {periodLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangeSelect value={days} onChange={handleRangeChange} />
          <LiveIndicator lastUpdated={lastUpdated} refreshing={refreshing} onRefresh={refresh} />
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={MdVisibility}
          iconBg="bg-sky-50 text-sky-600"
          label="Page Views"
          value={summary.totalViews.toLocaleString()}
          sub={`vs previous ${periodLabel}`}
          current={summary.totalViews}
          previous={summary.previousTotalViews}
        />
        <KpiCard
          icon={MdPeople}
          iconBg="bg-teal-50 text-teal-600"
          label="Unique Visitors"
          value={summary.totalVisitors.toLocaleString()}
          sub={`Distinct browsers (${periodLabel})`}
          current={summary.totalVisitors}
          previous={summary.previousTotalVisitors}
        />
        <KpiCard
          icon={MdPeopleAlt}
          iconBg="bg-violet-50 text-violet-600"
          label="Leads Captured"
          value={totalLeads.toLocaleString()}
          sub="Forms, WhatsApp, calls & chat"
          current={leadSummary ? totalLeads : undefined}
          previous={leadSummary?.previousTotal}
          href="/dashboard/leads"
        />
        <KpiCard
          icon={MdCircle}
          iconBg="bg-emerald-50 text-emerald-600"
          label="Active Right Now"
          value={summary.online.toLocaleString()}
          sub={summary.online === 1 ? "1 visitor on site" : `${summary.online} visitors on site`}
          pulse={summary.online > 0}
        />
      </div>

      {/* Primary Chart + Top Pages */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <AreaChart
            title="Page Views Over Time"
            subtitle={`Grouped by ${granularity} · Hover to inspect values`}
            series={series}
            valueKey="views"
            granularity={granularity}
            unitSingular="view"
            unitPlural="views"
            accentColor="#0D9488"
            height={230}
          />
        </Card>

        <Card className="flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {showAllPages ? "All Visited Pages" : "Most Visited Pages"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {showAllPages
                  ? `${pageList.length} tracked URLs`
                  : "Top 10 by page views"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleAllPages}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-700"
            >
              {showAllPages ? "Top 10" : "View all"}
            </button>
          </div>

          {loadingAllPages ? (
            <div className="space-y-3 py-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-7 w-full" />
              ))}
            </div>
          ) : pageList.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No page data yet.
            </p>
          ) : (
            <ul
              className={`dnk-admin-scroll space-y-3 ${
                showAllPages ? "max-h-[260px] overflow-y-auto pr-1" : ""
              }`}
            >
              {pageList.map((p, idx) => (
                <li key={p.path}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-slate-500">
                        {idx + 1}
                      </span>
                      <a
                        href={`https://www.dnkre.com${p.path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-w-0 items-center gap-1 truncate font-medium text-slate-700 hover:text-teal-700"
                        title={p.path}
                      >
                        <span className="truncate">
                          {p.path === "/" ? "Home" : p.path}
                        </span>
                        <MdOpenInNew className="shrink-0 text-[11px] opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-slate-900">
                      {p.views.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0F2C45] to-teal-500 transition-all duration-300"
                      style={{ width: `${(p.views / maxPageViews) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Device Donut + Detailed Breakdowns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <MdDevices className="text-sm" />
            </span>
            <h3 className="text-sm font-semibold text-slate-900">Device Mix</h3>
          </div>
          <DonutChart items={deviceItems} centerLabel="Visits" />
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          <BreakdownCard
            title="Top Countries"
            icon={MdPublic}
            items={summary.breakdowns?.country}
            barColor="bg-teal-600"
          />
          <BreakdownCard
            title="Referrers"
            icon={MdShare}
            items={summary.breakdowns?.referrer}
            barColor="bg-[#0F2C45]"
          />
          <BreakdownCard
            title="Browsers"
            icon={MdLanguage}
            items={summary.breakdowns?.browser}
            barColor="bg-indigo-500"
          />
          <BreakdownCard
            title="Operating Systems"
            icon={MdComputer}
            items={summary.breakdowns?.os}
            barColor="bg-[#CE8745]"
          />
        </div>
      </div>
    </section>
  );
}
