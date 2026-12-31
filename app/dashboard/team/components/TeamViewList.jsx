"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdDelete, MdModeEditOutline, MdGroups, MdPersonAdd } from "react-icons/md";
import Swal from "sweetalert2";
import { userTeamServices } from "../../../../services/teamServices";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

export default function TeamViewList({ setCreateTeam, submit, params }) {
  const pathname = usePathname();
  const isManagePage = pathname === "/dashboard/addTeam";
  const [teamList, setTeamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 20;
  const { getTeamListR, deleteTeamList } = userTeamServices();

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getTeamListR();
      if (response.success) {
        const sorted = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setTeamList(sorted);
      }
    } catch (err) {
      console.error("Failed to fetch team list:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setCreateTeam?.({
      id: data._id,
      image: data.image,
      sliderimg: data.sliderimg,
      name: data.name,
      position: data.position,
      experience: data.experience,
      specialization: data.specialization,
      language: data.language,
      email: data.email,
      phone: data.phone,
      department: data.department,
      aboutpara1: data.aboutpara1,
      aboutpara2: data.aboutpara2,
      aboutpara3: data.aboutpara3,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Remove team member?",
      text: `${name || "This member"} will be permanently deleted.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, remove",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteTeamList(id);
      if (response.success) {
        setTeamList((prevList) => prevList.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Team member removed",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed", "Could not delete team member.", "error");
      }
    } catch (err) {
      console.error("Error deleting team member:", err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return teamList
      .filter((data) => (!params ? true : data.status === params))
      .filter(
        (data) =>
          !q ||
          (data.name || "").toLowerCase().includes(q) ||
          (data.position || "").toLowerCase().includes(q) ||
          (data.department || "").toLowerCase().includes(q)
      );
  }, [teamList, params, searchTerm]);

  const offset = currentPage * itemsPerPage;
  const currentItems = filtered.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  return (
    <div className="space-y-5">
      {!isManagePage && (
        <PageHeader
          eyebrow="People / Directory"
          title="All Team"
          description="View all DNK Real Estate advisors, leadership, and staff members."
          badge={!loading && <Badge tone="default">{teamList.length} members</Badge>}
          actions={
            <Link href="/dashboard/addTeam">
              <Button variant="accent">
                <MdPersonAdd className="text-base" /> Manage Team
              </Button>
            </Link>
          }
        />
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Team Directory{" "}
            <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {filtered.length}
            </span>
          </h3>
          <SearchInput
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(0);
            }}
            placeholder="Search name, role, department..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Position</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Specialization</th>
                <th className="px-5 py-3">Phone</th>
                {isManagePage && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableSkeletonRows cols={isManagePage ? 6 : 5} rows={6} />
              ) : currentItems.length > 0 ? (
                currentItems.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                      {data.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {data.position || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      {data.department ? (
                        <Badge tone="info">{data.department}</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {data.specialization || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs tabular-nums text-slate-600">
                      {data.phone || "—"}
                    </td>
                    {isManagePage && (
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(data)}
                            title="Edit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                          >
                            <MdModeEditOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(data._id, data.name)}
                            title="Delete"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <MdDelete className="text-base" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isManagePage ? 6 : 5}>
                    <EmptyState
                      icon={MdGroups}
                      title="No team members found"
                      description={
                        searchTerm
                          ? `No results match "${searchTerm}".`
                          : "Add your first team member to populate the directory."
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination
        pageCount={pageCount}
        forcePage={currentPage}
        onPageChange={({ selected }) => setCurrentPage(selected)}
      />
    </div>
  );
}
