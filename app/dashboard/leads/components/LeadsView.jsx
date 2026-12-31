"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  MdContactMail,
  MdCall,
  MdSmartToy,
  MdPeopleAlt,
  MdChatBubbleOutline,
  MdClose,
  MdDelete,
  MdDownload,
  MdPieChart,
} from "react-icons/md";
import { RiWhatsappFill } from "react-icons/ri";
import Swal from "sweetalert2";
import { useLeadServices } from "@/services/leadServices";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import LiveIndicator from "../../components/ui/LiveIndicator";
import DateRangeSelect from "../../components/ui/DateRangeSelect";
import DeltaBadge from "../../components/ui/DeltaBadge";
import AreaChart from "../../components/ui/AreaChart";
import DonutChart from "../../components/ui/DonutChart";
import EmptyState from "../../components/ui/EmptyState";
import { SearchInput } from "../../components/ui/Field";
import { KpiSkeletonGrid, TableSkeletonRows, Skeleton } from "../../components/ui/Skeleton";
import { usePolling } from "../../hooks/usePolling";
import { bucketDailySeries } from "../../utils/timeSeries";

const POLL_INTERVAL_MS = 15000;

const KNOWN_STAFF_NUMBERS = {
  "+971555769195": "Dann",
  "+97145546904": "Waseem",
};

const TYPE_META = {
  form: {
    label: "Forms",
    fullLabel: "Form Submissions",
    icon: MdContactMail,
    iconBg: "bg-sky-50 text-sky-600",
    color: "#0284C7",
  },
  whatsapp_click: {
    label: "WhatsApp",
    fullLabel: "WhatsApp Clicks",
    icon: RiWhatsappFill,
    iconBg: "bg-emerald-50 text-emerald-600",
    color: "#059669",
  },
  call_click: {
    label: "Calls",
    fullLabel: "Call Clicks",
    icon: MdCall,
    iconBg: "bg-amber-50 text-amber-600",
    color: "#D97706",
  },
  chatbot: {
    label: "Chatbot",
    fullLabel: "Chatbot Leads",
    icon: MdSmartToy,
    iconBg: "bg-violet-50 text-violet-600",
    color: "#7C3AED",
  },
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "form", label: "Forms" },
  { value: "whatsapp_click", label: "WhatsApp" },
  { value: "call_click", label: "Calls" },
  { value: "chatbot", label: "Chatbot" },
];

