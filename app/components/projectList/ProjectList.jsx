"use client";

import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Keyboard } from "swiper/modules";
import { MdOutlineKeyboardDoubleArrowRight, MdChevronLeft, MdChevronRight } from "react-icons/md";
import "swiper/css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ProjectCard from "../projectCard/ProjectCard";

export default function ProjectList({
  projects = [],
  title = "Discover Featured Off-Plan Projects",
  subtitle = "In Dubai",
  viewMoreHref = "/off-plan-project",
  viewMoreLabel = "View More",
  listName = "Featured Off Plan Slider",
  maxItems = 6,
  autoplayDelay = 5000,
  priorityImages = true,
  subtleBg = false,
  bordered = false,
  emptyHide = false,
}) {
  const pathname = usePathname();
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const visibleProjects = projects.slice(0, maxItems);
  const totalSlides = visibleProjects.length;

  if (emptyHide && totalSlides === 0) return null;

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
        list_name: listName,
      });
    }
  };

  const handlePrev = () => swiperRef.current?.slidePrev();
  const handleNext = () => swiperRef.current?.slideNext();
  const handleDotClick = (index) => {
    if (!swiperRef.current) return;
    if (swiperRef.current.params?.loop) {
      swiperRef.current.slideToLoop(index);
    } else {
      swiperRef.current.slideTo(index);
    }
  };

  const formatNum = (n) => String(n).padStart(2, "0");

  return (
    <section
      className={`w-full flex items-center justify-center px-3 sm:px-4 xl:px-0 ${
        subtleBg ? "bg-[#07080d]" : "bg-[#040406]"
      } ${bordered ? "border-t border-white/[0.06]" : ""}`}
    >
      <div className="featureProject container max-w-[1240px] py-6 px-2 sm:px-4 md:py-10">
        {/* Modern Header Row with Integrated Slider Controls */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-4 sm:mb-6 px-1 sm:px-2">
          <div>
            <h2 className="text-white m-0">{title}</h2>
            <div className="flex items-end justify-start mt-1">
              <h3 className="load-text m-0 text-white">{subtitle}</h3>
              <span className="loadDot dot1"></span>
              <span className="loadDot dot2"></span>
              <span className="loadDot dot2"></span>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4">
            <Link
              href={viewMoreHref}
              className="inline-flex items-center gap-2 text-white/85 hover:text-[#FFC700] transition-colors font-medium text-[0.88rem] md:text-[0.95rem] whitespace-nowrap"
            >
              {viewMoreLabel}
              <MdOutlineKeyboardDoubleArrowRight
                className="arrow-r-bounce text-[1rem] md:text-[1.25rem] text-[#FFC700]"
                aria-label={title}
              />
            </Link>

            {totalSlides > 1 && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center rounded-full border border-white/10 bg-[#0d0e13] px-2.5 py-1 text-[11px] font-medium tabular-nums text-white/55">
                  <span className="font-semibold text-[#FFC700]">{formatNum(activeIndex + 1)}</span>
                  <span className="mx-1 text-white/25">/</span>
                  <span>{formatNum(totalSlides)}</span>
                </span>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={`Previous ${title}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAC25A]/30 bg-[#0d0e13] text-white/90 transition-all hover:border-[#FFC700] hover:bg-[#FFC700] hover:text-black hover:shadow-[0_6px_18px_-4px_rgba(250,194,90,0.5)] cursor-pointer"
                >
                  <MdChevronLeft className="text-xl" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={`Next ${title}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAC25A]/30 bg-[#0d0e13] text-white/90 transition-all hover:border-[#FFC700] hover:bg-[#FFC700] hover:text-black hover:shadow-[0_6px_18px_-4px_rgba(250,194,90,0.5)] cursor-pointer"
                >
                  <MdChevronRight className="text-xl" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modern Swiper Carousel (zero arrow overlap on cards, scoped ref navigation) */}
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            setActiveIndex(swiper.realIndex || 0);
          }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex || 0)}
          modules={[Autoplay, Keyboard]}
          autoplay={
            totalSlides > 3
              ? {
                  delay: autoplayDelay,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }
              : false
          }
          keyboard={{ enabled: true, onlyInViewport: true }}
          grabCursor={true}
          speed={650}
          watchSlidesProgress={true}
          observer={true}
          observeParents={true}
          loop={totalSlides > 3}
          spaceBetween={16}
          slidesPerView={1.08}
          breakpoints={{
            480: { slidesPerView: 1.4, spaceBetween: 16 },
            640: { slidesPerView: 2, spaceBetween: 18 },
            768: { slidesPerView: 2.35, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
          }}
          className="!px-1 sm:!px-2 !py-2"
        >
          {totalSlides > 0
            ? visibleProjects.map((data, index) => (
                <SwiperSlide key={data._id || data.projectname} className="!h-auto">
                  <ProjectCard
                    project={data}
                    priority={priorityImages && index < 3}
                    statusLabel="Under Construction"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 33vw"
                    onClick={(project) => {
                      pushProjectClick(project);
                      if (typeof window !== "undefined" && window.snaptr) {
                        window.snaptr("track", "CONTACT");
                      }
                    }}
                  />
                </SwiperSlide>
              ))
            : [...Array(3)].map((_, index) => (
                <SwiperSlide key={index}>
                  <div className="relative rounded-2xl border border-white/10 bg-[#0d0e13] animate-pulse overflow-hidden">
                    <div className="h-[245px] bg-white/10" />
                    <div className="p-5 space-y-3">
                      <div className="h-4 bg-white/10 rounded w-1/3" />
                      <div className="h-6 bg-white/15 rounded w-3/4" />
                      <div className="h-4 bg-white/10 rounded w-1/2" />
                      <div className="h-12 bg-white/5 rounded-xl" />
                    </div>
                  </div>
                </SwiperSlide>
              ))}
        </Swiper>

        {/* Modern Pill Progress Navigator Below Slider */}
        {totalSlides > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0d0e13] px-3 py-2">
              {visibleProjects.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item._id || idx}
                    type="button"
                    onClick={() => handleDotClick(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${item.projectname || "Project"}`}
                    aria-current={active ? "true" : undefined}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? "w-7 bg-gradient-to-r from-[#FFC700] to-[#CE8745] shadow-[0_0_12px_rgba(250,194,90,0.55)]"
                        : "w-2 bg-white/25 hover:bg-white/55"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
