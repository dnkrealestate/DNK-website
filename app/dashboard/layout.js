"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MdLogout,
  MdMenu,
  MdClose,
  MdSearch,
  MdChevronLeft,
  MdChevronRight,
  MdOpenInNew,
  MdAdd,
  MdApartment,
  MdArticle,
  MdMail,
  MdWeb,
} from "react-icons/md";
import Swal from "sweetalert2";
import dnkLogo from "@/public/assets/logo/dnklogo_1.webp";
import { userUserServices } from "../../services/userServices";
import { NAV_SECTIONS, findActiveNav } from "./components/ui/navConfig";
import CommandPalette from "./components/ui/CommandPalette";
import "./dashboard.css";

const QUICK_CREATE = [
  { href: "/dashboard/addProject/new", label: "New Project", icon: MdApartment },
  { href: "/dashboard/addNews", label: "New Article", icon: MdArticle },
  { href: "/dashboard/email-broadcast", label: "Email Campaign", icon: MdMail },
  { href: "/dashboard/landing-pages", label: "Landing Page", icon: MdWeb },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logoutUser } = userUserServices();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const quickRef = useRef(null);

  const activeNav = findActiveNav(pathname);

  // Restore sidebar preference safely on client
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dnk_admin_sidebar_collapsed");
      if (saved === "1") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dnk_admin_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Global Cmd/Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close Quick Create dropdown when clicking outside
  useEffect(() => {
    if (!quickOpen) return;
    const onClick = (e) => {
      if (quickRef.current && !quickRef.current.contains(e.target)) {
        setQuickOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [quickOpen]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setQuickOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Sign out of DNK Admin?",
      text: "You'll need to log in again to manage site content.",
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
    router.push("/admin");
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
          className={`shrink-0 text-[18px] transition-transform duration-150 ${
            isActive ? "text-white" : "text-slate-400 group-hover:text-white"
          }`}
        />
        {!isCompact && <span className="truncate">{item.label}</span>}
      </button>
    );
  };

  const buildSidebar = (isCompact = false) => (
    <div className="flex h-full flex-col bg-[#0B1220] text-white">
      {/* Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/[0.07] ${
          isCompact ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Link
          href="/dashboard"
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
          <span className="hidden rounded-md border border-[#CE8745]/30 bg-[#CE8745]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E5A96A] lg:inline">
            Admin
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

      {/* Navigation Sections */}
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

      {/* Footer Utilities */}
      <div className="shrink-0 space-y-2 border-t border-white/[0.07] p-3">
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
          {isCompact ? (
            <MdChevronRight className="text-lg" />
          ) : (
            <MdChevronLeft className="text-lg" />
          )}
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
        {/* Glassmorphic Topbar (div w/ role=banner avoids global header.sticky CSS in globals.css) */}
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
              <span className="hidden text-slate-400 sm:inline">Admin</span>
              {activeNav?.section && (
                <>
                  <span className="hidden text-slate-300 sm:inline">/</span>
                  <span className="hidden text-slate-500 md:inline">
                    {activeNav.section}
                  </span>
                </>
              )}
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="truncate font-semibold text-slate-900">
                {activeNav?.label || "Dashboard"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium text-slate-500 transition-all hover:border-slate-300 hover:bg-white hover:text-slate-800 sm:w-52 sm:justify-between"
            >
              <span className="flex items-center gap-2">
                <MdSearch className="text-base text-slate-400" />
                <span className="hidden sm:inline">Quick jump...</span>
              </span>
              <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline">
                Ctrl K
              </kbd>
            </button>

            {/* Quick Create Dropdown */}
            <div className="relative" ref={quickRef}>
              <button
                type="button"
                onClick={() => setQuickOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl bg-[#0F2C45] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#163B5B]"
              >
                <MdAdd className="text-base" />
                <span className="hidden sm:inline">Create</span>
              </button>
              {quickOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {QUICK_CREATE.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          setQuickOpen(false);
                          router.push(item.href);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                      >
                        <Icon className="text-base text-teal-600" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="mx-0.5 hidden h-5 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />

            {/* Logout Button */}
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

        {/* Page Body */}
        <main className="flex-1">
          <div className="dnk-fade-in mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* Command Palette Overlay */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
