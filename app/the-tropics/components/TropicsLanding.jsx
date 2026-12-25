"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaWhatsapp,
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
  FaCheck,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaWater,
  FaDove,
  FaPlus,
  FaMinus,
} from "react-icons/fa";
import {
  MdWaves,
  MdPool,
  MdSpa,
  MdGolfCourse,
  MdSportsGolf,
  MdHolidayVillage,
  MdRowing,
  MdRestaurant,
  MdChildFriendly,
  MdDirectionsRun,
} from "react-icons/md";
import {
  IoCallOutline,
  IoClose,
  IoMenu,
  IoArrowForward,
  IoExpand,
  IoVolumeHigh,
  IoVolumeMute,
  IoPlay,
} from "react-icons/io5";
import TropicsForm from "./TropicsForm";
import "./tropics.css";
import {
  AMENITIES,
  EOI_STEPS,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  HERO_STATS,
  IMAGES,
  LIFESTYLE,
  LOCATION_TIMES,
  PAYMENT_PLAN,
  PRICE_HIGHLIGHTS,
  MARQUEE,
  PHONE,
  PHONE_DISPLAY,
  PROJECT_FACTS,
  RESIDENCES,
  TRUST_PILLARS,
  WHATSAPP_TEXT,
} from "../content";

const NAV_LINKS = [
  { label: "Overview", id: "overview" },
  { label: "Residences", id: "residences" },
  { label: "Payment Plan", id: "register-early" },
  { label: "Lifestyle", id: "lifestyle" },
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

const AMENITY_ICONS = {
  water: MdWaves,
  dome: MdPool,
  spa: MdSpa,
  river: FaWater,
  golf: MdGolfCourse,
  simulator: MdSportsGolf,
  club: MdHolidayVillage,
  boat: MdRowing,
  bird: FaDove,
  dining: MdRestaurant,
  kids: MdChildFriendly,
  run: MdDirectionsRun,
};

const PRICE_CTA = {
  title: "Get The Tropics Launch Price List",
  document: "Launch Price List & Floor Plans",
  submitLabel: "Send Me the Launch Prices",
};

const waHref = `https://wa.me/${PHONE.replace("+", "")}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;

const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] },
};

/* Gentle wave used to blend one section into the next. */
function Wave({ fill, position = "bottom", flip = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className="tropics-wave"
      style={{
        // The path runs a few units past the viewBox edge and overflow stays
        // visible, so the seam row is fully painted even when the parent
        // section clips with overflow-hidden (otherwise a 1px dark line shows).
        overflow: "visible",
        [position]: -1,
        transform: `${position === "top" ? "rotate(180deg)" : ""} ${flip ? "scaleX(-1)" : ""}`.trim() || undefined,
      }}
    >
      <path
        fill={fill}
        d="M0,52 C180,86 360,18 540,34 C720,50 840,84 1020,70 C1200,56 1320,22 1440,38 L1440,96 L0,96 Z"
      />
    </svg>
  );
}

function SectionHeader({ eyebrow, title, subtitle, light = false, center = false }) {
  return (
    <motion.div {...fadeUp} className={center ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      <p className={`tropics-eyebrow mb-4 flex items-center gap-3 ${center ? "justify-center" : ""} ${light ? "text-[#D4AF7A]" : "text-[#0E7C6B]"}`}>
        <span className={`h-px w-8 ${light ? "bg-[#D4AF7A]/60" : "bg-[#0E7C6B]/50"}`} />
        {eyebrow}
        {center && <span className={`h-px w-8 ${light ? "bg-[#D4AF7A]/60" : "bg-[#0E7C6B]/50"}`} />}
      </p>
      <h2 className={`tropics-section-title mb-4 ${light ? "text-white" : "text-[#06292C]"}`}>{title}</h2>
      {subtitle && (
        <p className={`text-[15px] sm:text-base leading-relaxed ${light ? "text-white/70" : "text-[#06292C]/70"}`}>{subtitle}</p>
      )}
    </motion.div>
  );
}

function Logo({ className = "" }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span className="tropics-display text-white text-[1.35rem] sm:text-[1.55rem] font-semibold leading-none tracking-tight">
        The <em className="text-[#E7CB98] font-medium">Tropics</em>
      </span>
      <span className="inline-block h-5 w-px bg-white/25" />
      <span className="relative block h-[14px] w-[84px] sm:h-4 sm:w-[96px]">
        <Image src={IMAGES.damacLogo} alt="DAMAC" fill sizes="96px" className="object-contain object-left" priority />
      </span>
    </span>
  );
}

function Header({ onOpenModal }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled((window.scrollY || 0) > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen ? "tropics-header-solid py-3" : "tropics-header-top py-5"
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link href="/the-tropics" aria-label="The Tropics by DAMAC Properties" className="flex-shrink-0">
          <Logo />
        </Link>

        <nav className="hidden xl:flex items-center gap-7" aria-label="Page sections">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="text-white/80 hover:text-[#E7CB98] text-[13px] font-medium tracking-wide transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={`tel:${PHONE}`}
            aria-label="Call DNK Real Estate"
            className="hidden sm:flex w-10 h-10 rounded-full border border-white/25 items-center justify-center text-white/85 hover:border-[#E7CB98] hover:text-[#E7CB98] transition-colors"
          >
            <IoCallOutline className="text-lg" />
          </a>
          <button
            type="button"
            onClick={() => onOpenModal(PRICE_CTA)}
            className="tropics-btn-gold hidden sm:inline-flex items-center gap-2 rounded-full font-bold px-5 py-2.5 text-xs uppercase tracking-wider"
          >
            Register Interest <IoArrowForward className="text-sm" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="xl:hidden w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white text-xl"
          >
            {menuOpen ? <IoClose /> : <IoMenu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="xl:hidden bg-[#04262A] border-t border-white/10 px-5 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="block w-full text-left text-white/80 hover:text-[#E7CB98] py-3 border-b border-white/10 text-sm font-medium"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenModal(PRICE_CTA);
            }}
            className="tropics-btn-gold w-full mt-3 rounded-full font-bold py-3 text-sm"
          >
            Register Your Interest
          </button>
        </div>
      )}
    </header>
  );
}

function Hero({ onOpenModal }) {
  return (
    <section id="top" className="relative min-h-[100dvh] bg-[#04262A] text-white flex items-center pt-28 pb-28 sm:pb-36 overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={IMAGES.hero}
          alt="The Tropics by DAMAC Properties residences beside a palm-lined beach at DAMAC Islands"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[28%_center] lg:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04262A]/90 via-[#04262A]/55 to-[#04262A]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04262A]/85 via-transparent to-[#04262A]/50" />
        <div className="tropics-caustics" />
      </div>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-1.5 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#5EEAD4] animate-pulse" />
              <span className="text-white/90 text-[11px] font-semibold tracking-[0.2em] uppercase">
                New Launch · EOI from AED 15K
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="tropics-eyebrow text-[#E7CB98] mb-4"
            >
              DAMAC Islands · Dubailand · Dubai
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="tropics-hero-title mb-5"
            >
              The Tropics
              <span className="block italic text-[#E7CB98] text-[0.55em] font-medium mt-3 tracking-normal">
                Island living, by DAMAC Properties.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="text-white/85 text-base sm:text-lg max-w-xl leading-relaxed mb-8"
            >
              Studios, 1-bedroom and 1-bedroom + maid's apartments where lagoons, leisure and resort-style living shape every day — with{" "}
              <strong className="text-white font-semibold">26+ amenities</strong> including the Aqua Dome, hot springs spa and a jungle river.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-white/15 bg-white/15 backdrop-blur-md mb-8 max-w-2xl"
            >
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="bg-[#04262A]/45 px-4 py-4">
                  <p className="tropics-display text-[#E7CB98] font-semibold text-lg sm:text-[1.35rem] leading-tight mb-1 whitespace-nowrap">{stat.value}</p>
                  <p className="text-white/70 text-[10.5px] uppercase tracking-[0.16em] font-semibold">{stat.label}</p>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34 }}
              className="flex flex-wrap gap-3"
            >
              <button
                type="button"
                onClick={() =>
                  onOpenModal({
                    title: "Get The Tropics Brochure & Floor Plans",
                    document: "Brochure & Floor Plans",
                    submitLabel: "Send Brochure & Floor Plans",
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#F3EBDD] text-[#04262A] font-bold px-6 py-3.5 text-sm transition-colors shadow-lg"
              >
                <FaDownload className="text-xs" /> Brochure &amp; Floor Plans
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white font-semibold px-6 py-3.5 text-sm transition-colors"
              >
                <FaWhatsapp className="text-base text-[#5EEAD4]" /> Chat on WhatsApp
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22 }}
            className="rounded-[28px] border border-white/15 bg-[#04262A]/75 backdrop-blur-xl p-6 sm:p-7 shadow-2xl shadow-black/40"
          >
            <p className="tropics-eyebrow text-[#5EEAD4] mb-2">Priority Registration</p>
            <h2 className="tropics-card-title text-white mb-1.5">Be first at launch</h2>
            <p className="text-white/70 text-[13px] sm:text-sm mb-5">
              Register your interest to receive the full price list, floor plans and payment plan.
            </p>
            <TropicsForm theme="dark" compact defaultDocument="Launch Price List & Floor Plans" submitLabel="Register My Interest" />
          </motion.div>
        </div>
      </div>

      <Wave fill="#F3EBDD" />
    </section>
  );
}

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="tropics-marquee-wrap bg-[#F3EBDD] py-5 overflow-hidden border-b border-[#073D42]/10" aria-hidden="true">
      <div className="tropics-marquee">
        {items.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-8 pr-8 whitespace-nowrap">
            <span className="tropics-display italic text-[#073D42] text-xl sm:text-2xl">{item}</span>
            <span className="text-[#C99C5F] text-sm">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Overview({ onOpenModal }) {
  return (
    <section id="overview" className="relative bg-[#FBF8F2] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <Image src={IMAGES.textureMarble} alt="" fill sizes="100vw" className="object-cover opacity-80 pointer-events-none" />
      <div className="tropics-sun absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full pointer-events-none" />
      <div className="relative max-w-[1320px] mx-auto grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
        <div>
          <SectionHeader
            eyebrow="The Project"
            title={
              <>
                A resort address in the <em className="text-[#0E7C6B]">heart of Dubailand</em>
              </>
            }
            subtitle="Welcome to The Tropics by DAMAC Properties, set within DAMAC Islands — an island-themed master community of lagoons, clubhouses, wellness spaces and dining destinations. Compact, well-planned homes suited to first-time buyers, working professionals, couples and investors."
          />

          <motion.dl {...fadeUp} className="grid grid-cols-2 gap-px mt-10 rounded-2xl overflow-hidden bg-[#073D42]/10 border border-[#073D42]/10">
            {PROJECT_FACTS.map((fact) => (
              <div key={fact.label} className="bg-[#FBF8F2] p-5 sm:p-6">
                <dt className="tropics-display text-[#073D42] text-4xl sm:text-5xl font-medium leading-none mb-2">{fact.value}</dt>
                <dd className="text-[#06292C]/65 text-[13px] leading-snug m-0">{fact.label}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div {...fadeUp} className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenModal(PRICE_CTA)}
              className="tropics-btn-gold inline-flex items-center gap-2 rounded-full font-bold px-6 py-3.5 text-sm"
            >
              Get Launch Details <IoArrowForward />
            </button>
            <span className="text-[13px] text-[#06292C]/60">
              Developed by <strong className="text-[#06292C]">DAMAC Properties</strong>
            </span>
          </motion.div>
        </div>

        <motion.div {...fadeUp} className="relative h-[420px] sm:h-[560px]">
          <div className="tropics-zoom absolute top-0 right-0 w-[86%] h-[78%] rounded-[32px] overflow-hidden shadow-2xl shadow-[#073D42]/20">
            <Image src={IMAGES.pool} alt="Resort pool with cabanas and The Tropics signage" fill sizes="(min-width:1024px) 45vw, 90vw" className="object-cover" />
          </div>
          <div className="tropics-zoom absolute bottom-0 left-0 w-[52%] h-[48%] rounded-[28px] overflow-hidden border-[6px] border-[#FBF8F2] shadow-2xl shadow-[#073D42]/25">
            <Image src={IMAGES.bedroom} alt="Bedroom with floor-to-ceiling windows" fill sizes="(min-width:1024px) 26vw, 50vw" className="object-cover" />
          </div>
          <div className="absolute bottom-[14%] right-[4%] rounded-2xl bg-[#04262A] text-white px-5 py-4 shadow-xl">
            <p className="tropics-display text-[#E7CB98] text-3xl font-semibold leading-none">26+</p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/70 mt-1">Resort amenities</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* Full-bleed DAMAC Islands campaign banner. The photo's left side is bright
   sea-glare, so text sits there on desktop; on mobile the text moves below the
   image so it never covers the couple. */
function Campaign({ onOpenModal }) {
  return (
    <section aria-label="Island lifestyle" className="relative bg-[#EAF7F8] overflow-hidden">
      <div className="relative h-[300px] sm:h-[420px] lg:h-[600px]">
        <Image
          src={IMAGES.campaign}
          alt="Couple walking hand in hand along a sunlit tropical beach"
          fill
          sizes="100vw"
          className="object-cover object-[80%_center] lg:object-center"
        />
        <div className="hidden lg:block absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-white/70 via-white/35 to-transparent" />
      </div>

      <div className="lg:absolute lg:inset-0 flex items-center">
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-0">
          <motion.div {...fadeUp} className="max-w-lg">
            <p className="tropics-eyebrow text-[#0E7C6B] mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-[#0E7C6B]/50" /> DAMAC Islands
            </p>
            <h2 className="tropics-section-title text-[#06292C] mb-4">
              Live the <em className="text-[#0E7C6B]">island state</em> of mind
            </h2>
            <p className="text-[#06292C]/75 text-[15px] sm:text-base mb-7 max-w-md">
              Sunlit lagoons, sandy shores and palm-shaded walkways — at The Tropics, every day feels like an escape, without ever leaving Dubai.
            </p>
            <button
              type="button"
              onClick={() => onOpenModal(PRICE_CTA)}
              className="tropics-btn-gold inline-flex items-center gap-2 rounded-full font-bold px-7 py-3.5 text-sm"
            >
              Register Your Interest <IoArrowForward />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Residences({ onOpenModal }) {
  return (
    <section id="residences" className="relative bg-[#F3EBDD] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <SectionHeader
            eyebrow="The Residences"
            title={
              <>
                Studios &amp; <em className="text-[#0E7C6B]">one-bedroom</em> apartments
              </>
            }
            subtitle="Studios, 1-bedroom and 1-bedroom + maid's apartments with bright, modern interiors. Prices start from AED 699K with a 50/50 payment plan."
          />
          <motion.ul {...fadeUp} className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
            {["First-time buyers", "Professionals", "Couples", "Investors"].map((tag) => (
              <li key={tag} className="rounded-full border border-[#073D42]/15 bg-[#FBF8F2] px-3.5 py-1.5 text-xs font-semibold text-[#073D42]">
                {tag}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {RESIDENCES.map((unit, i) => (
            <motion.article
              key={unit.id}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.1 }}
              className="group rounded-[30px] bg-[#FBF8F2] overflow-hidden shadow-xl shadow-[#073D42]/10 flex flex-col"
            >
              <div className="tropics-zoom relative h-64 sm:h-72 overflow-hidden">
                <Image src={unit.image} alt={unit.alt} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04262A]/55 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 rounded-full bg-[#FBF8F2]/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#073D42]">
                  {unit.badge}
                </span>
                <h3 className="tropics-card-title absolute bottom-5 left-6 right-6 text-white">{unit.title}</h3>
              </div>
              <div className="p-6 sm:p-8 flex flex-col flex-1">
                <dl className="divide-y divide-[#073D42]/10 border-y border-[#073D42]/10 mb-7">
                  {unit.details.map((d) => (
                    <div key={d.label} className="flex items-center justify-between py-3 text-sm">
                      <dt className="text-[#06292C]/55">{d.label}</dt>
                      <dd className="m-0 font-semibold text-[#06292C]">{d.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({
                        title: `${unit.title} — Price List`,
                        unit: unit.formUnit,
                        document: `${unit.title} Price List & Floor Plan`,
                        submitLabel: "Send Me the Price List",
                      })
                    }
                    className="tropics-btn-gold inline-flex items-center gap-2 rounded-full font-bold px-5 py-3 text-sm"
                  >
                    Get Price List <IoArrowForward />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({
                        title: `${unit.title} — Floor Plan`,
                        unit: unit.formUnit,
                        document: `${unit.title} Floor Plan`,
                        submitLabel: "Send Me the Floor Plan",
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-[#073D42]/20 hover:border-[#073D42] text-[#073D42] font-semibold px-5 py-3 text-sm transition-colors"
                  >
                    Floor Plan
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Official teaser reel (9:16). The video file is only attached once the
   section nears the viewport, then plays muted on loop while visible and
   pauses when scrolled away — no cost to initial page load. Visitors who
   prefer reduced motion get a tap-to-play poster instead of autoplay. */
function Reel({ onOpenModal }) {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [load, setLoad] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setLoad(true);
      return undefined;
    }
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    nearObserver.observe(el);
    return () => nearObserver.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    const video = videoRef.current;
    if (!load || !el || !video || reducedMotion || typeof IntersectionObserver === "undefined") return undefined;
    const visObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => setAutoplayBlocked(true));
        else video.pause();
      },
      { threshold: 0.35 }
    );
    visObserver.observe(el);
    return () => visObserver.disconnect();
  }, [load, reducedMotion]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused) video.play().catch(() => {});
  };

  const playNow = () => {
    setLoad(true);
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };

  return (
    <section id="teaser" className="relative bg-[#F3EBDD] pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <div className="tropics-sun absolute top-1/2 right-[8%] -translate-y-1/2 w-[560px] h-[560px] rounded-full opacity-70 pointer-events-none" />
      <div className="relative max-w-[1320px] mx-auto grid lg:grid-cols-[1fr_auto] gap-12 lg:gap-24 items-center">
        <div className="order-2 lg:order-1">
          <SectionHeader
            eyebrow="The Official Teaser"
            title={
              <>
                The Tropics, <em className="text-[#0E7C6B]">in motion</em>
              </>
            }
            subtitle="A first look at the newest island address from DAMAC Properties. Register now to receive the price list, floor plans and payment plan."
          />
          <motion.div {...fadeUp} className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenModal(PRICE_CTA)}
              className="tropics-btn-gold inline-flex items-center gap-2 rounded-full font-bold px-6 py-3.5 text-sm"
            >
              Register Your Interest <IoArrowForward />
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#073D42]/20 hover:border-[#073D42] text-[#073D42] font-semibold px-6 py-3.5 text-sm transition-colors"
            >
              <FaWhatsapp className="text-[#25D366]" /> Ask on WhatsApp
            </a>
          </motion.div>
        </div>

        <motion.div {...fadeUp} className="order-1 lg:order-2 flex justify-center">
          <div
            ref={wrapRef}
            className="relative w-[260px] sm:w-[300px] lg:w-[340px] aspect-[9/16] rounded-[38px] overflow-hidden bg-[#04262A] border-[6px] border-[#FBF8F2] shadow-2xl shadow-[#073D42]/30 rotate-0 lg:rotate-[2deg]"
          >
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              poster={IMAGES.reelPoster}
              src={load ? IMAGES.reelVideo : undefined}
              muted
              loop
              playsInline
              preload="none"
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
              aria-label="The Tropics by DAMAC Properties official teaser video"
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

            {paused && (reducedMotion || !load || autoplayBlocked) && (
              <button
                type="button"
                onClick={playNow}
                aria-label="Play teaser video"
                className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/90 hover:bg-white text-[#04262A] flex items-center justify-center shadow-xl"
              >
                <IoPlay className="text-2xl translate-x-0.5" />
              </button>
            )}

            <span className="absolute top-4 left-4 rounded-full bg-black/35 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
              Teaser
            </span>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              aria-pressed={!muted}
              className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#04262A] flex items-center justify-center shadow-lg transition-colors"
            >
              {muted ? <IoVolumeMute className="text-lg" /> : <IoVolumeHigh className="text-lg" />}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* 50/50 payment plan: headline figures on the left, milestones on the right.
   The bar's segments are sized by each milestone's percentage. */
function PaymentPlan() {
  return (
    <motion.div
      {...fadeUp}
      className="mt-14 rounded-[30px] border border-white/12 bg-[#04262A]/60 backdrop-blur-md p-6 sm:p-10 grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-center"
    >
      <div>
        <p className="tropics-eyebrow text-[#5EEAD4] mb-3">Payment Plan</p>
        <p className="tropics-display text-[#E7CB98] text-6xl sm:text-7xl font-medium leading-none mb-3">
          50<span className="text-white/35 mx-1">/</span>50
        </p>
        <p className="text-white/75 text-[15px] mb-7">Pay 50% during construction and the remaining 50% on handover.</p>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-px rounded-2xl overflow-hidden bg-white/10 border border-white/10">
          {PRICE_HIGHLIGHTS.map((h) => (
            <div key={h.label} className="bg-[#04262A]/70 px-4 py-4">
              <dt className="text-white/60 text-[10.5px] uppercase tracking-[0.16em] font-semibold mb-1.5">{h.label}</dt>
              <dd className="m-0">
                <span className="block tropics-display text-white text-2xl font-semibold leading-tight whitespace-nowrap">{h.value}</span>
                <span className="block text-[12px] text-[#E7CB98]/85 mt-0.5">{h.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <div className="flex h-3 gap-[3px] rounded-full overflow-hidden" aria-hidden="true">
          {PAYMENT_PLAN.map((p) => (
            <span key={p.title} style={{ width: `${p.percent}%`, background: p.color }} />
          ))}
        </div>
        <ol className="mt-7 grid grid-cols-2 gap-x-5 gap-y-7">
          {PAYMENT_PLAN.map((p) => (
            <li key={p.title} className="border-l-2 pl-4" style={{ borderColor: p.color }}>
              <p className="tropics-display text-white text-4xl sm:text-5xl font-medium leading-none mb-2">
                {p.percent}
                <span className="text-xl text-white/60">%</span>
              </p>
              <p className="font-bold text-[15px] mb-0.5">{p.title}</p>
              <p className="text-white/60 text-[13px] m-0">{p.when}</p>
            </li>
          ))}
        </ol>
      </div>
    </motion.div>
  );
}

function RegisterEarly({ onOpenModal }) {
  return (
    <section id="register-early" className="relative bg-[#073D42] text-white pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 pointer-events-none">
        <Image src={IMAGES.texturePalms} alt="" fill sizes="100vw" className="object-cover object-top opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#073D42]/70 via-[#073D42]/80 to-[#073D42]" />
      </div>
      <Wave fill="#F3EBDD" position="top" flip />
      <div className="tropics-sun absolute -bottom-48 -left-32 w-[520px] h-[520px] rounded-full opacity-40 pointer-events-none" />
      <div className="relative max-w-[1320px] mx-auto">
        <SectionHeader
          light
          center
          eyebrow="Payment Plan & EOI"
          title={
            <>
              Secure your place <em className="text-[#E7CB98]">before launch</em>
            </>
          }
          subtitle="Launching from AED 699K with a 50/50 payment plan and handover expected in 2030. Secure your preferred unit with an EOI from just AED 15K."
        />

        <PaymentPlan />

        <div className="grid md:grid-cols-3 gap-5 mt-6">
          {EOI_STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.1 }}
              className="relative rounded-[26px] border border-white/12 bg-white/[0.05] backdrop-blur-sm p-7 sm:p-8"
            >
              <p className="tropics-display text-[#E7CB98] text-5xl font-medium leading-none mb-5">{s.step}</p>
              <h3 className="text-lg font-bold mb-2">{s.title}</h3>
              <p className="text-white/70 text-sm">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.div {...fadeUp} className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => onOpenModal(PRICE_CTA)}
            className="tropics-btn-gold inline-flex items-center gap-2 rounded-full font-bold px-8 py-4 text-sm"
          >
            Register My Interest <IoArrowForward />
          </button>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {TRUST_PILLARS.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[13px] text-white/75">
                <FaCheck className="text-[#5EEAD4] text-[10px]" /> {t}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

function Lifestyle({ onOpenModal }) {
  const [active, setActive] = useState(LIFESTYLE[0].id);
  const current = LIFESTYLE.find((l) => l.id === active) || LIFESTYLE[0];

  return (
    <section id="lifestyle" className="relative bg-[#04262A] text-white py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <Image src={IMAGES.textureGreen} alt="" fill sizes="100vw" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-[#04262A]/40" />
      </div>
      <div className="relative max-w-[1320px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-10">
          <SectionHeader
            light
            eyebrow="Island Lifestyle"
            title={
              <>
                Every day feels like a <em className="text-[#E7CB98]">getaway</em>
              </>
            }
          />
          <div role="tablist" aria-label="Lifestyle" className="tropics-no-scrollbar flex gap-2 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
            {LIFESTYLE.map((l) => (
              <button
                key={l.id}
                role="tab"
                aria-selected={active === l.id}
                type="button"
                onClick={() => setActive(l.id)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-[13px] font-semibold border transition-all ${
                  active === l.id
                    ? "bg-[#E7CB98] border-[#E7CB98] text-[#04262A]"
                    : "border-white/20 text-white/75 hover:border-white/50 hover:text-white"
                }`}
              >
                {l.tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.45fr_1fr] gap-6 lg:gap-10 items-stretch">
          <div className="relative h-[320px] sm:h-[480px] lg:h-[560px] rounded-[32px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0"
              >
                <Image src={current.image} alt={current.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04262A]/50 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="rounded-[32px] border border-white/10 bg-white/[0.04] p-7 sm:p-10 flex flex-col"
            >
              <p className="tropics-eyebrow text-[#5EEAD4] mb-4">{current.tab}</p>
              <h3 className="tropics-section-title !text-[clamp(1.8rem,3vw,2.5rem)] mb-4">{current.title}</h3>
              <p className="text-white/70 mb-8">{current.desc}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
                {current.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-sm text-white/90">
                    <span className="w-7 h-7 rounded-full bg-[#2FB7B3]/20 text-[#5EEAD4] flex items-center justify-center flex-shrink-0">
                      <FaCheck className="text-[10px]" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() =>
                  onOpenModal({
                    title: "Get the DAMAC Islands Amenities Guide",
                    document: "Brochure & Amenities Guide",
                    submitLabel: "Send Me the Brochure",
                  })
                }
                className="mt-auto self-start inline-flex items-center gap-2 text-[#E7CB98] hover:text-white font-semibold text-sm transition-colors"
              >
                Explore the full brochure <IoArrowForward />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <Wave fill="#FBF8F2" />
    </section>
  );
}

