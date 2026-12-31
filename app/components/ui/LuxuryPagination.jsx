"use client";

import React from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

function getPageItems(currentPage, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i);
  }
  const items = new Set([0, pageCount - 1, currentPage]);
  if (currentPage > 0) items.add(currentPage - 1);
  if (currentPage < pageCount - 1) items.add(currentPage + 1);
  if (currentPage <= 2) {
    items.add(1);
    items.add(2);
    items.add(3);
  }
  if (currentPage >= pageCount - 3) {
    items.add(pageCount - 2);
    items.add(pageCount - 3);
    items.add(pageCount - 4);
  }

  const sorted = [...items].filter((p) => p >= 0 && p < pageCount).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      out.push(`dots-${i}`);
    }
    out.push(sorted[i]);
  }
  return out;
}

export default function LuxuryPagination({
  currentPage = 0,
  pageCount = 0,
  totalItems = null,
  itemsPerPage = null,
  onPageChange,
  className = "",
}) {
  if (pageCount <= 1) return null;

  const isFirst = currentPage <= 0;
  const isLast = currentPage >= pageCount - 1;
  const pages = getPageItems(currentPage, pageCount);

  const rangeStart =
    totalItems != null && itemsPerPage != null ? currentPage * itemsPerPage + 1 : null;
  const rangeEnd =
    totalItems != null && itemsPerPage != null
      ? Math.min(totalItems, (currentPage + 1) * itemsPerPage)
      : null;

  const goTo = (page) => {
    if (page < 0 || page >= pageCount || page === currentPage) return;
    onPageChange?.({ selected: page });
  };

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col items-center gap-3 ${className}`}
    >
      <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#FAC25A]/20 bg-[#0d0e13]/95 p-1.5 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.9)]">
        {/* Previous */}
        <button
          type="button"
          onClick={() => goTo(currentPage - 1)}
          disabled={isFirst}
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-white/85 transition-all hover:border-[#FAC25A]/50 hover:bg-[#FAC25A]/10 hover:text-[#ffe5a0] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:bg-white/[0.03] disabled:hover:text-white/85 cursor-pointer"
        >
          <MdChevronLeft className="text-lg" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1 px-0.5">
          {pages.map((item) => {
            if (typeof item === "string") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="flex h-9 w-7 items-center justify-center text-xs text-white/40 select-none"
                >
                  &hellip;
                </span>
              );
            }
            const active = item === currentPage;
            return (
              <button
                key={item}
                type="button"
                onClick={() => goTo(item)}
                aria-current={active ? "page" : undefined}
                aria-label={`Page ${item + 1}`}
                className={`flex h-9 min-w-[36px] items-center justify-center rounded-xl px-2.5 text-xs tabular-nums transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#FFC700] to-[#CE8745] font-bold text-black shadow-[0_6px_18px_-4px_rgba(250,194,90,0.5)]"
                    : "border border-transparent font-medium text-white/75 hover:border-[#FAC25A]/35 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {item + 1}
              </button>
            );
          })}
        </div>

        {/* Next */}
        <button
          type="button"
          onClick={() => goTo(currentPage + 1)}
          disabled={isLast}
          aria-label="Next page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-white/85 transition-all hover:border-[#FAC25A]/50 hover:bg-[#FAC25A]/10 hover:text-[#ffe5a0] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:bg-white/[0.03] disabled:hover:text-white/85 cursor-pointer"
        >
          <span className="hidden sm:inline">Next</span>
          <MdChevronRight className="text-lg" />
        </button>
      </div>

      {/* Subtle range & page summary */}
      <p className="m-0 text-[11.5px] text-white/50 tabular-nums">
        Page <span className="font-semibold text-[#ffe5a0]">{currentPage + 1}</span> of{" "}
        <span className="font-semibold text-white/80">{pageCount}</span>
        {rangeStart != null && rangeEnd != null && totalItems != null && (
          <>
            {" "}
            &middot; Showing{" "}
            <span className="font-medium text-white/75">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of <span className="font-medium text-white/75">{totalItems}</span>
          </>
        )}
      </p>
    </nav>
  );
}
