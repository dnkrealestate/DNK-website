"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MdSpaceDashboard,
  MdHowToReg,
  MdEventNote,
  MdAddBox,
  MdPersonAdd,
  MdLock,
  MdDialpad,
  MdLogout,
  MdMenu,
  MdClose,
  MdChevronLeft,
  MdChevronRight,
  MdOpenInNew,
  MdAdminPanelSettings,
} from "react-icons/md";
import Swal from "sweetalert2";
import dnkLogo from "@/public/assets/logo/dnklogo_1.webp";
import { userUserServices } from "@/services/userServices";
import "@/app/dashboard/dashboard.css";

const NAV_SECTIONS = [
  {
    label: "Events",
    items: [
      { href: "/roadshow", label: "Event Dashboard", icon: MdSpaceDashboard },
      { href: "/roadshow/client-register", label: "Client Registration", icon: MdHowToReg },
      { href: "/roadshow/meetings", label: "Meeting Appointments", icon: MdEventNote },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/roadshow/create", label: "Create Roadshow", icon: MdAddBox },
      { href: "/roadshow/add-source-rm", label: "Source RMs", icon: MdPersonAdd },
      { href: "/roadshow/announcement-pin", label: "Announcement PIN", icon: MdDialpad },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/roadshow/user-edit", label: "Change Password", icon: MdLock },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);

function findActiveNav(pathname) {
  if (!pathname) return null;
  if (pathname === "/roadshow") return ALL_NAV_ITEMS[0];
  return (
    ALL_NAV_ITEMS.find((i) => i.href === pathname) ||
    ALL_NAV_ITEMS.find(
      (i) => i.href !== "/roadshow" && pathname.startsWith(i.href + "/")
    ) ||
    (pathname.startsWith("/roadshow/register/") ? ALL_NAV_ITEMS[0] : null)
  );
}

export default function LayoutRoadshow({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logoutUser } = userUserServices();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const activeNav = findActiveNav(pathname);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dnk_roadshow_sidebar_collapsed");
      if (saved === "1") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dnk_roadshow_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Sign out of Roadshow?",
      text: "You'll need to sign in again to manage events.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sign out",
      confirmButtonColor: "#0F2C45",
      cancelButtonColor: "#94A3B8",
    });
    if (!result.isConfirmed) return;

    await logoutUser();
    localStorage.removeItem("login");
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "Signed out successfully",
      showConfirmButton: false,
      timer: 2200,
    });
    router.push("/login");
  };

  const renderNavLink = (item, isCompact) => {
    const Icon = item.icon;
    const isActive = activeNav?.href === item.href;

    return (
      <button
        key={item.href}
        type="button"
        title={isCompact ? item.label : undefined}
        onClick={() => {
          router.push(item.href);
          setMobileOpen(false);
        }}
        className={`group relative flex w-full items-center ${
          isCompact ? "justify-center px-2" : "gap-3 px-3"
        } rounded-xl py-2.5 text-left text-[13px] font-medium transition-all duration-150 ${
          isActive
            ? "bg-gradient-to-r from-teal-600 to-teal-500 text-white shadow-[0_4px_14px_rgba(13,148,136,0.32)]"
            : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
        }`}
      >
        <Icon
          className={`shrink-0 text-[18px] ${
            isActive ? "text-white" : "text-slate-400 group-hover:text-white"
          }`}
        />
        {!isCompact && <span className="truncate">{item.label}</span>}
      </button>
    );
  };

  const buildSidebar = (isCompact = false) => (
    <div className="flex h-full flex-col bg-[#0B1220] text-white">
      {/* Brand */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/[0.07] ${
          isCompact ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Link
          href="/roadshow"
          className={`flex items-center gap-2.5 ${isCompact ? "justify-center" : ""}`}
        >
          <div className={`relative shrink-0 ${isCompact ? "h-8 w-8" : "h-9 w-[104px]"}`}>
            <Image
              src={dnkLogo}
              alt="DNK Real Estate"
              fill
              sizes="110px"
              style={{ objectFit: "contain", objectPosition: isCompact ? "center" : "left center" }}
              priority
            />
          </div>
        </Link>

        {!isCompact && (
          <span className="hidden rounded-md border border-teal-400/30 bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-300 lg:inline">
            Events
          </span>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <MdClose className="text-xl" />
        </button>
      </div>

      {/* Nav */}
      <nav className="dnk-admin-sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!isCompact ? (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                {section.label}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-white/10" aria-hidden="true" />
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => renderNavLink(item, isCompact))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Links */}
      <div className="shrink-0 space-y-2 border-t border-white/[0.07] p-3">
        <Link
          href="/dashboard"
          title={isCompact ? "Main Admin CMS" : undefined}
          className={`flex items-center ${
            isCompact ? "justify-center px-2" : "justify-between px-3"
          } rounded-xl border border-white/[0.08] bg-white/[0.03] py-2 text-xs font-medium text-slate-300 transition-colors hover:border-[#CE8745]/40 hover:bg-[#CE8745]/10 hover:text-white`}
        >
          {!isCompact && <span>Main Admin CMS</span>}
          <MdAdminPanelSettings className="shrink-0 text-sm" />
        </Link>

        <a
          href="https://www.dnkre.com"
          target="_blank"
          rel="noopener noreferrer"
          title={isCompact ? "View Live Site" : undefined}
          className={`flex items-center ${
            isCompact ? "justify-center px-2" : "justify-between px-3"
          } rounded-xl border border-white/[0.08] bg-white/[0.03] py-2 text-xs font-medium text-slate-300 transition-colors hover:border-teal-500/40 hover:bg-teal-500/10 hover:text-white`}
        >
          {!isCompact && <span>View Live Site</span>}
          <MdOpenInNew className="shrink-0 text-sm" />
        </a>

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`hidden w-full items-center ${
            isCompact ? "justify-center px-2" : "justify-between px-3"
          } rounded-xl py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white lg:flex`}
        >
          {!isCompact && <span>Collapse</span>}
          {isCompact ? <MdChevronRight className="text-lg" /> : <MdChevronLeft className="text-lg" />}
        </button>
      </div>
    </div>
  );

  const sidebarWidth = collapsed ? "lg:w-[76px]" : "lg:w-64";
  const mainPadding = collapsed ? "lg:pl-[76px]" : "lg:pl-64";

  return (
    <div className="dnk-admin min-h-screen">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-0 z-40 hidden transition-all duration-200 lg:block ${sidebarWidth}`}
      >
        {buildSidebar(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="dnk-modal-backdrop absolute inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute bottom-0 left-0 top-0 w-72 max-w-[82vw] shadow-2xl">
            {buildSidebar(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className={`flex min-h-screen flex-col transition-all duration-200 ${mainPadding}`}>
        {/* Topbar uses div role="banner" to avoid global header.sticky CSS override */}
        <div
          role="banner"
          className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md lg:px-8"
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
            >
              <MdMenu className="text-xl" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Roadshow</span>
              {activeNav?.section && (
                <>
                  <span className="hidden text-slate-300 sm:inline">/</span>
                  <span className="hidden text-slate-500 md:inline">{activeNav.section}</span>
                </>
              )}
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="truncate font-semibold text-slate-900">
                {activeNav?.label || "Events"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/roadshow/create")}
              className="hidden items-center gap-1.5 rounded-xl bg-[#0F2C45] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#163B5B] sm:flex"
            >
              <MdAddBox className="text-sm" /> New Event
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <MdLogout className="text-sm" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <main className="flex-1">
          <div className="dnk-fade-in mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
