"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MdLocationPin,
  MdOutlineBed,
  MdOutlineCalendarToday,
  MdOutlineBusiness,
  MdArrowForward,
} from "react-icons/md";
import { WWURL } from "@/url/axios";
import DemoImage from "@/public/assets/icons/image_demo.webp";
import { getProjectUnitTypes } from "@/utils/projectFilters";
import { getProjectBadgeState } from "@/utils/projectStatus";

const generateSlug = (name) =>
  String(name || "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();

function formatDeveloperName(raw) {
  return String(raw || "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveThumbnailUrl(thumbnail) {
  if (!thumbnail) return DemoImage;
  const cleaned = String(thumbnail).trim();
  if (!cleaned) return DemoImage;
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) return cleaned;
  return `${WWURL}${cleaned.includes("/") ? cleaned : encodeURIComponent(cleaned)}`;
}

function formatBedroomValue(raw) {
  if (!raw) return "On Request";
  const cleaned = String(raw).trim();
  if (!cleaned) return "On Request";
  if (/br|bed|studio/i.test(cleaned)) return cleaned;
  return `${cleaned} BR`;
}

function formatHandoverValue(handover, isReady) {
  if (isReady && (!handover || /ready|complete/i.test(handover))) {
    return "Ready Now";
  }
  if (!handover) return isReady ? "Ready Now" : "TBA";
  return String(handover).trim() || (isReady ? "Ready Now" : "TBA");
}

function formatStartingPrice(raw) {
  if (!raw) return { label: "PRICE", value: "On Request" };
  const cleaned = String(raw).trim();
  if (!cleaned || /call|request|tba/i.test(cleaned)) {
    return { label: "PRICE", value: cleaned || "On Request" };
  }
  return { label: "STARTING FROM", value: cleaned };
}

export default function ProjectCard({
  project,
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  statusLabel,
  onClick,
  className = "",
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!project) return null;

  const slug = generateSlug(project.projectname);
  const isReady = project.status === "buy";
  const {
    showNewLaunch,
    showSoldOut,
    constructionBadge,
  } = getProjectBadgeState(project, statusLabel);

  const unitTypes = [...getProjectUnitTypes(project).values()];
  const visibleTypes = unitTypes.slice(0, 2);
  const extraTypesCount = Math.max(0, unitTypes.length - visibleTypes.length);

  const developerName = formatDeveloperName(project.developer);
  const bedroomValue = formatBedroomValue(project.bedroom);
  const handoverValue = formatHandoverValue(project.handover, isReady);
  const priceInfo = formatStartingPrice(project.startingprice);

  const badgeToneClass = (tone) => {
    if (tone === "emerald") return "border-emerald-400/40 bg-emerald-950/75 text-emerald-200";
    if (tone === "gold") return "border-[#FAC25A]/45 bg-[#FAC25A]/15 text-[#ffe5a0]";
    if (tone === "amber") return "border-amber-400/45 bg-amber-950/75 text-amber-200";
    return "border-white/25 bg-black/55 text-white/95";
  };

  const imgSrc = imgFailed ? DemoImage : resolveThumbnailUrl(project.thumbnail);
  const altText = project.projectname
    ? `${project.projectname}${project.altthumbnail ? `, ${project.altthumbnail}` : developerName ? ` by ${developerName}` : ""}`
    : "Dubai Property";

  return (
    <Link
      href={`/projects/${slug}`}
      onClick={() => onClick?.(project, slug)}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0d0e13] shadow-[0_12px_34px_-18px_rgba(0,0,0,0.9)] transition-all duration-300 hover:-translate-y-1 hover:border-[#FAC25A]/55 hover:shadow-[0_22px_50px_-20px_rgba(250,194,90,0.28)] ${className}`}
    >
      {/* Thumbnail Header */}
      <div className="relative h-[230px] sm:h-[245px] w-full shrink-0 overflow-hidden bg-[#14151b]">
        <Image
          src={imgSrc}
          alt={altText}
          fill
          priority={priority}
          sizes={sizes}
          quality={78}
          onError={() => setImgFailed(true)}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Readability Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0e13] via-[#0d0e13]/15 to-black/40"
        />

        {/* Top Badges Row */}
        <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {showNewLaunch && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E1E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white shadow-md">
                <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
                New Launch
              </span>
            )}
            {showSoldOut && (
              <span className="inline-flex items-center rounded-full bg-[#FF9900] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-black shadow-md">
                Sold Out
              </span>
            )}
          </div>

          {constructionBadge && (
            <span
              className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] backdrop-blur-sm ${badgeToneClass(
                constructionBadge.tone
              )}`}
            >
              {constructionBadge.label}
            </span>
          )}
        </div>

        {/* Bottom Price Overlay */}
        <div className="absolute inset-x-3.5 bottom-3 z-10 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/70 leading-none mb-1">
              {priceInfo.label}
            </span>
            <p className="m-0 text-[1.05rem] sm:text-[1.12rem] font-bold text-[#FFC700] leading-tight truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              {priceInfo.value}
            </p>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Property Type Chips */}
        {visibleTypes.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {visibleTypes.map((label) => (
              <span
                key={label}
                className="rounded-md border border-[#FAC25A]/25 bg-[#FAC25A]/[0.08] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.07em] text-[#ffe5a0]"
              >
                {label}
              </span>
            ))}
            {extraTypesCount > 0 && (
              <span className="text-[10px] font-medium text-white/45">
                +{extraTypesCount}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="m-0 text-[1.12rem] sm:text-[1.2rem] font-bold leading-snug tracking-tight text-white line-clamp-1 group-hover:text-[#FFC700] transition-colors">
          {project.projectname}
        </h3>

        {/* Developer */}
        {developerName && (
          <p className="m-0 mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#e0c182] line-clamp-1">
            <MdOutlineBusiness className="text-[#FAC25A] text-[0.95rem] shrink-0" aria-hidden="true" />
            <span className="truncate capitalize">{developerName}</span>
          </p>
        )}

        {/* Location */}
        {project.locationname && (
          <p className="m-0 mt-1 flex items-center gap-1.5 text-[12px] text-white/60 line-clamp-1">
            <MdLocationPin className="text-white/50 text-[0.95rem] shrink-0" aria-hidden="true" />
            <span className="truncate">{project.locationname}</span>
          </p>
        )}

        {/* Structured Info Strip: Bedrooms & Handover */}
        <div className="mt-3.5 grid grid-cols-2 divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-white/[0.025] py-2.5 px-1">
          <div className="flex items-start gap-2 px-2.5 min-w-0">
            <MdOutlineBed className="text-[#FAC25A] text-base shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[9.5px] uppercase tracking-[0.1em] text-white/45 leading-none mb-1">
                Bedrooms
              </span>
              <span className="block text-[11.5px] font-semibold text-white/90 truncate">
                {bedroomValue}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 px-2.5 min-w-0">
            <MdOutlineCalendarToday className="text-[#FAC25A] text-[0.9rem] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[9.5px] uppercase tracking-[0.1em] text-white/45 leading-none mb-1">
                Handover
              </span>
              <span className="block text-[11.5px] font-semibold text-white/90 truncate">
                {handoverValue}
              </span>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-auto pt-3.5">
          <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
            <span className="text-[11.5px] font-semibold tracking-wide text-white/75 group-hover:text-[#FFC700] transition-colors">
              View Details
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all duration-300 group-hover:border-[#FFC700] group-hover:bg-[#FFC700] group-hover:text-black">
              <MdArrowForward className="text-sm transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
