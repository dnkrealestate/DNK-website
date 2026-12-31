"use client";
import React, { useCallback, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import HomeMegaSearch from "@/app/components/homeSearch/HomeMegaSearch";
import ProjectCard from "@/app/components/projectCard/ProjectCard";
import LuxuryPagination from "@/app/components/ui/LuxuryPagination";

const ITEMS_PER_PAGE = 50;

export default function OffPlanProjectGridList({
  partnerData,
  initialData,
  initialTotal,
}) {
  // Seeded from the server-fetched full off-plan list (see page.js) so first
  // paint already has real cards and filtering happens instantaneously in-memory.
  const allProjects = initialData || [];
  const [data, setData] = useState(allProjects);
  const [total, setTotal] = useState(initialTotal ?? allProjects.length);
  const [currentPage, setCurrentPage] = useState(0);
  const clearFiltersRef = useRef(null);
  const gridRef = useRef(null);
  const pathname = usePathname();

  const handleResultsChange = useCallback((matched, meta) => {
    setData(matched);
    setTotal(matched.length);
    setCurrentPage(0);
    if (meta?.clearAll) clearFiltersRef.current = meta.clearAll;
  }, []);

  const handlePageClick = ({ selected }) => {
    setCurrentPage(selected);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // 🔥 GTM Project Click Event
  const pushProjectClick = (project) => {
    if (typeof window !== "undefined") {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "project_list_click",
        event_category: "Project Engagement",
        event_label: project.projectname,
        page_path: pathname,
        project_id: project._id,
        project_name: project.projectname,
        developer: project.developer,
        location: project.locationname,
        list_name: "Featured Off Plan Page",
      });
    }
  };

  const offset = currentPage * ITEMS_PER_PAGE;
  const currentItems = data.slice(offset, offset + ITEMS_PER_PAGE);
  const pageCount = Math.ceil(data.length / ITEMS_PER_PAGE);

  return (
    <>
      <HomeMegaSearch
        mode="listing"
        fixedStatus="off-plan"
        projects={allProjects}
        partners={partnerData}
        onResultsChange={handleResultsChange}
        syncUrl
        resultsContainerRef={gridRef}
      />

      <div ref={gridRef} className="about-section w-full bg-[#040406] flex items-center justify-center scroll-mt-20">
        <div className="container max-w-[1240px] pb-8 pt-2 px-3 sm:px-4 md:pb-12 relative">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 sm:px-2 mt-1 mb-4">
            <p className="m-0 text-white/60 text-xs">
              Showing <span className="text-white font-medium tabular-nums">{currentItems.length}</span> of{" "}
              <span className="text-[#FFC700] font-semibold tabular-nums">{total}</span>{" "}
              off-plan project{total === 1 ? "" : "s"}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 px-1 sm:px-2">
            {currentItems.length > 0 ? (
              currentItems.map((item, index) => (
                <ProjectCard
                  key={item._id || item.projectname}
                  project={item}
                  priority={index < 6}
                  statusLabel="Under Construction"
                  onClick={(project, slug) => {
                    pushProjectClick(project);
                    if (typeof window !== "undefined" && window.snaptr) {
                      window.snaptr("track", `PROJECT_CLICK : /projects/${slug}`);
                    }
                  }}
                />
              ))
            ) : (
              <div className="sm:col-span-2 lg:col-span-3 px-4 py-12 text-center rounded-2xl border border-white/10 bg-[#0d0e13]">
                <p className="text-white/70 text-sm m-0">No off-plan projects match your selected filters.</p>
                {clearFiltersRef.current && (
                  <button
                    type="button"
                    onClick={() => clearFiltersRef.current?.()}
                    className="mt-3 rounded-full bg-[#FFC700] px-5 py-2 text-xs font-semibold text-black hover:brightness-110 transition-all cursor-pointer"
                  >
                    Reset all filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Modern Luxury Page Navigator */}
          <LuxuryPagination
            currentPage={currentPage}
            pageCount={pageCount}
            totalItems={total}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageClick}
            className="mt-10"
          />
        </div>
      </div>
    </>
  );
}
