"use client";
import React, { useCallback, useRef, useState } from "react";
import HomeMegaSearch from "@/app/components/homeSearch/HomeMegaSearch";
import ProjectCard from "@/app/components/projectCard/ProjectCard";

export const ProjectGridList = ({
  partnerData,
  initialData,
  initialTotal,
}) => {
  // Seeded from the server-fetched ready-to-move list (see page.js) so first
  // paint already has real cards and filtering happens instantaneously in-memory.
  const allProjects = initialData || [];
  const [data, setData] = useState(allProjects);
  const [total, setTotal] = useState(initialTotal ?? allProjects.length);
  const clearFiltersRef = useRef(null);
  const gridRef = useRef(null);

  const handleResultsChange = useCallback((matched, meta) => {
    setData(matched);
    setTotal(matched.length);
    if (meta?.clearAll) clearFiltersRef.current = meta.clearAll;
  }, []);

  return (
    <>
      <HomeMegaSearch
        mode="listing"
        fixedStatus="buy"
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
              <span className="text-[#FFC700] font-semibold tabular-nums">{total}</span>{" "}
              ready-to-move project{total === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 px-1 sm:px-2">
            {data.length > 0 ? (
              data.map((item, index) => (
                <ProjectCard
                  key={item._id || item.projectname}
                  project={item}
                  priority={index < 3}
                  statusLabel="Ready to Move"
                />
              ))
            ) : (
              <div className="sm:col-span-2 lg:col-span-3 px-4 py-12 text-center rounded-2xl border border-white/10 bg-[#0d0e13]">
                <p className="text-white/70 text-sm m-0">No ready-to-move projects match your selected filters.</p>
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
        </div>
      </div>
    </>
  );
};

export default ProjectGridList;
