"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MdModeEditOutline, MdDelete, MdArticle } from "react-icons/md";
import Swal from "sweetalert2";
import { userNewsServices } from "@/services/newsServices";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

const ViewNewsList = ({ setCreateNews, submit, params }) => {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 30;

  const { getNewsR, deleteNews } = userNewsServices();

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getNewsR();
      if (response.success) {
        const sorted = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setNewsList(sorted);
      }
    } catch (err) {
      console.error("Failed to fetch news:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setCreateNews({
      id: data._id,
      newstitle: data.newstitle,
      newsthumbnail: data.newsthumbnail,
      published: data.published,
      newspara1: data.newspara1,
      newspara2: data.newspara2,
      newspara3: data.newspara3,
      newskeyword: data.newskeyword,
      newsdescription: data.newsdescription,
      newsurl: data.newsurl,
      type: data.type,
      alt: data.alt,
      isDraft: data.isDraft,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, title) => {
    const result = await Swal.fire({
      title: "Delete this article?",
      text: `"${title || "This article"}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete it",
    });

    if (!result.isConfirmed) return;
    try {
      const response = await deleteNews(id);
      if (response.success) {
        setNewsList((prevList) => prevList.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Article deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed!", response.message || "Delete failed.", "error");
      }
    } catch (err) {
      Swal.fire("Error", "An error occurred while deleting.", "error");
      console.error("Delete error:", err);
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return newsList
      .filter((data) => (!params ? true : data.status === params))
      .filter((data) => !q || (data.newstitle || "").toLowerCase().includes(q));
  }, [newsList, params, searchTerm]);

  const offset = currentPage * itemsPerPage;
  const currentItems = filtered.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  return (
    <div>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            All Articles{" "}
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
            placeholder="Search headlines..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Headline</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Publish Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableSkeletonRows cols={5} rows={5} />
              ) : currentItems.length > 0 ? (
                currentItems.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className="max-w-md px-5 py-3.5 font-semibold text-slate-900">
                      <span className="line-clamp-1">{data.newstitle}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {data.type ? (
                        <Badge tone="info">{data.type}</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                      {data.published || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {data.isDraft ? (
                        <Badge dot tone="draft">Draft</Badge>
                      ) : (
                        <Badge dot tone="live">Live</Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(data)}
                          title="Edit article"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                        >
                          <MdModeEditOutline className="text-base" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(data._id, data.newstitle)}
                          title="Delete article"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <MdDelete className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon={MdArticle}
                      title="No articles found"
                      description="Use the form above to publish your first article."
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

export default ViewNewsList;
