"use client";

import { useEffect, useState } from "react";
import {
  MdAdd,
  MdClose,
  MdContentCopy,
  MdDeleteOutline,
  MdCloudUpload,
  MdCheckCircle,
  MdErrorOutline,
  MdSave,
  MdLayers,
} from "react-icons/md";
import Swal from "sweetalert2";
import { useProjectServices } from "@/services/projectServices";
import { userPartnerServices } from "@/services/partnerServices";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";

const MAX_ROWS = 20;

const STATUS_OPTIONS = [
  { value: "off-plan", label: "Off-Plan" },
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "sell", label: "Sell" },
];

const PROPERTY_TYPE_OPTIONS = [
  "",
  "Apartment",
  "Villa",
  "Townhouse",
  "Penthouse",
  "Duplex",
  "Commercial",
  "Land",
];

function createEmptyRow(defaults = {}) {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: defaults.status || "off-plan",
    projectname: "",
    developer: defaults.developer || "",
    developerlogo: defaults.developerlogo || "",
    startingprice: "",
    bedroom: "",
    handover: defaults.handover || "",
    locationname: defaults.locationname || "",
    type: defaults.type || "",
    isDraft: defaults.isDraft ?? true,
    thumbnail: null,
    previewUrl: null,
    rowStatus: "idle", // idle | saving | saved | error
    rowError: "",
  };
}

