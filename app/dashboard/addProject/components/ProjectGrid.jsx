"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  MdAdd,
  MdApartment,
  MdGridView,
  MdViewList,
  MdEdit,
  MdCalendarToday,
  MdLayers,
  MdWarningAmber,
  MdCheckCircle,
} from "react-icons/md";
import { useProjectServices } from "@/services/projectServices";
import { WWURL } from "@/url/axios";
import {
  RUNING_STATUS_OPTIONS,
  CONSTRUCTION_STATUS_OPTIONS,
  isHandoverPassed,
  normalizeRuningStatus,
  normalizeConstructionStatus,
} from "@/utils/projectStatus";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { SearchInput } from "../../components/ui/Field";
import { Skeleton } from "../../components/ui/Skeleton";
import BulkAddProjects from "./BulkAddProjects";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "off-plan", label: "Off-Plan" },
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "draft", label: "Drafts" },
  { value: "newlaunch", label: "New Launch" },
  { value: "soldout", label: "Sold Out" },
  { value: "past-handover", label: "Past Handover" },
];

const STATUS_TONE = { "off-plan": "off-plan", buy: "buy", rent: "rent", sell: "sell" };

function runingSelectClass(val) {
  if (val === "newlaunch") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (val === "soldout") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-slate-200 bg-white text-slate-600";
}

