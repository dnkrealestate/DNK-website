"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaWhatsapp,
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
  FaCheckCircle,
  FaTree,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaLockOpen,
  FaLock,
} from "react-icons/fa";
import { IoCallOutline, IoClose, IoMenu, IoArrowForward, IoExpand } from "react-icons/io5";
import MasaarForm from "./MasaarForm";
import "./masaar.css";
import {
  AMENITIES,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  HERO_STATS,
  IMAGES,
  LOCATION_TIMES,
  PAYMENT_MILESTONES,
  PHONE,
  PHONE_DISPLAY,
  TRUST_PILLARS,
  UNIT_TIERS,
  WHATSAPP_TEXT,
} from "../content";
import { gtag_report_conversion } from "@/utils/gtagReportConversion";

const UNLOCK_KEY = "masaar_lead_unlocked";

const NAV_LINKS = [
  { label: "Residences", id: "residences" },
  { label: "Payment Plan", id: "payment-plan" },
  { label: "Amenities", id: "amenities" },
  { label: "Gallery", id: "gallery" },
  { label: "Location", id: "location" },
  { label: "FAQ", id: "faq" },
];

const SOCIALS = [
  { Icon: FaInstagram, href: "https://www.instagram.com/dnk_re/", label: "Instagram" },
  { Icon: FaFacebookF, href: "https://www.facebook.com/dnkrealestate1/", label: "Facebook" },
  { Icon: FaLinkedinIn, href: "https://www.linkedin.com/company/dnkrealestate/", label: "LinkedIn" },
  { Icon: FaYoutube, href: "https://www.youtube.com/channel/UCKH7d3Sx2dkfb4pEXXaMpFA", label: "YouTube" },
];

