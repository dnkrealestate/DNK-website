"use client";

import { useCallback, useMemo, useState } from "react";
import {
  MdDns,
  MdStorage,
  MdCheckCircle,
  MdErrorOutline,
  MdWarningAmber,
  MdAccessTime,
} from "react-icons/md";
import { useSystemService } from "@/services/systemService";
import Card from "./ui/Card";
import Badge from "./ui/Badge";
import LiveIndicator from "./ui/LiveIndicator";
import { SearchInput } from "./ui/Field";
import { Skeleton } from "./ui/Skeleton";
import { usePolling } from "../hooks/usePolling";

const POLL_INTERVAL_MS = 10000;

function formatUptime(seconds) {
  if (!seconds && seconds !== 0) return "—";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

function StatusTile({ icon: Icon, label, ok, okLabel, badLabel, sub, extra }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          ok
            ? "bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/15"
            : "bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/15"
        }`}
      >
        <Icon className="text-xl" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <Badge dot tone={ok ? "live" : "error"}>
            {ok ? okLabel : badLabel}
          </Badge>
        </div>
        {sub && <p className="mt-1 truncate text-xs text-slate-500">{sub}</p>}
      </div>
      {extra}
    </Card>
  );
}

export default function ServerStatus() {
  const { getSystemStatus } = useSystemService();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);
  const [errorQuery, setErrorQuery] = useState("");

  const fetchStatus = useCallback(async () => {
    try {
      const response = await getSystemStatus();
      if (response.success) {
        setStatus(response.data);
        setUnreachable(false);
      }
    } catch (err) {
      console.error("Failed to fetch server status:", err);
      setUnreachable(true);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { lastUpdated, refreshing, refresh } = usePolling(fetchStatus, {
    intervalMs: POLL_INTERVAL_MS,
  });

  const errors = status?.recentErrors || [];
  const filteredErrors = useMemo(() => {
    const q = errorQuery.trim().toLowerCase();
    if (!q) return errors;
    return errors.filter(
      (e) =>
        (e.source || "").toLowerCase().includes(q) ||
        (e.message || "").toLowerCase().includes(q)
    );
  }, [errors, errorQuery]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">System Health</h2>
          <p className="text-xs text-slate-500">
            Backend API, MongoDB connectivity & recent runtime errors
          </p>
        </div>
        <LiveIndicator lastUpdated={lastUpdated} refreshing={refreshing} onRefresh={refresh} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="p-5"><Skeleton className="h-12 w-full" /></Card>
          <Card className="p-5"><Skeleton className="h-12 w-full" /></Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatusTile
              icon={MdDns}
              ok={!unreachable && status?.serverUp}
              okLabel="Online"
              badLabel="Unreachable"
              label="Backend API Server"
              sub={
                !unreachable && status
                  ? "Responding normally to health checks"
                  : "Could not reach the backend server"
              }
              extra={
                !unreachable &&
                status && (
                  <div className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-700 sm:flex">
                    <MdAccessTime className="text-slate-400" />
                    {formatUptime(status.uptimeSeconds)}
                  </div>
                )
              }
            />
            <StatusTile
              icon={MdStorage}
              ok={!unreachable && status?.mongoStatus === "connected"}
              okLabel="Connected"
              badLabel={status?.mongoStatus || "Disconnected"}
              label="MongoDB Database"
              sub={
                !unreachable && status?.mongoStatus === "connected"
                  ? "All read & write operations available"
                  : "Forms and admin pages may fail while disconnected"
              }
            />
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Recent Runtime Errors
                </h3>
                {errors.length > 0 ? (
                  <Badge tone="warning" dot>
                    {errors.length} recorded
                  </Badge>
                ) : (
                  <Badge tone="live" dot>
                    All clear
                  </Badge>
                )}
              </div>
              {errors.length > 0 && (
                <SearchInput
                  value={errorQuery}
                  onChange={(e) => setErrorQuery(e.target.value)}
                  placeholder="Filter errors..."
                  className="max-w-[220px]"
                />
              )}
            </div>

            {unreachable ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                  <MdErrorOutline className="text-2xl" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Unable to reach backend server
                </p>
                <p className="text-xs text-slate-500">
                  Verify that dnkserver.com is running and try refreshing.
                </p>
              </div>
            ) : errors.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                  <MdCheckCircle className="text-2xl" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Clean bill of health
                </p>
                <p className="text-xs text-slate-500">
                  Zero runtime errors recorded since the last server restart.
                </p>
              </div>
            ) : (
              <div className="dnk-admin-scroll max-h-80 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-sm">
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-2.5">Timestamp</th>
                      <th className="px-5 py-2.5">Source</th>
                      <th className="px-5 py-2.5">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredErrors.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-5 py-8 text-center text-slate-400">
                          No errors match &ldquo;{errorQuery}&rdquo;
                        </td>
                      </tr>
                    ) : (
                      filteredErrors.map((err, i) => (
                        <tr key={i} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-5 py-3 tabular-nums text-slate-500">
                            {new Date(err.at).toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3">
                            <Badge tone="error">
                              <MdWarningAmber className="text-[11px]" /> {err.source}
                            </Badge>
                          </td>
                          <td className="px-5 py-3 font-mono text-[11px] text-slate-700">
                            {err.message}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </section>
  );
}