// Lightweight sanitizer for chat transcripts (removes scripts/event handlers/js URLs)
function sanitizeChatHtml(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

function escapeCsvCell(val) {
  const str = val === null || val === undefined ? "" : String(val);
  // Prevent CSV formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function PhoneCell({ phone }) {
  if (!phone) return <span className="text-slate-400">—</span>;
  const staffName = KNOWN_STAFF_NUMBERS[phone];
  if (!staffName) return <span className="tabular-nums">{phone}</span>;
  return (
    <span className="tabular-nums">
      {phone} <span className="text-xs font-medium text-slate-400">({staffName})</span>
    </span>
  );
}

function StatTile({ icon: Icon, iconBg, label, value, current, previous }) {
  return (
    <Card className="flex items-center gap-3.5 p-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
        <Icon className="text-xl" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            {Number(value).toLocaleString()}
          </p>
          {current !== undefined && <DeltaBadge current={current} previous={previous} />}
        </div>
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
      </div>
    </Card>
  );
}

const SOURCE_TRUNCATE_LENGTH = 28;

function SourceCell({ source }) {
  const [expanded, setExpanded] = useState(false);
  const text = source || "—";

  if (!source) return <span className="text-slate-400">—</span>;
  if (text.length <= SOURCE_TRUNCATE_LENGTH) {
    return <span className="font-medium text-slate-800">{text}</span>;
  }

  return (
    <div className="max-w-[220px]">
      <p className={`font-medium text-slate-800 ${expanded ? "" : "truncate"}`}>{text}</p>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="text-[11px] font-semibold text-teal-700 hover:underline"
      >
        {expanded ? "Show less" : "Read more"}
      </button>
    </div>
  );
}

export default function LeadsView() {
  const { getLeads, getLeadsSummary, deleteLead } = useLeadServices();
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [newLeadIds, setNewLeadIds] = useState(new Set());
  const [chatDetail, setChatDetail] = useState(null);
  const knownIdsRef = useRef(null);
  const highlightTimerRef = useRef(null);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await getLeadsSummary(days);
      if (response.success) setSummary(response.data);
    } catch (err) {
      console.error("Failed to load leads summary:", err);
    } finally {
      setLoadingSummary(false);
    }
  }, [days]);

  const fetchLeads = useCallback(async () => {
    try {
      const response = await getLeads({ type: typeFilter || undefined, days });
      if (response.success) {
        const freshLeads = response.data;

        if (knownIdsRef.current) {
          const newOnes = freshLeads.filter((l) => !knownIdsRef.current.has(l._id));
          if (newOnes.length > 0) {
            setNewLeadIds(new Set(newOnes.map((l) => l._id)));
            newOnes.forEach((lead) => {
              Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: "New lead arrived",
                text: `${TYPE_META[lead.type]?.fullLabel || lead.type} — ${lead.source || "Unknown source"}`,
                showConfirmButton: false,
                timer: 6000,
                timerProgressBar: true,
              });
            });
            clearTimeout(highlightTimerRef.current);
            highlightTimerRef.current = setTimeout(() => setNewLeadIds(new Set()), 8000);
          }
        }
        knownIdsRef.current = new Set(freshLeads.map((l) => l._id));
        setLeads(freshLeads);
      }
    } catch (err) {
      console.error("Failed to load leads:", err);
    } finally {
      setLoadingLeads(false);
    }
  }, [typeFilter, days]);

  const handleFilterChange = (value) => {
    knownIdsRef.current = null;
    setLoadingLeads(true);
    setTypeFilter(value);
  };

  const handleRangeChange = (value) => {
    knownIdsRef.current = null;
    setLoadingSummary(true);
    setLoadingLeads(true);
    setDays(value);
  };

  const handleDeleteLead = async (lead) => {
    const result = await Swal.fire({
      title: "Delete this lead?",
      text: `${lead.name || lead.phone || "This lead"} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete it",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteLead(lead._id);
      if (response.success) {
        setLeads((prev) => prev.filter((l) => l._id !== lead._id));
        knownIdsRef.current?.delete(lead._id);
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Lead deleted",
          showConfirmButton: false,
          timer: 2500,
        });
      } else {
        Swal.fire("Failed", response.message || "Could not delete this lead.", "error");
      }
    } catch (err) {
      Swal.fire("Error", err?.response?.data?.message || "Something went wrong.", "error");
    }
  };

  const { lastUpdated: summaryUpdated } = usePolling(fetchSummary, {
    intervalMs: POLL_INTERVAL_MS,
    deps: [days],
  });
  const { lastUpdated, refreshing, refresh } = usePolling(fetchLeads, {
    intervalMs: POLL_INTERVAL_MS,
    deps: [typeFilter, days],
  });

  const countByType = useMemo(() => {
    const map = { form: 0, whatsapp_click: 0, call_click: 0, chatbot: 0 };
    (summary?.byType || []).forEach((t) => {
      if (map[t.type] !== undefined) map[t.type] = t.count;
    });
    return map;
  }, [summary]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        (l.name || "").toLowerCase().includes(q) ||
        (l.phone || "").toLowerCase().includes(q) ||
        (l.email || "").toLowerCase().includes(q) ||
        (l.source || "").toLowerCase().includes(q) ||
        (l.page || "").toLowerCase().includes(q)
    );
  }, [leads, searchTerm]);

  const handleExportCsv = () => {
    if (filteredLeads.length === 0) {
      Swal.fire("Nothing to export", "There are no leads matching your current view.", "info");
      return;
    }
    const headers = ["Date", "Type", "Source", "Name", "Phone", "Email", "Page", "Bedroom", "Location", "Developer", "Budget"];
    const rows = filteredLeads.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.type,
      l.source || "",
      l.name || "",
      l.phone || "",
      l.email || "",
      l.page || "",
      l.bedroom || "",
      l.location || "",
      l.developer || "",
      l.budget || "",
    ]);
    const csv = [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.map(escapeCsvCell).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dnk-leads-${days}d.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const { series, granularity } = summary
    ? bucketDailySeries(summary.dailyCounts, days, "count")
    : { series: [], granularity: "day" };

  const donutItems = Object.entries(TYPE_META).map(([key, meta]) => ({
    label: meta.label,
    value: countByType[key],
    color: meta.color,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview / Inquiries"
        title="Leads"
        description="Real-time form submissions, WhatsApp clicks, calls, and AI chatbot conversations."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <MdDownload className="text-base" /> Export CSV
            </Button>
            <LiveIndicator
              lastUpdated={lastUpdated || summaryUpdated}
              refreshing={refreshing}
              onRefresh={refresh}
            />
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateRangeSelect value={days} onChange={handleRangeChange} />
        <p className="text-xs font-medium text-slate-500">
          Auto-refreshing every 15s
        </p>
      </div>

      {loadingSummary ? (
        <div className="space-y-4">
          <KpiSkeletonGrid count={5} cols="sm:grid-cols-2 lg:grid-cols-5" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2"><Skeleton className="h-56 w-full" /></Card>
            <Card className="p-5"><Skeleton className="h-56 w-full" /></Card>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatTile
              icon={MdPeopleAlt}
              iconBg="bg-[#0F2C45]/10 text-[#0F2C45]"
              label="Total Leads"
              value={summary?.total ?? 0}
              current={summary?.total ?? 0}
              previous={summary?.previousTotal ?? 0}
            />
            {Object.entries(TYPE_META).map(([key, meta]) => (
              <StatTile
                key={key}
                icon={meta.icon}
                iconBg={meta.iconBg}
                label={meta.fullLabel}
                value={countByType[key]}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <AreaChart
                title="Leads Over Time"
                subtitle={`Grouped by ${granularity} · Hover to inspect counts`}
                series={series}
                valueKey="count"
                granularity={granularity}
                unitSingular="lead"
                unitPlural="leads"
                accentColor="#0F2C45"
                height={210}
              />
            </Card>
            <Card className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <MdPieChart className="text-sm" />
                </span>
                <h3 className="text-sm font-semibold text-slate-900">Channel Split</h3>
              </div>
              <DonutChart items={donutItems} centerLabel="Leads" />
            </Card>
          </div>
        </>
      )}

      {/* Leads Data Table */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Leads{" "}
              <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {filteredLeads.length}
              </span>
            </h3>
            <div className="inline-flex flex-wrap gap-0.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1">
              {FILTERS.map((f) => {
                const active = typeFilter === f.value;
                const count = f.value === "" ? summary?.total : countByType[f.value];
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => handleFilterChange(f.value)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                      active
                        ? "bg-white text-[#0F2C45] shadow-sm ring-1 ring-slate-200/60"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {f.label}
                    {typeof count === "number" && (
                      <span className={`ml-1.5 ${active ? "text-teal-700" : "text-slate-400"}`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, phone, source..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Page</th>
                <th className="px-5 py-3">Chat</th>
                <th className="px-5 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingLeads ? (
                <TableSkeletonRows cols={9} rows={6} />
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState
                      icon={MdPeopleAlt}
                      title="No leads found"
                      description={
                        searchTerm
                          ? `No results match "${searchTerm}". Try clearing your search.`
                          : "No leads recorded for the selected channel and period."
                      }
                    />
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const isNew = newLeadIds.has(lead._id);
                  return (
                    <tr
                      key={lead._id}
                      className={`text-slate-800 transition-colors duration-700 hover:bg-slate-50/80 ${
                        isNew ? "bg-emerald-50/70" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs tabular-nums text-slate-500">
                        <div className="flex items-center gap-2">
                          {isNew && (
                            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500" />
                          )}
                          {new Date(lead.createdAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge dot tone={lead.type}>
                          {TYPE_META[lead.type]?.label || lead.type}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <SourceCell source={lead.source} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-900">
                        {lead.name || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                        <PhoneCell phone={lead.phone} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                        {lead.email || <span className="text-slate-400">—</span>}
                      </td>
                      <td
                        className="max-w-[160px] truncate px-5 py-3.5 text-xs text-slate-500"
                        title={lead.page}
                      >
                        {lead.page || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        {lead.chatHistory?.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setChatDetail(lead)}
                            className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100"
                            title="View conversation"
                          >
                            <MdChatBubbleOutline className="text-sm" />
                            <span>{lead.chatHistory.length}</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead)}
                          title="Delete lead"
                          aria-label="Delete lead"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <MdDelete className="text-lg" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI Chat Transcript Modal */}
      {chatDetail && (
        <div
          className="dnk-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          onClick={() => setChatDetail(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <MdSmartToy className="text-xl" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {chatDetail.name || "Visitor"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {chatDetail.phone || "No phone captured"} · AI Agent Transcript
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatDetail(null)}
                aria-label="Close transcript"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
              >
                <MdClose className="text-lg" />
              </button>
            </div>

            {(chatDetail.bedroom || chatDetail.location || chatDetail.developer || chatDetail.budget) && (
              <div className="grid grid-cols-2 gap-2.5 border-b border-slate-100 bg-white px-5 py-3.5 text-xs">
                {[
                  { label: "Bedroom", val: chatDetail.bedroom },
                  { label: "Location", val: chatDetail.location },
                  { label: "Developer", val: chatDetail.developer },
                  { label: "Budget", val: chatDetail.budget },
                ].map((f) => (
                  <div key={f.label} className="rounded-xl bg-slate-50 px-3 py-2">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {f.label}
                    </span>
                    <span className="font-semibold text-slate-800">{f.val || "—"}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="dnk-admin-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {(chatDetail.chatHistory || []).map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "rounded-br-md bg-[#0F2C45] text-white"
                        : "rounded-bl-md border border-slate-100 bg-slate-50 text-slate-800"
                    }`}
                    dangerouslySetInnerHTML={{ __html: sanitizeChatHtml(m.content) }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
