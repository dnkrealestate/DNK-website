"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MdDelete, MdEventNote } from "react-icons/md";
import Swal from "sweetalert2";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";
import { SearchInput } from "@/app/dashboard/components/ui/Field";

export default function MeetingsList({ meetings = [] }) {
  const { deleteMeeting } = userRoadshowServices();
  const [meetingList, setMeetingList] = useState(meetings);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setMeetingList(meetings);
  }, [meetings]);

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete this meeting?",
      text: `The appointment for ${name || "this client"} will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteMeeting(id);
      if (response.success) {
        setMeetingList((prevList) => prevList.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Meeting deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed", "Failed to delete meeting.", "error");
      }
    } catch (err) {
      console.error("Error during deletion:", err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return meetingList;
    return meetingList.filter(
      (m) =>
        (m.fullName || "").toLowerCase().includes(q) ||
        (m.phone || "").toLowerCase().includes(q) ||
        (m.sourcedRm || "").toLowerCase().includes(q) ||
        (m.projectLocation || "").toLowerCase().includes(q)
    );
  }, [meetingList, searchTerm]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Scheduled Appointments{" "}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {filtered.length}
          </span>
        </h3>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search client, RM, phone..."
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MdEventNote}
          title="No matching meetings"
          description={
            searchTerm
              ? `No results match "${searchTerm}".`
              : "No meetings found for this month."
          }
        />
      ) : (
        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Source RM</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Project Location</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((data) => (
                <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-5 py-3.5">
                    {data.sourcedRm ? (
                      <Badge tone="info">{data.sourcedRm}</Badge>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-900">
                    {data.fullName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-slate-600">
                    {data.phone}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                    {data.email || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    <p className="font-semibold text-slate-800">{data.attendDate}</p>
                    <p className="text-slate-400">{data.attendTime}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {data.projectLocation || "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(data._id, data.fullName)}
                      title="Delete meeting"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <MdDelete className="text-base" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