function constructionSelectClass(val) {
  if (val === "ready-to-move" || val === "handed-over" || val === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (val === "upcoming") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (val === "on-hold") {
    return "border-orange-200 bg-orange-50 text-orange-800";
  }
  if (val === "under-construction") {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  return "border-slate-200 bg-white text-slate-600";
}

export default function ProjectGrid() {
  const router = useRouter();
  const { getProjectSummaryListR, patchProjectQuickStatus } = useProjectServices();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [savingMap, setSavingMap] = useState({});
  const [toast, setToast] = useState(null); // { type: "success" | "error", text: string }

  const showToast = (type, text) => {
    setToast({ type, text });
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToast(null), 2600);
  };

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await getProjectSummaryListR();
      if (response.success) {
        setProjects(
          response.data.sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
          )
        );
      }
    } catch (err) {
      console.error("Failed to fetch project list:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQuickUpdate = async (project, patch) => {
    const id = project._id;
    const prevSnapshot = {
      runingstatus: project.runingstatus,
      constructionStatus: project.constructionStatus,
      status: project.status,
    };

    // Optimistic update so dropdowns feel instantaneous
    setProjects((prev) =>
      prev.map((p) => (p._id === id ? { ...p, ...patch } : p))
    );
    setSavingMap((prev) => ({ ...prev, [id]: true }));

    try {
      const res = await patchProjectQuickStatus(id, patch);
      if (!res?.success) {
        throw new Error(res?.message || "Update failed");
      }
      if (res.data) {
        setProjects((prev) =>
          prev.map((p) => (p._id === id ? { ...p, ...res.data } : p))
        );
      }
      showToast("success", `Updated ${project.projectname}`);
    } catch (err) {
      console.error("Quick status update failed:", err);
      // Roll back optimistic change
      setProjects((prev) =>
        prev.map((p) => (p._id === id ? { ...p, ...prevSnapshot } : p))
      );
      showToast("error", `Failed to update ${project.projectname}`);
    } finally {
      setSavingMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const counts = useMemo(() => {
    return {
      all: projects.length,
      "off-plan": projects.filter((p) => p.status === "off-plan").length,
      buy: projects.filter((p) => p.status === "buy").length,
      rent: projects.filter((p) => p.status === "rent").length,
      draft: projects.filter((p) => Boolean(p.isDraft)).length,
      newlaunch: projects.filter((p) => normalizeRuningStatus(p.runingstatus) === "newlaunch").length,
      soldout: projects.filter((p) => normalizeRuningStatus(p.runingstatus) === "soldout").length,
      "past-handover": projects.filter((p) => isHandoverPassed(p.handover)).length,
    };
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (filter === "all") return true;
        if (filter === "draft") return Boolean(p.isDraft);
        if (filter === "newlaunch") return normalizeRuningStatus(p.runingstatus) === "newlaunch";
        if (filter === "soldout") return normalizeRuningStatus(p.runingstatus) === "soldout";
        if (filter === "past-handover") return isHandoverPassed(p.handover);
        return p.status === filter;
      })
      .filter(
        (p) =>
          !q ||
          (p.projectname || "").toLowerCase().includes(q) ||
          (p.developer || "").toLowerCase().includes(q)
      );
  }, [projects, filter, searchTerm]);

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className={`fixed right-5 top-20 z-50 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg transition-all ${
            toast.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {toast.type === "error" ? (
            <MdWarningAmber className="text-base" />
          ) : (
            <MdCheckCircle className="text-base" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <PageHeader
        eyebrow="Content / Real Estate"
        title="Projects"
        description="Browse, filter, and quickly update launch tags, sold out status, and construction status."
        badge={
          !loading && (
            <Badge tone="default">{projects.length} total</Badge>
          )
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setBulkOpen(true)}>
              <MdLayers className="text-base" /> Add Multiple
            </Button>
            <Button variant="accent" onClick={() => router.push("/dashboard/addProject/new")}>
              <MdAdd className="text-lg" /> Add Project
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-0.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1">
          {FILTERS.map((f) => {
            const active = filter === f.value;
            const isPast = f.value === "past-handover";
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? isPast
                      ? "bg-amber-500 text-white shadow-sm"
                      : "bg-white text-[#0F2C45] shadow-sm ring-1 ring-slate-200/60"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {f.label}
                {!loading && (
                  <span
                    className={`ml-1.5 ${
                      active
                        ? isPast
                          ? "text-amber-100"
                          : "text-teal-700"
                        : "text-slate-400"
                    }`}
                  >
                    {counts[f.value] ?? 0}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search project or developer..."
            className="max-w-[240px]"
          />
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid view"
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <MdGridView className="text-base" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List view"
              aria-label="List view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <MdViewList className="text-base" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={MdApartment}
            title={projects.length === 0 ? "No projects yet" : "No matching projects"}
            description={
              projects.length === 0
                ? "Create your first property listing to showcase it on DNK Real Estate."
                : "Try adjusting your filter tab or clearing the search term."
            }
            action={
              projects.length === 0 ? (
                <Button variant="accent" onClick={() => router.push("/dashboard/addProject/new")}>
                  <MdAdd className="text-lg" /> Add Project
                </Button>
              ) : null
            }
          />
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((project) => {
            const runingVal = normalizeRuningStatus(project.runingstatus);
            const csVal = normalizeConstructionStatus(project.constructionStatus);
            const pastHandover = isHandoverPassed(project.handover);
            const isSaving = Boolean(savingMap[project._id]);

            return (
              <Card
                key={project._id}
                hover
                className="flex h-full flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => router.push(`/dashboard/addProject/${project._id}`)}
                  className="group relative h-36 w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-none"
                >
                  {project.isDraft && (
                    <Badge
                      dot
                      tone="draft"
                      className="absolute left-2.5 top-2.5 z-10 shadow-sm backdrop-blur-sm"
                    >
                      Draft
                    </Badge>
                  )}
                  <Badge
                    tone={STATUS_TONE[project.status] || "default"}
                    className="absolute right-2.5 top-2.5 z-10 shadow-sm"
                  >
                    {project.status || "—"}
                  </Badge>

                  {project.thumbnail ? (
                    <Image
                      src={WWURL + project.thumbnail}
                      alt={project.altthumbnail || project.projectname}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <MdApartment className="text-3xl text-slate-300" />
                    </div>
                  )}

                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 opacity-0 transition-all duration-200 group-hover:bg-slate-950/35 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow">
                      <MdEdit className="text-xs" /> Edit Full Details
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-3.5">
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/addProject/${project._id}`)}
                    className="text-left focus-visible:outline-none"
                  >
                    <h3 className="truncate text-sm font-semibold text-slate-900 transition-colors hover:text-teal-700">
                      {project.projectname}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {project.developer || "No developer set"}
                    </p>
                  </button>

                  {project.handover && (
                    <div className="mt-2 flex items-center justify-between gap-1.5 text-[11px] font-medium">
                      <span className="inline-flex items-center gap-1 text-slate-400 truncate">
                        <MdCalendarToday className="text-xs shrink-0" />
                        <span className="truncate">{project.handover}</span>
                      </span>
                      {pastHandover && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          <MdWarningAmber className="text-[11px]" />
                          Passed
                        </span>
                      )}
                    </div>
                  )}

                  {/* Quick Inline Status Controls */}
                  <div className="mt-auto pt-3">
                    <div className="space-y-2 border-t border-slate-100 pt-2.5">
                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Sales / Launch Tag
                      </label>
                      <select
                        disabled={isSaving}
                        value={runingVal}
                        onChange={(e) =>
                          handleQuickUpdate(project, { runingstatus: e.target.value })
                        }
                        className={`w-full rounded-lg border px-2 py-1 text-[11px] font-semibold outline-none transition-colors focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60 ${runingSelectClass(
                          runingVal
                        )}`}
                      >
                        {RUNING_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value || "none"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Construction Status
                      </label>
                      <select
                        disabled={isSaving}
                        value={csVal}
                        onChange={(e) =>
                          handleQuickUpdate(project, { constructionStatus: e.target.value })
                        }
                        className={`w-full rounded-lg border px-2 py-1 text-[11px] font-semibold outline-none transition-colors focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60 ${constructionSelectClass(
                          csVal
                        )}`}
                      >
                        {CONSTRUCTION_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value || "auto"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="dnk-admin-scroll overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Handover</th>
                  <th className="px-4 py-3">Launch / Sold Out</th>
                  <th className="px-4 py-3">Construction Status</th>
                  <th className="px-4 py-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((project) => {
                  const runingVal = normalizeRuningStatus(project.runingstatus);
                  const csVal = normalizeConstructionStatus(project.constructionStatus);
                  const pastHandover = isHandoverPassed(project.handover);
                  const isSaving = Boolean(savingMap[project._id]);

                  return (
                    <tr
                      key={project._id}
                      onClick={() => router.push(`/dashboard/addProject/${project._id}`)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            {project.thumbnail ? (
                              <Image
                                src={WWURL + project.thumbnail}
                                alt={project.altthumbnail || project.projectname}
                                fill
                                className="object-cover"
                                sizes="56px"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <MdApartment className="text-slate-300" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="block truncate font-semibold text-slate-900">
                              {project.projectname}
                            </span>
                            <span className="block truncate text-xs text-slate-500">
                              {project.developer || "—"}
                              {project.isDraft ? " · Draft" : ""}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={STATUS_TONE[project.status] || "default"}>
                          {project.status || "—"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-slate-600">{project.handover || "—"}</span>
                          {pastHandover && (
                            <span className="inline-flex w-fit items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Passed
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          disabled={isSaving}
                          value={runingVal}
                          onChange={(e) =>
                            handleQuickUpdate(project, { runingstatus: e.target.value })
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60 ${runingSelectClass(
                            runingVal
                          )}`}
                        >
                          {RUNING_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value || "none"} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          disabled={isSaving}
                          value={csVal}
                          onChange={(e) =>
                            handleQuickUpdate(project, { constructionStatus: e.target.value })
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60 ${constructionSelectClass(
                            csVal
                          )}`}
                        >
                          {CONSTRUCTION_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value || "auto"} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-teal-50 hover:text-teal-700">
                          <MdEdit className="text-base" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <BulkAddProjects
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onCreated={loadProjects}
      />
    </div>
  );
}
