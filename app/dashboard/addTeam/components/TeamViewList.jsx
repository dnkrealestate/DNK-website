"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { userTeamServices } from "@/services/teamServices";
import { MdDelete, MdModeEditOutline, MdGroups } from "react-icons/md";
import Swal from "sweetalert2";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

const TeamViewList = (props) => {
  const { setCreateTeam, submit, params } = props;
  const [teamList, setTeamList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 20;

  const pathname = usePathname();
  const isManagePage = pathname === "/dashboard/addTeam";
  const { getTeamListR, deleteTeamList } = userTeamServices();

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getTeamListR();
      if (response?.data && Array.isArray(response.data)) {
        const sorted = response.data.sort((a, b) => {
          const orderA = Number(a.ordernumber);
          const orderB = Number(b.ordernumber);
          const hasOrderA = a.ordernumber !== "" && a.ordernumber !== null && a.ordernumber !== undefined && !isNaN(orderA);
          const hasOrderB = b.ordernumber !== "" && b.ordernumber !== null && b.ordernumber !== undefined && !isNaN(orderB);
          if (hasOrderA && hasOrderB) return orderA - orderB;
          if (hasOrderA) return -1;
          if (hasOrderB) return 1;
          return 0;
        });
        setTeamList(sorted);
      } else {
        setTeamList([]);
      }
    } catch (err) {
      console.error("Error fetching team list:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setCreateTeam({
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
      ordernumber: data.ordernumber,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete team member?",
      text: `${name || "This member"} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteTeamList(id);
      if (response.success) {
        setTeamList((prev) => prev.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Member deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      }
    } catch (err) {
      console.error("Delete error:", err);
      Swal.fire("Error", "Could not delete team member.", "error");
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
    <div>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Team Members{" "}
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
            placeholder="Search team members..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Phone</th>
                {isManagePage && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableSkeletonRows cols={isManagePage ? 7 : 6} rows={5} />
              ) : currentItems.length > 0 ? (
                currentItems.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3 text-xs font-semibold tabular-nums text-slate-500">
                      {data.ordernumber ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      {data.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {data.position || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {data.department ? (
                        <Badge tone="info">{data.department}</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {data.specialization || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-slate-600">
                      {data.phone || "—"}
                    </td>
                    {isManagePage && (
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(data)}
                            title="Edit member"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                          >
                            <MdModeEditOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(data._id, data.name)}
                            title="Delete member"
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
                  <td colSpan={isManagePage ? 7 : 6}>
                    <EmptyState
                      icon={MdGroups}
                      title="No team members found"
                      description="Use the form above to add a team member."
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
};

export default TeamViewList;
