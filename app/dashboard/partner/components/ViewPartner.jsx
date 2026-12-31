"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { MdDelete, MdModeEditOutline, MdBusinessCenter } from "react-icons/md";
import Swal from "sweetalert2";
import { userPartnerServices } from "@/services/partnerServices";
import addLogo from "@/public/assets/icons/addlogo.webp";
import { WWURL } from "@/url/axios";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

const ViewPartner = (props) => {
  const { setAddPartner, submit } = props;
  const pathname = usePathname();
  const isManagePage = pathname === "/dashboard/partner";
  const [partnerList, setPartnerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  const { getPartnerR, deletePartner } = userPartnerServices();

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getPartnerR();
      if (response.success) {
        const sorted = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setPartnerList(sorted);
      }
    } catch (err) {
      console.error("Error fetching partners:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setAddPartner({
      id: data._id,
      partnername: data.partnername?.replace(/-/g, " ") || "",
      image: data.image,
      partnerdescription: data.partnerdescription || "",
    });
    props.setImageUrl?.({ image: data.image ? WWURL + data.image : null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete developer?",
      text: `${(name || "This partner").replace(/-/g, " ")} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deletePartner(id);
      if (response.success) {
        setPartnerList((prev) => prev.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Developer deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      }
    } catch (err) {
      console.error("Error deleting partner:", err);
      Swal.fire("Error", "Could not delete developer.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return partnerList;
    return partnerList.filter((d) =>
      (d.partnername || "").replace(/-/g, " ").toLowerCase().includes(q)
    );
  }, [partnerList, searchTerm]);

  const offset = currentPage * itemsPerPage;
  const currentItems = filtered.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  return (
    <div>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            All Developers{" "}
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
            placeholder="Search developer..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Logo</th>
                <th className="px-5 py-3">Developer Name</th>
                <th className="px-5 py-3">Description</th>
                {isManagePage && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableSkeletonRows cols={isManagePage ? 4 : 3} rows={5} />
              ) : currentItems.length > 0 ? (
                currentItems.map((data, i) => (
                  <tr key={data._id || i} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <div className="flex h-12 w-28 items-center justify-center overflow-hidden rounded-lg bg-slate-900 p-1.5">
                        <Image
                          width={100}
                          height={40}
                          className="h-full w-full object-contain"
                          src={data.image ? WWURL + data.image : addLogo.src}
                          alt={data.partnername || "partner-logo"}
                        />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-900">
                      {data?.partnername?.replace(/-/g, " ") || "Unnamed Developer"}
                    </td>
                    <td className="max-w-md px-5 py-3 text-xs text-slate-600">
                      <p className="line-clamp-2">
                        {data?.partnerdescription || "No description provided."}
                      </p>
                    </td>
                    {isManagePage && (
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(data)}
                            title="Edit developer"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                          >
                            <MdModeEditOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(data._id, data.partnername)}
                            title="Delete developer"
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
                  <td colSpan={isManagePage ? 4 : 3}>
                    <EmptyState
                      icon={MdBusinessCenter}
                      title="No developers found"
                      description="Add partner developers using the form above."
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

export default ViewPartner;