export default function BulkAddProjects({ open, onClose, onCreated }) {
  const { postProjectList } = useProjectServices();
  const { getPartnerR } = userPartnerServices();
  const [partners, setPartners] = useState([]);
  const [rows, setRows] = useState(() => [
    createEmptyRow(),
    createEmptyRow(),
    createEmptyRow(),
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open || partners.length > 0) return;
    getPartnerR()
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setPartners(
            res.data.sort((a, b) =>
              (a.partnername || "").localeCompare(b.partnername || "")
            )
          );
        }
      })
      .catch((err) => console.error("Failed to fetch developers:", err));
  }, [open]);

  if (!open) return null;

  const updateRow = (id, patch) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...patch,
              ...(r.rowStatus === "error" ? { rowStatus: "idle", rowError: "" } : {}),
            }
          : r
      )
    );
  };

  const handleDeveloperChange = (rowId, developerName) => {
    const partner = partners.find((p) => p.partnername === developerName);
    updateRow(rowId, {
      developer: developerName,
      developerlogo: partner?.image || "",
    });
  };

  const handleThumbnailChange = (rowId, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    updateRow(rowId, { thumbnail: file, previewUrl });
  };

  const addRow = () => {
    if (rows.length >= MAX_ROWS) {
      Swal.fire("Limit reached", `You can add up to ${MAX_ROWS} projects per batch.`, "info");
      return;
    }
    const last = rows[rows.length - 1];
    setRows((prev) => [
      ...prev,
      createEmptyRow(
        last
          ? {
              status: last.status,
              developer: last.developer,
              developerlogo: last.developerlogo,
              handover: last.handover,
              type: last.type,
              isDraft: last.isDraft,
            }
          : {}
      ),
    ]);
  };

  const duplicateRow = (row) => {
    if (rows.length >= MAX_ROWS) return;
    const copy = {
      ...row,
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      projectname: row.projectname ? `${row.projectname} Copy` : "",
      thumbnail: null,
      previewUrl: null,
      rowStatus: "idle",
      rowError: "",
    };
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.id === row.id);
      const next = prev.slice();
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const removeRow = (id) => {
    if (rows.length === 1) {
      setRows([createEmptyRow()]);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const activeRows = rows.filter((r) => r.rowStatus !== "saved");
  const savedCount = rows.filter((r) => r.rowStatus === "saved").length;

  const handleSaveAll = async () => {
    // Filter to rows that either have a name/price/developer entered or aren't completely blank
    const candidates = rows.filter(
      (r) =>
        r.rowStatus !== "saved" &&
        (r.projectname.trim() || r.developer.trim() || r.startingprice.trim())
    );

    if (candidates.length === 0) {
      Swal.fire(
        "Nothing to save",
        "Fill in at least one project's Name, Developer, and Starting Price.",
        "warning"
      );
      return;
    }

    // Validate required fields on candidate rows
    let hasValidationError = false;
    setRows((prev) =>
      prev.map((r) => {
        if (!candidates.some((c) => c.id === r.id)) return r;
        const missing = [];
        if (!r.status) missing.push("Status");
        if (!r.projectname.trim()) missing.push("Project Name");
        if (!r.developer.trim()) missing.push("Developer");
        if (!r.startingprice.trim()) missing.push("Starting Price");
        if (missing.length) {
          hasValidationError = true;
          return {
            ...r,
            rowStatus: "error",
            rowError: `Missing: ${missing.join(", ")}`,
          };
        }
        return r;
      })
    );

    if (hasValidationError) return;

    setSubmitting(true);
    let createdThisRun = 0;

    for (const row of candidates) {
      updateRow(row.id, { rowStatus: "saving", rowError: "" });
      try {
        const fd = new FormData();
        fd.append("status", row.status);
        fd.append("projectname", row.projectname.trim());
        fd.append("developer", row.developer);
        if (row.developerlogo) fd.append("developerlogo", row.developerlogo);
        fd.append("startingprice", row.startingprice.trim());
        if (row.bedroom.trim()) fd.append("bedroom", row.bedroom.trim());
        if (row.handover.trim()) fd.append("handover", row.handover.trim());
        if (row.locationname.trim()) fd.append("locationname", row.locationname.trim());
        if (row.type) fd.append("type", row.type);
        fd.append("isDraft", row.isDraft ? "true" : "false");
        fd.append("galleryMeta", "[]");
        fd.append("amenities", "{}");
        fd.append("customAmenities", "[]");
        if (row.thumbnail instanceof File) fd.append("thumbnail", row.thumbnail);

        const res = await postProjectList(fd);
        if (res?.success) {
          createdThisRun++;
          setRows((prev) =>
            prev.map((r) =>
              r.id === row.id ? { ...r, rowStatus: "saved", rowError: "" } : r
            )
          );
        } else {
          setRows((prev) =>
            prev.map((r) =>
              r.id === row.id
                ? {
                    ...r,
                    rowStatus: "error",
                    rowError: res?.message || "Save failed",
                  }
                : r
            )
          );
        }
      } catch (err) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id
              ? {
                  ...r,
                  rowStatus: "error",
                  rowError:
                    err?.response?.data?.message ||
                    err?.message ||
                    "Request failed",
                }
              : r
          )
        );
      }
    }

    setSubmitting(false);

    if (createdThisRun > 0) {
      onCreated?.();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Added ${createdThisRun} project${createdThisRun === 1 ? "" : "s"}`,
        showConfirmButton: false,
        timer: 3000,
      });
    }
  };

  const handleResetAll = () => {
    setRows([createEmptyRow(), createEmptyRow(), createEmptyRow()]);
  };

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/15 disabled:bg-slate-50 disabled:text-slate-400";

  return (
    <div
      className="fixed inset-0 z-[99990] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Add multiple projects"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <MdLayers className="text-xl" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Add Multiple Projects
              </h2>
              <p className="text-xs text-slate-500">
                Create up to {MAX_ROWS} listings at once, then open any project to add full galleries, amenities & FAQs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedCount > 0 && (
              <Badge tone="live" dot>
                {savedCount} saved
              </Badge>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-50"
            >
              <MdClose className="text-xl" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="dnk-admin-scroll flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="space-y-3">
            {rows.map((row, idx) => {
              const isSaved = row.rowStatus === "saved";
              const isSaving = row.rowStatus === "saving";
              const isError = row.rowStatus === "error";

              return (
                <div
                  key={row.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isSaved
                      ? "border-emerald-200 bg-emerald-50/50"
                      : isError
                      ? "border-rose-200 bg-rose-50/40"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {row.projectname.trim() || `Project #${idx + 1}`}
                      </span>
                      {isSaved && (
                        <Badge tone="live" dot>
                          <MdCheckCircle className="text-xs" /> Saved
                        </Badge>
                      )}
                      {isSaving && <Badge tone="info">Saving...</Badge>}
                      {isError && (
                        <Badge tone="error">
                          <MdErrorOutline className="text-xs" /> {row.rowError}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <label className="mr-2 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                        <input
                          type="checkbox"
                          checked={row.isDraft}
                          disabled={isSaved || isSaving}
                          onChange={(e) =>
                            updateRow(row.id, { isDraft: e.target.checked })
                          }
                          className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        Draft
                      </label>
                      <button
                        type="button"
                        disabled={submitting || rows.length >= MAX_ROWS}
                        onClick={() => duplicateRow(row)}
                        title="Duplicate row"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                      >
                        <MdContentCopy className="text-sm" />
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => removeRow(row.id)}
                        title="Remove row"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                      >
                        <MdDeleteOutline className="text-base" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    {/* Thumbnail */}
                    <div className="lg:col-span-1">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Thumb
                      </label>
                      <label
                        className={`relative flex h-[36px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition-colors hover:border-teal-500 hover:text-teal-600 ${
                          isSaved || isSaving ? "pointer-events-none opacity-60" : ""
                        }`}
                        title="Upload thumbnail"
                      >
                        {row.previewUrl ? (
                          <img
                            src={row.previewUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <MdCloudUpload className="text-base" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleThumbnailChange(row.id, e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>

                    {/* Status */}
                    <div className="lg:col-span-2">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Status *
                      </label>
                      <select
                        value={row.status}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { status: e.target.value })
                        }
                        className={inputCls}
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Project Name */}
                    <div className="lg:col-span-3">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Project Name *
                      </label>
                      <input
                        type="text"
                        value={row.projectname}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { projectname: e.target.value })
                        }
                        placeholder="e.g. Marina Crest Tower"
                        className={inputCls}
                      />
                    </div>

                    {/* Developer */}
                    <div className="lg:col-span-2">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Developer *
                      </label>
                      <select
                        value={row.developer}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          handleDeveloperChange(row.id, e.target.value)
                        }
                        className={inputCls}
                      >
                        <option value="">Select developer</option>
                        {partners.map((p) => (
                          <option key={p._id} value={p.partnername}>
                            {(p.partnername || "").replace(/-/g, " ")}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Starting Price */}
                    <div className="lg:col-span-2">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Starting Price *
                      </label>
                      <input
                        type="text"
                        value={row.startingprice}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { startingprice: e.target.value })
                        }
                        placeholder="AED 1.8M"
                        className={inputCls}
                      />
                    </div>

                    {/* Property Type */}
                    <div className="lg:col-span-2">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Property Type
                      </label>
                      <select
                        value={row.type}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { type: e.target.value })
                        }
                        className={inputCls}
                      >
                        <option value="">Optional</option>
                        {PROPERTY_TYPE_OPTIONS.filter(Boolean).map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Second row of quick fields */}
                    <div className="sm:col-span-1 lg:col-span-4">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Location
                      </label>
                      <input
                        type="text"
                        value={row.locationname}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { locationname: e.target.value })
                        }
                        placeholder="e.g. Dubai Creek Harbour"
                        className={inputCls}
                      />
                    </div>

                    <div className="sm:col-span-1 lg:col-span-4">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Bedrooms
                      </label>
                      <input
                        type="text"
                        value={row.bedroom}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { bedroom: e.target.value })
                        }
                        placeholder="e.g. 1, 2, 3 BR"
                        className={inputCls}
                      />
                    </div>

                    <div className="sm:col-span-1 lg:col-span-4">
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Handover
                      </label>
                      <input
                        type="text"
                        value={row.handover}
                        disabled={isSaved || isSaving}
                        onChange={(e) =>
                          updateRow(row.id, { handover: e.target.value })
                        }
                        placeholder="e.g. Q4 2028"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={submitting || rows.length >= MAX_ROWS}
            onClick={addRow}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 py-3.5 text-xs font-semibold text-slate-600 transition-colors hover:border-teal-500 hover:bg-teal-50/50 hover:text-teal-700 disabled:opacity-50"
          >
            <MdAdd className="text-base" /> Add Another Project Row ({rows.length}/{MAX_ROWS})
          </button>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={submitting}
              onClick={handleResetAll}
            >
              Reset Rows
            </Button>
            <span className="text-xs text-slate-500">
              {activeRows.length} unsaved · {savedCount} saved
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              disabled={submitting}
              onClick={onClose}
            >
              {savedCount > 0 ? "Done" : "Cancel"}
            </Button>
            <Button
              type="button"
              variant="accent"
              loading={submitting}
              onClick={handleSaveAll}
            >
              <MdSave className="text-base" />
              Save All Projects
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
