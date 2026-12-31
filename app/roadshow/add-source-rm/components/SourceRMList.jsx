"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MdDelete, MdModeEditOutline, MdPersonAdd } from "react-icons/md";
import Swal from "sweetalert2";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";
import { SearchInput } from "@/app/dashboard/components/ui/Field";
import { TableSkeletonRows } from "@/app/dashboard/components/ui/Skeleton";

const SourceRMList = (props) => {
  const { setAddSourceRM, submit } = props;
  const [sourceRMList, setSourceRMList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { getSourceRM, deleteSourceRM } = userRoadshowServices();

  useEffect(() => {
    getSourceRMData();
  }, [submit]);

  const getSourceRMData = async () => {
    setLoading(true);
    try {
      const response = await getSourceRM();
      if (response.success) {
        const sortedProjects = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setSourceRMList(sortedProjects);
      }
    } catch (err) {
      console.error("Error fetching sourceRM data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setAddSourceRM({
      id: data._id,
      name: data.name,
      email: data.email,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete source RM?",
      text: `${name || "This RM"} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteSourceRM(id);
      if (response.success) {
        setSourceRMList((prevList) => prevList.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Source RM removed",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed", "Failed to delete.", "error");
      }
    } catch (err) {
      console.error("Error during deletion:", err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return sourceRMList;
    return sourceRMList.filter(
      (r) =>
        (r.name || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q)
    );
  }, [sourceRMList, searchTerm]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">
          All Source RMs{" "}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {filtered.length}
          </span>
        </h3>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search name or email..."
        />
      </div>

      <div className="dnk-admin-scroll overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <TableSkeletonRows cols={3} rows={4} />
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <EmptyState
                    icon={MdPersonAdd}
                    title="No source RMs found"
                    description="Add relationship managers using the form above."
                  />
                </td>
              </tr>
            ) : (
              filtered.map((data) => (
                <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {data.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{data.email}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(data)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                        title="Edit RM"
                      >
                        <MdModeEditOutline className="text-base" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(data._id, data.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        title="Delete RM"
                      >
                        <MdDelete className="text-base" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default SourceRMList;