function Amenities() {
  return (
    <section id="amenities" className="relative bg-[#FBF8F2] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Image src={IMAGES.textureMarble} alt="" fill sizes="100vw" className="object-cover opacity-80" />
      </div>
      <div className="relative max-w-[1320px] mx-auto grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <SectionHeader
            eyebrow="Amenities"
            title={
              <>
                <span className="text-[#0E7C6B]">26+</span> ways to <em>live the island life</em>
              </>
            }
            subtitle="From an indoor Aqua Dome to a hot springs spa, bird park and tortoise garden, DAMAC Islands brings the resort to your doorstep."
          />
        </div>

        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {AMENITIES.map((a, i) => {
            const Icon = AMENITY_ICONS[a.icon] || MdWaves;
            return (
              <motion.li
                key={a.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: (i % 6) * 0.05 }}
                className="group rounded-3xl border border-[#073D42]/10 bg-white p-5 sm:p-6 hover:border-[#2FB7B3]/50 hover:shadow-xl hover:shadow-[#073D42]/10 hover:-translate-y-0.5 transition-all"
              >
                <span className="w-12 h-12 rounded-2xl bg-[#E6F6F4] text-[#0E7C6B] group-hover:bg-[#073D42] group-hover:text-[#E7CB98] flex items-center justify-center mb-4 transition-colors">
                  <Icon className="text-[22px]" />
                </span>
                <p className="text-[14px] sm:text-[15px] font-semibold text-[#06292C] leading-snug">{a.title}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Gallery() {
  const [idx, setIdx] = useState(null);
  const open = idx !== null;
  const prev = useCallback(() => setIdx((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length), []);
  const next = useCallback(() => setIdx((i) => (i + 1) % GALLERY_ITEMS.length), []);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, prev, next]);

  // 4-col mosaic block of 6 tiles (2x2 feature, a tall tile, two wide tiles),
  // repeated for every 6 images — always gap-free.
  const spans = [
    "col-span-2 row-span-2",
    "col-span-1 row-span-1",
    "col-span-1 row-span-2",
    "col-span-1 row-span-1",
    "col-span-2 row-span-1",
    "col-span-2 row-span-1",
  ];

  return (
    <section id="gallery" className="bg-[#F3EBDD] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto">
        <div className="mb-12">
          <SectionHeader
            center
            eyebrow="Gallery"
            title={
              <>
                A glimpse of <em className="text-[#0E7C6B]">The Tropics</em>
              </>
            }
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] sm:auto-rows-[210px] gap-3 sm:gap-4">
          {GALLERY_ITEMS.map((item, i) => (
            <motion.button
              key={item.src + i}
              type="button"
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.05 }}
              onClick={() => setIdx(i)}
              className={`tropics-zoom group relative overflow-hidden rounded-[22px] text-left ${spans[i % spans.length]}`}
              aria-label={`Open image: ${item.label}`}
            >
              <Image src={item.src} alt={item.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#04262A]/65 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                <span className="tropics-display text-lg sm:text-xl italic">{item.label}</span>
                <IoExpand className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#021A1D]/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setIdx(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <IoClose className="text-xl" />
          </button>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <FaChevronLeft />
          </button>
          <div className="relative w-full max-w-5xl aspect-[16/10]" onClick={(e) => e.stopPropagation()}>
            <Image src={GALLERY_ITEMS[idx].src} alt={GALLERY_ITEMS[idx].alt} fill sizes="90vw" className="object-contain" />
          </div>
          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <FaChevronRight />
          </button>
          <p className="absolute bottom-6 inset-x-0 text-center text-white/80 text-sm">
            {GALLERY_ITEMS[idx].label} · {idx + 1} / {GALLERY_ITEMS.length}
          </p>
        </div>
      )}
    </section>
  );
}

function Location({ onOpenModal }) {
  return (
    <section id="location" className="bg-[#FBF8F2] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <SectionHeader
            eyebrow="Location"
            title={
              <>
                Connected to <em className="text-[#0E7C6B]">the best of Dubai</em>
              </>
            }
            subtitle="DAMAC Islands sits in Al Yalayis 1, Dubailand — minutes from Al Maktoum International Airport, with quick road links to Downtown Dubai, Dubai Marina and Jebel Ali."
          />

          <motion.ul {...fadeUp} className="mt-9 divide-y divide-[#073D42]/10 border-y border-[#073D42]/10">
            {LOCATION_TIMES.map((l) => (
              <li key={l.place} className="flex items-center gap-5 py-3.5">
                <span className="tropics-display text-[#073D42] text-[1.7rem] font-medium w-32 flex-shrink-0 leading-none whitespace-nowrap">
                  {l.time}
                  <span className="text-xs font-sans font-semibold text-[#06292C]/50 ml-1 tracking-wider">MIN</span>
                </span>
                <span className="text-[15px] text-[#06292C]/85">{l.place}</span>
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div {...fadeUp} className="relative">
          <div className="relative h-[380px] sm:h-[520px] rounded-[32px] overflow-hidden shadow-2xl shadow-[#073D42]/15 border border-[#073D42]/10 bg-[#E6F6F4]">
            <iframe
              title="DAMAC Islands location map"
              src="https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sDAMAC+Islands,+Dubai!6i12"
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <div className="absolute -bottom-6 left-6 right-6 sm:left-auto sm:right-8 sm:w-80 rounded-2xl bg-[#04262A] text-white p-5 shadow-xl">
            <p className="flex items-center gap-2 text-sm font-semibold mb-1">
              <FaMapMarkerAlt className="text-[#E7CB98]" /> DAMAC Islands, Dubailand
            </p>
            <p className="text-white/65 text-xs mb-3">Ask for the community masterplan and building locations.</p>
            <button
              type="button"
              onClick={() =>
                onOpenModal({
                  title: "Get the DAMAC Islands Masterplan",
                  document: "Masterplan & Location Map",
                  submitLabel: "Send Me the Masterplan",
                })
              }
              className="inline-flex items-center gap-1.5 text-[#E7CB98] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Get Masterplan <IoArrowForward />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <section id="faq" className="bg-[#F3EBDD] pt-28 pb-20 sm:pt-32 sm:pb-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-[1100px] mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
        <SectionHeader
          eyebrow="FAQ"
          title={
            <>
              Before you <em className="text-[#0E7C6B]">enquire</em>
            </>
          }
          subtitle="Answers to the questions buyers ask most about The Tropics by DAMAC Properties."
        />
        <div className="divide-y divide-[#073D42]/12 border-y border-[#073D42]/12">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openIdx === i;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="text-[15px] sm:text-base font-semibold text-[#06292C]">{item.q}</span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                        isOpen ? "bg-[#073D42] text-[#E7CB98]" : "bg-[#FBF8F2] text-[#073D42]"
                      }`}
                    >
                      {isOpen ? <FaMinus className="text-[10px]" /> : <FaPlus className="text-[10px]" />}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-12 text-[#06292C]/70 text-[15px]">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="relative bg-[#04262A] text-white py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden scroll-mt-20">
      <div className="absolute inset-0">
        <Image src={IMAGES.waterfallYoga} alt="" fill sizes="100vw" className="object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#04262A]/95 via-[#04262A]/80 to-[#073D42]/70" />
      </div>
      <Wave fill="#F3EBDD" position="top" />

      <div className="relative max-w-[1320px] mx-auto grid lg:grid-cols-[1fr_0.9fr] gap-12 lg:gap-16 items-center">
        <div>
          <SectionHeader
            light
            eyebrow="Private Enquiries"
            title={
              <>
                Find your place in <em className="text-[#E7CB98]">The Tropics</em>
              </>
            }
            subtitle="Register your interest and a DNK Real Estate adviser will share the full price list, floor plans and payment plan."
          />
          <motion.ul {...fadeUp} className="mt-8 space-y-3">
            {TRUST_PILLARS.map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm text-white/85">
                <span className="w-6 h-6 rounded-full bg-[#2FB7B3]/25 text-[#5EEAD4] flex items-center justify-center">
                  <FaCheck className="text-[9px]" />
                </span>
                {t}
              </li>
            ))}
          </motion.ul>
          <motion.div {...fadeUp} className="mt-9 flex flex-wrap gap-3">
            <a
              href={`tel:${PHONE}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-[#E7CB98] hover:text-[#E7CB98] px-5 py-3 text-sm font-semibold transition-colors"
            >
              <FaPhoneAlt className="text-xs" /> {PHONE_DISPLAY}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:brightness-105 text-white px-5 py-3 text-sm font-semibold transition-all"
            >
              <FaWhatsapp /> WhatsApp
            </a>
          </motion.div>
        </div>

        <motion.div {...fadeUp} className="rounded-[30px] bg-[#FBF8F2] text-[#06292C] p-6 sm:p-9 shadow-2xl shadow-black/40">
          <p className="tropics-eyebrow text-[#0E7C6B] mb-2">Register Your Interest</p>
          <h3 className="tropics-card-title mb-1.5">Launch prices &amp; floor plans</h3>
          <p className="text-[#06292C]/65 text-sm mb-6">Free and no obligation. We reply within working hours.</p>
          <TropicsForm theme="light" defaultDocument="Launch Price List, Floor Plans & Payment Plan" submitLabel="Register My Interest" />
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative bg-[#021A1D] text-white pt-14 pb-28 sm:pb-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <Image src={IMAGES.textureGreen} alt="" fill sizes="100vw" className="object-cover opacity-60 pointer-events-none" />
      <div className="relative max-w-[1320px] mx-auto">
        <div className="grid md:grid-cols-[1.3fr_1fr_1fr] gap-10 pb-10 border-b border-white/10">
          <div>
            <Logo className="mb-5" />
            <p className="text-white/55 text-sm leading-relaxed max-w-sm mb-5">
              Resort-style studio and 1-bedroom apartments at DAMAC Islands, Dubailand — surrounded by turquoise lagoons, cascading waterfalls and more than 26 island-inspired amenities.
            </p>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#E7CB98] text-white/65 hover:text-[#04262A] flex items-center justify-center transition-colors"
                >
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45 mb-4">Explore</p>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className="text-sm text-white/65 hover:text-[#E7CB98] transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45 mb-4">Contact Adviser</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-white/60">
                <FaMapMarkerAlt className="text-[#E7CB98] mt-1 flex-shrink-0" />
                <span>Suite No: 603, Sama Building, Al Barsha 1, Dubai, UAE</span>
              </li>
              <li>
                <a href={`tel:${PHONE}`} className="flex items-center gap-2.5 text-sm text-white/65 hover:text-white transition-colors">
                  <FaPhoneAlt className="text-[#E7CB98] flex-shrink-0" /> {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-white/65 hover:text-[#5EEAD4] transition-colors">
                  <FaWhatsapp className="text-[#5EEAD4] flex-shrink-0" /> WhatsApp Us
                </a>
              </li>
              <li>
                <a href="mailto:info@dnkre.com" className="flex items-center gap-2.5 text-sm text-white/65 hover:text-white transition-colors">
                  <FaEnvelope className="text-[#E7CB98] flex-shrink-0" /> info@dnkre.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40 md:pr-20">
          <p className="mb-0">&copy; {year} DNK Real Estate. All rights reserved.</p>
          <Link href="/privacy-policy" className="text-white/55 hover:text-[#E7CB98] transition-colors">
            Privacy Policy
          </Link>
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
      const inContact = contactEl ? contactEl.getBoundingClientRect().top < window.innerHeight * 0.85 : false;
      setVisible(passedHero && !inContact);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`md:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${visible ? "translate-y-0" : "translate-y-full"}`}>
      <div className="bg-[#04262A]/95 backdrop-blur-xl border-t border-white/15 px-3 py-2.5 flex items-center gap-2 shadow-2xl">
        <a
          href={`tel:${PHONE}`}
          aria-label="Call us"
          className="w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-white flex-shrink-0"
        >
          <FaPhoneAlt className="text-sm" />
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp us"
          className="w-11 h-11 rounded-full bg-[#25D366] flex items-center justify-center text-white flex-shrink-0"
        >
          <FaWhatsapp className="text-lg" />
        </a>
        <button
          type="button"
          onClick={() => onOpenModal(PRICE_CTA)}
          className="tropics-btn-gold flex-1 rounded-full font-bold py-3 text-xs uppercase tracking-wider"
        >
          Register Interest
        </button>
      </div>
    </div>
  );
}

function Modal({ context, onClose }) {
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
    <div className="fixed inset-0 z-50 bg-[#021A1D]/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tropics-modal-title"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-md rounded-[28px] bg-[#FBF8F2] overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-28">
          <Image src={IMAGES.floatingPavilions} alt="" fill sizes="448px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04262A]/80 to-[#04262A]/20" />
          <p className="absolute bottom-4 left-6 tropics-eyebrow text-[#E7CB98]">The Tropics · DAMAC Islands</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#06292C] flex items-center justify-center"
          >
            <IoClose className="text-lg" />
          </button>
        </div>
        <div className="p-6 sm:p-8 pt-6">
          <h3 id="tropics-modal-title" className="tropics-card-title text-[#06292C] mb-1.5">
            {context.title || "Register Your Interest"}
          </h3>
          <p className="text-xs text-[#06292C]/65 mb-5">
            Receive the full price list, floor plans and payment plan from a DNK adviser.
          </p>
          <TropicsForm
            theme="light"
            compact
            defaultUnit={context.unit || ""}
            defaultDocument={context.document || ""}
            submitLabel={context.submitLabel || "Register My Interest"}
            onSuccess={onClose}
          />
        </div>
      </motion.div>
    </div>
  );
}

export default function TropicsLanding() {
  const [modalContext, setModalContext] = useState(null);
  const openModal = useCallback((ctx) => setModalContext(ctx || {}), []);
  const closeModal = useCallback(() => setModalContext(null), []);

  return (
    <div className="tropics-root min-h-screen">
      <Header onOpenModal={openModal} />
      <main>
        <Hero onOpenModal={openModal} />
        <Marquee />
        <Overview onOpenModal={openModal} />
        <Campaign onOpenModal={openModal} />
        <Residences onOpenModal={openModal} />
        <Reel onOpenModal={openModal} />
        <RegisterEarly onOpenModal={openModal} />
        <Lifestyle onOpenModal={openModal} />
        <Amenities />
        <Gallery />
        <Location onOpenModal={openModal} />
        <Faq />
        <Contact />
      </main>
      <Footer />

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp DNK Real Estate"
        className="hidden md:flex fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:scale-105 text-white items-center justify-center shadow-xl shadow-black/30 transition-transform"
      >
        <FaWhatsapp className="text-2xl" />
      </a>

      <StickyMobileBar onOpenModal={openModal} />
      {modalContext && <Modal context={modalContext} onClose={closeModal} />}
    </div>
  );
}