const formatAed = (val) => `AED ${Math.round(val).toLocaleString("en-US")}`;
const waHref = `https://wa.me/${PHONE.replace("+", "")}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;

function SectionHeader({ eyebrow, title, subtitle, light = false, center = false }) {
  return (
    <div className={center ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      <p
        className={`text-xs font-bold tracking-[0.24em] uppercase mb-3 ${
          light ? "text-[#C49A5B]" : "text-[#2E5E48]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`masaar-section-title mb-3 ${
          light ? "text-white" : "text-[#141A17]"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`text-sm sm:text-base leading-relaxed mb-0 ${light ? "text-white/70" : "text-[#141A17]/70"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function Header({ onOpenModal }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen ? "masaar-header-solid py-3" : "masaar-header-top py-4"
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link href="/masaar" className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
          <div className="relative h-8 w-[96px] sm:h-9 sm:w-[112px]">
            <Image
              src={IMAGES.masaarLogoAlt}
              alt="Masaar by Arada"
              fill
              sizes="112px"
              priority
              className="object-contain object-left brightness-0 invert"
            />
          </div>
          <span className="inline-block h-4 sm:h-5 w-px bg-white/25" />
          <div className="relative h-4 w-[58px] sm:h-5 sm:w-[76px]">
            <Image
              src={IMAGES.aradaLogo}
              alt="Arada"
              fill
              sizes="76px"
              priority
              className="object-contain object-left brightness-0 invert opacity-90"
            />
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="text-white/80 hover:text-[#C49A5B] text-[13px] font-medium tracking-wide transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={`tel:${PHONE}`}
            onClick={() => gtag_report_conversion()}
            aria-label="Call DNK Real Estate"
            className="hidden sm:flex w-10 h-10 rounded-full border border-white/20 items-center justify-center text-white/85 hover:border-[#C49A5B] hover:text-[#C49A5B] transition-colors"
          >
            <IoCallOutline className="text-lg" />
          </a>
          <button
            type="button"
            onClick={() =>
              onOpenModal({
                title: "Get Official Price List & Floor Plans",
                document: "Price List & Floor Plans",
                submitLabel: "Unlock Price List Now",
              })
            }
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] hover:brightness-105 text-[#0B1D16] font-bold px-5 py-2.5 text-xs uppercase tracking-wider transition-all shadow-lg shadow-black/20"
          >
            Get Price List <IoArrowForward className="text-sm" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white text-xl"
          >
            {menuOpen ? <IoClose /> : <IoMenu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden bg-[#0B1D16] border-t border-white/10 px-5 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="block w-full text-left text-white/80 hover:text-[#C49A5B] py-3 border-b border-white/10 text-sm font-medium"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenModal({
                title: "Get Official Price List & Floor Plans",
                document: "Price List & Floor Plans",
                submitLabel: "Unlock Price List Now",
              });
            }}
            className="w-full mt-3 rounded-xl bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] text-[#0B1D16] font-bold py-3 text-sm"
          >
            Get Price List (From AED 1.9M)
          </button>
        </div>
      )}
    </header>
  );
}

function Hero({ onOpenModal, onLeadSuccess }) {
  return (
    <section id="top" className="relative min-h-[100dvh] bg-[#07140F] text-white flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20 overflow-hidden">
      {/* Full-bleed forest hero background */}
      <div className="absolute inset-0">
        <Image
          src={IMAGES.heroDesktop}
          alt="Masaar by Arada forest townhouses and villas in Sharjah"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[76%_center] sm:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07140F]/90 via-[#07140F]/55 to-[#07140F]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07140F] via-transparent to-[#07140F]/45" />
      </div>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-12 items-center">
          {/* Left editorial value proposition */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#7FA68F]/40 bg-[#112A20]/80 backdrop-blur-md px-4 py-1.5 mb-5"
            >
              <FaTree className="text-[#7FA68F] text-xs" />
              <span className="text-[#DCE8E0] text-[11px] font-semibold tracking-[0.18em] uppercase">
                Masaar by Arada · Al Suyoh, Sharjah
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="masaar-hero-title mb-4"
            >
              Sanctuary in the Forest.{" "}
              <span className="text-[#C49A5B] block sm:inline">From AED 1.9M.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16 }}
              className="text-white/80 text-base sm:text-lg max-w-xl leading-relaxed mb-6"
            >
              Discover 2, 3 &amp; 4-bedroom townhouses and 4 &amp; 5-bedroom standalone forest villas nestled among{" "}
              <strong className="text-white font-semibold">50,000+ trees</strong>, a swimmable forest lagoon, and smart-home luxury — just 20 minutes from Dubai.
            </motion.p>

            {/* 4 Key Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
            >
              {HERO_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md px-4 py-3.5"
                >
                  <p className="text-[#C49A5B] font-extrabold text-lg sm:text-xl leading-tight mb-1 tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-white/70 text-[11px] uppercase tracking-wider font-medium mb-0">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>

            {/* Trust pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-7 max-w-xl">
              {TRUST_PILLARS.map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs sm:text-sm text-white/85">
                  <FaCheckCircle className="text-[#4ADE80] flex-shrink-0 text-xs" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Hero Actions */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenModal({
                    title: "Download Masaar Brochure & Floor Plans",
                    document: "Brochure & Floor Plans",
                    submitLabel: "Send Brochure & Floor Plans",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#ECE8DF] text-[#0B1D16] font-bold px-6 py-3.5 text-sm transition-colors shadow-lg"
              >
                <FaDownload className="text-xs" /> Brochure &amp; Floor Plans
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => gtag_report_conversion()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#4ADE80]/40 bg-[#112A20]/70 hover:bg-[#25D366]/15 text-[#4ADE80] font-semibold px-6 py-3.5 text-sm transition-colors"
              >
                <FaWhatsapp className="text-base" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Above-the-Fold Lead Capture Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2 }}
            className="rounded-3xl border border-[#C49A5B]/30 bg-[#0B1D16]/90 backdrop-blur-xl p-6 sm:p-7 shadow-2xl shadow-black/50"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#4ADE80]">
                <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
                Latest Release · 40/60 Plan
              </span>
              <span className="rounded-full bg-[#C49A5B]/15 border border-[#C49A5B]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#C49A5B]">
                5% Booking
              </span>
            </div>
            <h2 className="masaar-card-title text-white mb-1.5">
              Get Live Inventory &amp; Prices
            </h2>
            <p className="text-white/75 text-xs sm:text-sm mb-5">
              Receive the official AED 1.9M+ unit price sheet, floor plans &amp; priority booking access.
            </p>
            <MasaarForm
              theme="dark"
              compact
              defaultDocument="Live Price List & Floor Plans"
              submitLabel="Unlock Price List & Floor Plans"
              onSuccess={onLeadSuccess}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ResidencesSection({ onOpenModal, unlocked }) {
  const [filter, setFilter] = useState("all");

  const visibleUnits = UNIT_TIERS.filter((u) => filter === "all" || u.category === filter);

  return (
    <section id="residences" className="bg-[#F5F3EE] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <SectionHeader
            eyebrow="Residences & Pricing"
            title="Forest Townhouses & Standalone Villas"
            subtitle="Every residence combines contemporary architecture, floor-to-ceiling woodland views, smart-home technology, and European kitchen appliances."
          />

          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#E8E4DA] p-1.5 self-start">
            {[
              { id: "all", label: "All Residences" },
              { id: "townhouse", label: "Townhouses (2–4 BR)" },
              { id: "villa", label: "Forest Villas (4–5 BR)" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  filter === tab.id
                    ? "bg-[#0B1D16] text-white shadow-sm"
                    : "text-[#141A17]/70 hover:text-[#141A17]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleUnits.map((unit) => (
            <div
              key={unit.id}
              className="group rounded-3xl overflow-hidden bg-white border border-[#141A17]/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={unit.image}
                  alt={unit.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-[#0B1D16]/90 backdrop-blur-md text-[#C49A5B] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                  {unit.badge}
                </span>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
                  <div>
                    <p className="text-[11px] text-white/75 uppercase tracking-wider mb-0">Built-up Area</p>
                    <p className="text-sm font-bold mb-0 text-white">{unit.area}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-white/75 uppercase tracking-wider mb-0">Starting From</p>
                    <p className="text-base font-extrabold text-[#C49A5B] mb-0">
                      {unit.priceLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="masaar-card-title text-[#141A17] mb-1.5">
                    {unit.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#141A17]/65 mb-4">{unit.subtitle}</p>
                  <ul className="space-y-2 mb-6">
                    {unit.specs.map((spec) => (
                      <li key={spec} className="flex items-center gap-2 text-xs text-[#141A17]/80">
                        <FaCheckCircle className="text-[#2E5E48] flex-shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#141A17]/10 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({
                        title: `Floor Plans & Pricing — ${unit.title}`,
                        unit: unit.title.replace("Forest ", "").replace("Signature ", "").replace("End ", ""),
                        document: `${unit.title} Floor Plans & Price Sheet`,
                        submitLabel: unlocked ? `Send ${unit.title} Brochure` : "Unlock Exact Unit Price",
                      })
                    }
                    className="w-full rounded-xl bg-[#0B1D16] hover:bg-[#1B4332] text-white font-semibold py-3 px-4 text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                  >
                    {unlocked ? <FaLockOpen className="text-[#C49A5B]" /> : <FaLock className="text-[#C49A5B]" />}
                    {unlocked ? "Get Floor Plan & Availability" : "Unlock Unit Price & Floor Plan"}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filter === "all" && (
            <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#0B1D16] via-[#112A20] to-[#07140F] text-white border border-[#C49A5B]/35 shadow-sm flex flex-col justify-between p-6 sm:p-7">
              <div>
                <span className="inline-block rounded-full bg-[#C49A5B]/20 border border-[#C49A5B]/40 text-[#C49A5B] px-3 py-1 text-[11px] font-bold uppercase tracking-wider mb-4">
                  Direct Arada Desk
                </span>
                <h3 className="masaar-card-title text-white mb-2">
                  Full Inventory &amp; Corner Plot Sheet
                </h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
                  Need specific plot orientations, forest-spine facing townhouses, or side-by-side ROI projections? Receive the complete live availability sheet from AED 1.9M.
                </p>
                <ul className="space-y-2.5 mb-6">
                  {[
                    "Unit-by-unit floor area & plot specs",
                    "Phase handover schedule & DLD fee guide",
                    "Priority allocation before public release",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-white/85">
                      <FaCheckCircle className="text-[#4ADE80] flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenModal({
                    title: "Download Full Masaar Inventory & Price Sheet",
                    document: "Complete Unit Inventory & Price List",
                    submitLabel: "Send Complete Price List",
                  })
                }
                className="w-full rounded-xl bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] hover:brightness-105 text-[#0B1D16] font-bold py-3 px-4 text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                Download Complete Price List <IoArrowForward className="text-sm" />
              </button>
            </div>
          )}
        </div>

        <p className="text-xs text-[#141A17]/50 mt-6 mb-0 text-center">
          *2-bedroom townhouses start from AED 1.9M. Exact pricing across clusters varies by plot size, view, and availability.
        </p>
      </div>
    </section>
  );
}

function PaymentPlanSection({ onOpenModal }) {
  const [selectedTierId, setSelectedTierId] = useState(UNIT_TIERS[0].id);
  const selectedTier = UNIT_TIERS.find((u) => u.id === selectedTierId) || UNIT_TIERS[0];

  const bookingAmt = selectedTier.priceAed * 0.05;
  const constructionAmt = selectedTier.priceAed * 0.35;
  const handoverAmt = selectedTier.priceAed * 0.6;

  return (
    <section id="payment-plan" className="bg-[#0B1D16] text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-center">
          <div>
            <SectionHeader
              eyebrow="40 / 60 Payment Plan"
              title="Own with Just 5% Down Payment"
              subtitle="Lock in direct developer pricing today with only 5% on booking, spread 35% comfortably during construction, and settle the remaining 60% upon handover or mortgage."
              light
            />

            <div className="mt-8 space-y-4">
              {PAYMENT_MILESTONES.map((m) => (
                <div
                  key={m.step}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#C49A5B]/15 border border-[#C49A5B]/35 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-xl font-extrabold text-[#C49A5B] leading-none">{m.pct}</span>
                    <span className="text-[10px] text-white/60 uppercase mt-1">Step {m.step}</span>
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-0.5">{m.title}</h3>
                    <p className="text-xs sm:text-sm text-white/65 mb-0">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Payment Calculator */}
          <div className="rounded-3xl border border-[#C49A5B]/30 bg-[#112A20] p-6 sm:p-8 shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A5B] mb-2">
              Interactive Payment Estimator
            </p>
            <h3 className="masaar-card-title text-white mb-4">
              Calculate Your Milestone Breakdown
            </h3>

            <div className="flex flex-wrap gap-2 mb-6">
              {UNIT_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                    selectedTierId === tier.id
                      ? "bg-[#C49A5B] border-[#C49A5B] text-[#0B1D16]"
                      : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/35"
                  }`}
                >
                  {tier.title.replace("Standalone ", "").replace("Signature ", "")}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#07140F] border border-white/10 p-5 mb-6 space-y-3.5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs uppercase tracking-wider text-white/60">Estimated Home Price</span>
                <span className="text-xl font-extrabold text-[#C49A5B] tabular-nums">
                  {formatAed(selectedTier.priceAed)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/75">5% Booking Deposit</span>
                <span className="font-bold text-white tabular-nums">{formatAed(bookingAmt)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/75">35% During Construction</span>
                <span className="font-bold text-white tabular-nums">{formatAed(constructionAmt)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/75">60% On Handover (Q4 2028)</span>
                <span className="font-bold text-[#4ADE80] tabular-nums">{formatAed(handoverAmt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenModal({
                  title: `Request Official Payment Schedule (${selectedTier.title})`,
                  unit: selectedTier.title,
                  document: `40/60 Payment Schedule - ${selectedTier.title}`,
                  submitLabel: "Send My Payment Schedule",
                })
              }
              className="w-full rounded-xl bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] hover:brightness-105 text-[#0B1D16] font-bold py-3.5 px-6 text-sm transition-all flex items-center justify-center gap-2"
            >
              Request Personalized Payment Schedule <IoArrowForward />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function AmenitiesSection({ onOpenModal }) {
  return (
    <section id="amenities" className="bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionHeader
            eyebrow="Forest Sanctuary Lifestyle"
            title="Designed Around Wellness, Nature & Active Living"
            subtitle="Step outside your door into a cooler woodland microclimate featuring lagoons, shaded cycling loops, sports hubs, and family gathering spaces."
          />
          <button
            type="button"
            onClick={() =>
              onOpenModal({
                title: "Request Masaar Masterplan & Amenities Guide",
                document: "Masterplan PDF",
                submitLabel: "Download Masterplan",
              })
            }
            className="self-start rounded-full border border-[#0B1D16] hover:bg-[#0B1D16] hover:text-white text-[#0B1D16] font-bold px-6 py-3 text-xs uppercase tracking-wider transition-colors"
          >
            Download Masterplan
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {AMENITIES.map((item) => (
            <div
              key={item.title}
              className="group rounded-3xl overflow-hidden border border-[#141A17]/10 bg-[#F9F8F5] hover:shadow-lg transition-all"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-white/90 backdrop-blur-sm text-[#0B1D16] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  {item.tag}
                </span>
              </div>
              <div className="p-6">
                <h3 className="masaar-card-title text-[#141A17] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#141A17]/70 leading-relaxed mb-0">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function GallerySection({ onOpenModal }) {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % GALLERY_ITEMS.length);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  return (
    <section id="gallery" className="bg-[#F5F3EE] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <SectionHeader
          eyebrow="Architectural Preview"
          title="Inside Masaar by Arada"
          subtitle="Click any render to inspect full-screen architectural details, sunlit interiors, and forested surroundings."
          center
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative h-64 rounded-2xl overflow-hidden text-left shadow-sm focus:outline-none"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-sm font-semibold">{item.label}</span>
                <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:bg-[#C49A5B] group-hover:text-[#0B1D16] transition-colors">
                  <IoExpand className="text-sm" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Mid-page high-intent conversion banner */}
        <div className="mt-10 rounded-3xl bg-[#0B1D16] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A5B] mb-1">
              Virtual &amp; On-Site Private Tours
            </p>
            <h3 className="font-[family-name:var(--font-masaar-display)] text-2xl sm:text-3xl font-semibold text-white normal-case mb-1">
              Want to Tour the Masaar Discovery Centre or Show Villa?
            </h3>
            <p className="text-sm text-white/70 mb-0">
              Schedule a guided visit in Sharjah or a live 1-on-1 video walkthrough with our specialist.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenModal({
                title: "Book a Private Masaar Tour",
                document: "Private Viewing / Video Tour",
                submitLabel: "Book My Tour",
              })
            }
            className="flex-shrink-0 rounded-xl bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] text-[#0B1D16] font-bold px-6 py-3.5 text-sm hover:brightness-105 transition-all"
          >
            Book Private Viewing
          </button>
        </div>
      </div>

      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-xl"
          >
            <IoClose />
          </button>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
            }}
            className="absolute left-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <FaChevronLeft />
          </button>
          <div className="relative w-full max-w-5xl h-[75vh]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={GALLERY_ITEMS[lightboxIdx].src}
              alt={GALLERY_ITEMS[lightboxIdx].alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i + 1) % GALLERY_ITEMS.length);
            }}
            className="absolute right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}

function LocationSection({ onOpenModal }) {
  return (
    <section id="location" className="bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <SectionHeader
            eyebrow="Strategic Connectivity"
            title="Al Suyoh, Sharjah — 20 Minutes to Dubai"
            subtitle="Positioned directly on Emirates Road (E611) and Khorfakkan Road, Masaar combines woodland calm with immediate access to both Sharjah and Dubai hubs."
          />

          <div className="grid sm:grid-cols-2 gap-4 mt-8 mb-8">
            {LOCATION_TIMES.map((loc) => (
              <div
                key={loc.place}
                className="rounded-2xl border border-[#141A17]/10 bg-[#F9F8F5] p-4"
              >
                <p className="text-xl font-extrabold text-[#2E5E48] mb-1">{loc.time}</p>
                <h3 className="text-sm font-bold text-[#141A17] mb-1">{loc.place}</h3>
                <p className="text-xs text-[#141A17]/65 mb-0">{loc.note}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenModal({
                title: "Get Location Map & Masterplan Pin",
                document: "Location & Site Visit Details",
                submitLabel: "Send Location & Availability",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1D16] hover:bg-[#1B4332] text-white font-semibold px-6 py-3.5 text-sm transition-colors"
          >
            <FaMapMarkerAlt className="text-[#C49A5B]" /> Request Location Pin &amp; Visit
          </button>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-[#141A17]/15 bg-[#EAE6DC] shadow-lg h-[380px] sm:h-[440px]">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 text-[#141A17]/75">
            <FaMapMarkerAlt className="text-3xl text-[#2E5E48] mb-2" />
            <p className="font-semibold text-sm text-[#141A17] mb-1">Masaar by Arada · Al Suyoh, Sharjah</p>
            <p className="text-xs text-[#141A17]/60">Emirates Road (E611) &amp; Khorfakkan Road</p>
          </div>
          <iframe
            title="Masaar by Arada Location Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14431.910342786421!2d55.62980179819104!3d25.271339436328446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ef58d000eb7552b%3A0x55ad30debbb245bf!2sMasaar%202!5e0!3m2!1sen!2sae!4v1740478155930!5m2!1sen!2sae"
            className="relative z-10 w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href="https://maps.google.com/?q=Masaar+by+Arada+Sharjah"
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-white text-[#0B1D16] border border-[#141A17]/15 px-3.5 py-1.5 text-xs font-semibold shadow-md transition-colors"
          >
            Open in Google Maps <IoArrowForward className="text-xs" />
          </a>
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="bg-[#F5F3EE] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          eyebrow="Buyer & Investor FAQ"
          title="Frequently Asked Questions"
          subtitle="Clear answers on Masaar pricing, 40/60 payment terms, freehold ownership, and UAE Golden Visa eligibility."
          center
        />

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-[#141A17]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="text-sm sm:text-base font-bold text-[#141A17]">{item.q}</span>
                  <FaChevronDown
                    className={`text-[#2E5E48] flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#141A17]/75 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContactSection({ onLeadSuccess }) {
  return (
    <section id="contact" className="relative bg-[#07140F] text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden scroll-mt-20">
      <Image
        src={IMAGES.main3}
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-15"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07140F]/95 via-[#0B1D16]/92 to-[#112A20]/90" />

      <div className="relative z-10 max-w-[1160px] mx-auto grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A5B] mb-3">
            Priority Registration
          </p>
          <h2 className="masaar-section-title text-white mb-4">
            Reserve Your Masaar Home at Direct Launch Pricing
          </h2>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed mb-7 max-w-lg">
            Speak directly with a DNK Real Estate Arada specialist for live inventory, corner-plot availability, floor plans, and 40/60 payment projections.
          </p>

          <ul className="space-y-3 text-sm text-white/85 mb-8">
            {[
              "Direct developer allocation with 0% brokerage fee",
              "Instant WhatsApp delivery of floor plans & brochures",
              "End-to-end UAE mortgage & 10-Year Golden Visa assistance",
              "Complimentary private tour of Masaar Discovery Centre",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <FaCheckCircle className="text-[#4ADE80] flex-shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a
              href={`tel:${PHONE}`}
              onClick={() => gtag_report_conversion()}
              className="inline-flex items-center gap-2 text-white hover:text-[#C49A5B] font-semibold transition-colors"
            >
              <FaPhoneAlt className="text-[#C49A5B]" /> {PHONE_DISPLAY}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => gtag_report_conversion()}
              className="inline-flex items-center gap-2 text-[#4ADE80] hover:text-[#86EFAC] font-semibold transition-colors"
            >
              <FaWhatsapp className="text-base" /> WhatsApp Direct
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-[#C49A5B]/30 bg-[#0B1D16]/95 p-6 sm:p-8 shadow-2xl">
          <MasaarForm
            theme="dark"
            defaultDocument="Full Masaar Brochure, Floor Plans & Price Sheet"
            submitLabel="Request Official Brochure & Prices"
            onSuccess={onLeadSuccess}
          />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#050E0A] text-white pt-14 pb-28 sm:pb-10 px-4 sm:px-6 lg:px-8 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto">
        <div className="grid md:grid-cols-[1.3fr_1fr_1fr] gap-10 pb-10 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative h-9 w-[112px]">
                <Image
                  src={IMAGES.masaarLogoAlt}
                  alt="Masaar by Arada"
                  fill
                  sizes="112px"
                  className="object-contain object-left brightness-0 invert"
                />
              </div>
              <span className="h-5 w-px bg-white/20" />
              <div className="relative h-5 w-[76px]">
                <Image
                  src={IMAGES.aradaLogo}
                  alt="Arada"
                  fill
                  sizes="76px"
                  className="object-contain object-left brightness-0 invert opacity-85"
                />
              </div>
            </div>
            <p className="text-white/55 text-sm leading-relaxed max-w-sm mb-5">
              Arada&apos;s flagship forested master community in Al Suyoh, Sharjah — 2 to 5-bedroom townhouses and standalone villas connected by 50,000+ trees.
            </p>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#C49A5B] text-white/65 hover:text-[#0B1D16] flex items-center justify-center transition-colors"
                >
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45 mb-4">Quick Links</p>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className="text-sm text-white/65 hover:text-[#C49A5B] transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/" className="text-sm text-white/65 hover:text-[#C49A5B] transition-colors">
                  DNK Main Website
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45 mb-4">Contact Advisor</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-white/60">
                <FaMapMarkerAlt className="text-[#C49A5B] mt-1 flex-shrink-0" />
                <span>Suite No: 603, Sama Building, Al Barsha 1, Dubai, UAE</span>
              </li>
              <li>
                <a
                  href={`tel:${PHONE}`}
                  onClick={() => gtag_report_conversion()}
                  className="flex items-center gap-2.5 text-sm text-white/65 hover:text-white transition-colors"
                >
                  <FaPhoneAlt className="text-[#C49A5B] flex-shrink-0" /> {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => gtag_report_conversion()}
                  className="flex items-center gap-2.5 text-sm text-white/65 hover:text-[#4ADE80] transition-colors"
                >
                  <FaWhatsapp className="text-[#4ADE80] flex-shrink-0" /> WhatsApp Us
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@dnkre.com"
                  className="flex items-center gap-2.5 text-sm text-white/65 hover:text-white transition-colors"
                >
                  <FaEnvelope className="text-[#C49A5B] flex-shrink-0" /> info@dnkre.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex items-center justify-center sm:justify-between gap-4 text-xs text-white/40 md:pr-20">
          <p className="mb-0 whitespace-nowrap">&copy; {year} DNK Real Estate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function StickyMobileBar({ onOpenModal }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const contactEl = document.getElementById("contact");
    const onScroll = () => {
      const passedHero = window.scrollY > 480;
      const inContact = contactEl
        ? contactEl.getBoundingClientRect().top < window.innerHeight * 0.85
        : false;
      setVisible(passedHero && !inContact);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="bg-[#0B1D16]/95 backdrop-blur-xl border-t border-white/15 px-3 py-2.5 flex items-center gap-2 shadow-2xl">
        <a
          href={`tel:${PHONE}`}
          onClick={() => gtag_report_conversion()}
          aria-label="Call us"
          className="w-11 h-11 rounded-xl border border-white/20 flex items-center justify-center text-white flex-shrink-0"
        >
          <FaPhoneAlt className="text-sm" />
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => gtag_report_conversion()}
          aria-label="WhatsApp us"
          className="w-11 h-11 rounded-xl border border-[#4ADE80]/40 bg-[#4ADE80]/10 flex items-center justify-center text-[#4ADE80] flex-shrink-0"
        >
          <FaWhatsapp className="text-lg" />
        </a>
        <button
          type="button"
          onClick={() =>
            onOpenModal({
              title: "Get Masaar Price List (From AED 1.9M)",
              document: "Price List & Floor Plans",
              submitLabel: "Get Prices & Floor Plans",
            })
          }
          className="flex-1 rounded-xl bg-gradient-to-r from-[#C49A5B] to-[#D4AE72] text-[#0B1D16] font-bold py-3 text-xs uppercase tracking-wider"
        >
          Get Prices · From AED 1.9M
        </button>
      </div>
    </div>
  );
}

function Modal({ context, onClose, onLeadSuccess }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boxRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F5F3EE] hover:bg-[#E8E4DA] text-[#141A17] flex items-center justify-center"
        >
          <IoClose className="text-lg" />
        </button>

        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2E5E48] mb-1 pr-10">
          Masaar by Arada · From AED 1.9M
        </p>
        <h3 className="masaar-card-title text-[#141A17] mb-1.5 pr-8">
          {context.title || "Register Your Interest"}
        </h3>
        <p className="text-xs text-[#141A17]/65 mb-5">
          Enter your details to receive verified floor plans, availability, and 40/60 payment terms.
        </p>

        <MasaarForm
          theme="light"
          compact
          defaultUnit={context.unit || ""}
          defaultDocument={context.document || ""}
          submitLabel={context.submitLabel || "Get Price List & Floor Plans"}
          onSuccess={() => {
            onLeadSuccess();
            onClose();
          }}
        />
      </div>
    </div>
  );
}

export default function MasaarLanding() {
  const [modalContext, setModalContext] = useState(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(UNLOCK_KEY)) setUnlocked(true);
    } catch {
      // Storage unavailable
    }
  }, []);

  const openModal = useCallback((ctx) => {
    gtag_report_conversion();
    setModalContext(ctx || {});
  }, []);

  const closeModal = useCallback(() => setModalContext(null), []);

  const handleLeadSuccess = useCallback(() => {
    setUnlocked(true);
    try {
      localStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      // Ignore storage error
    }
  }, []);

  return (
    <div className="masaar-root min-h-screen bg-[#07140F]">
      <Header onOpenModal={openModal} />
      <main>
        <Hero onOpenModal={openModal} onLeadSuccess={handleLeadSuccess} />
        <ResidencesSection onOpenModal={openModal} unlocked={unlocked} />
        <PaymentPlanSection onOpenModal={openModal} />
        <AmenitiesSection onOpenModal={openModal} />
        <GallerySection onOpenModal={openModal} />
        <LocationSection onOpenModal={openModal} />
        <FaqSection />
        <ContactSection onLeadSuccess={handleLeadSuccess} />
      </main>
      <Footer />

      {/* Desktop floating WhatsApp */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => gtag_report_conversion()}
        aria-label="WhatsApp DNK Real Estate"
        className="hidden md:flex fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:scale-105 text-white items-center justify-center shadow-xl shadow-black/30 transition-transform"
      >
        <FaWhatsapp className="text-2xl" />
      </a>

      <StickyMobileBar onOpenModal={openModal} />
      {modalContext && (
        <Modal context={modalContext} onClose={closeModal} onLeadSuccess={handleLeadSuccess} />
      )}
    </div>
  );
}
