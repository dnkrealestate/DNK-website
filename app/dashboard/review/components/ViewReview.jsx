"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { MdDelete, MdModeEditOutline, MdRateReview } from "react-icons/md";
import Swal from "sweetalert2";
import { userReviewServices } from "@/services/reviewServices";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

const ViewReview = (props) => {
  const { setAddReview, submit } = props;
  const [reviewList, setReviewList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { getReviewR, deleteReview } = userReviewServices();

  const pathname = usePathname();
  const isManagePage = pathname === "/dashboard/review";

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getReviewR();
      if (response.success) {
        setReviewList(response.data);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setAddReview({
      id: data._id,
      image: data.image,
      name: data.name,
      message: data.message,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete review?",
      text: `The review from ${name || "this client"} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteReview(id);
      if (response.success) {
        setReviewList((prev) => prev.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Review deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      Swal.fire("Error", "Failed to delete review.", "error");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return reviewList;
    return reviewList.filter(
      (r) =>
        (r.name || "").toLowerCase().includes(q) ||
        (r.message || "").toLowerCase().includes(q)
    );
  }, [reviewList, searchTerm]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Published Reviews{" "}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {filtered.length}
          </span>
        </h3>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search reviews..."
        />
      </div>

      <div className="dnk-admin-scroll overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Message</th>
              {isManagePage && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <TableSkeletonRows cols={isManagePage ? 3 : 2} rows={4} />
            ) : filtered.length > 0 ? (
              filtered.map((data, i) => (
                <tr key={data._id || i} className="transition-colors hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {data.name}
                  </td>
                  <td className="max-w-xl px-5 py-3.5 text-xs text-slate-600">
                    <p className="line-clamp-3">{data.message}</p>
                  </td>
                  {isManagePage && (
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(data)}
                          title="Edit review"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                        >
                          <MdModeEditOutline className="text-base" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(data._id, data.name)}
                          title="Delete review"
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
                <td colSpan={isManagePage ? 3 : 2}>
                  <EmptyState
                    icon={MdRateReview}
                    title="No reviews yet"
                    description="Add your first client testimonial above."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default ViewReview;
