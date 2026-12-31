"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MdDelete,
  MdModeEditOutline,
  MdInsights,
  MdEvent,
  MdContentCopy,
  MdOpenInNew,
} from "react-icons/md";
import Swal from "sweetalert2";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";
import { SearchInput } from "@/app/dashboard/components/ui/Field";
import { TableSkeletonRows } from "@/app/dashboard/components/ui/Skeleton";

const RoadshowList = (props) => {
  const { setAddRoadshow, submit } = props;
  const [roadshowList, setRoadshowList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { getRoadshow, deleteRoadshow } = userRoadshowServices();
  const router = useRouter();

  useEffect(() => {
    getRoadshowData();
  }, [submit]);

  const getRoadshowData = async () => {
    setLoading(true);
    try {
      const response = await getRoadshow();
      if (response.success) {
        const sortedProjects = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setRoadshowList(sortedProjects);
      }
    } catch (err) {
      console.error("Error fetching roadshow data:", err);
    } finally {
      setLoading(false);
    }
  };

  const toSlug = (place) => (place || "").replace(/\s+/g, "-").toLowerCase();

  const handleEdit = (data) => {
    setAddRoadshow({
      id: data._id,
      name: data.name || "",
      address: data.address || "",
      date: data.date || "",
      date2: data.date2 || "",
      hotelName: data.hotelName || "",
      place: data.place || "",
      timezone: data.timezone || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyLink = async (place) => {
    const slug = toSlug(place);
    const url = `${window.location.origin}/link/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Registration link copied",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch {
      Swal.fire("Link", url, "info");
    }
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete this roadshow?",
      text: `"${name || "This roadshow"}" cannot be recovered.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete it",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteRoadshow(id);
      if (response.success) {
        setRoadshowList((prevList) => prevList.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Roadshow deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed", "Failed to delete the roadshow.", "error");
      }
    } catch (err) {
      console.error("Error during deletion:", err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return roadshowList;
    return roadshowList.filter(
      (d) =>
        (d.name || "").toLowerCase().includes(q) ||
        (d.place || "").toLowerCase().includes(q) ||
        (d.hotelName || "").toLowerCase().includes(q)
    );
  }, [roadshowList, searchTerm]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">
          All Roadshows{" "}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {filtered.length}
          </span>
        </h3>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search name, venue, city..."
        />
      </div>

      <div className="dnk-admin-scroll overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">Event Name</th>
              <th className="px-4 py-3">Venue &amp; Address</th>
              <th className="px-4 py-3">City / Timezone</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Live Tools</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <TableSkeletonRows cols={6} rows={4} />
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    icon={MdEvent}
                    title="No roadshows found"
                    description="Create a roadshow using the form above."
                  />
                </td>
              </tr>
            ) : (
              filtered.map((data) => {
                const slug = toSlug(data.place);
                return (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => router.push(`/link/${slug}`)}
                        className="group inline-flex items-center gap-1.5 text-left font-semibold text-slate-900 hover:text-teal-700"
                        title="Open public registration link"
                      >
                        <span>{data.name}</span>
                        <MdOpenInNew className="shrink-0 text-xs text-slate-400 group-hover:text-teal-600" />
                      </button>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-xs">
                      <p className="font-medium text-slate-800">{data.hotelName || "—"}</p>
                      <p className="truncate text-slate-500">{data.address || ""}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-800">{data.place || "—"}</p>
                      {data.timezone && (
                        <Badge tone="default" className="mt-1 text-[10px]">
                          {data.timezone}
                        </Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                      <p>{data.date || "—"}</p>
                      {data.date2 && <p className="text-slate-400">{data.date2}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => router.push(`/live/${slug}`)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100"
                          title="Open live TV scoreboard"
                        >
                          <MdInsights className="text-sm" /> Live
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(data.place)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          title="Copy registration link"
                        >
                          <MdContentCopy className="text-xs" /> Copy
                        </button>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(data)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                          title="Edit roadshow"
                        >
                          <MdModeEditOutline className="text-base" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(data._id, data.name)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          title="Delete roadshow"
                        >
                          <MdDelete className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default RoadshowList;
