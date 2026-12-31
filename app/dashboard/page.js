"use client";

import Link from "next/link";
import {
  MdApartment,
  MdPeopleAlt,
  MdWeb,
  MdMail,
  MdArticle,
  MdArrowForward,
  MdOpenInNew,
} from "react-icons/md";
import AnalyticsSummary from "./components/AnalyticsSummary";
import ServerStatus from "./components/ServerStatus";

const QUICK_LINKS = [
  {
    href: "/dashboard/addProject",
    label: "Projects",
    hint: "Manage listings",
    icon: MdApartment,
    accent: "bg-sky-50 text-sky-700 group-hover:bg-sky-600 group-hover:text-white",
  },
  {
    href: "/dashboard/leads",
    label: "Leads",
    hint: "Live inquiries",
    icon: MdPeopleAlt,
    accent: "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white",
  },
  {
    href: "/dashboard/landing-pages",
    label: "Landing Studio",
    hint: "Campaign builder",
    icon: MdWeb,
    accent: "bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white",
  },
  {
    href: "/dashboard/email-broadcast",
    label: "Email Broadcast",
    hint: "Send campaigns",
    icon: MdMail,
    accent: "bg-violet-50 text-violet-700 group-hover:bg-violet-600 group-hover:text-white",
  },
  {
    href: "/dashboard/addNews",
    label: "News & Blog",
    hint: "Publish articles",
    icon: MdArticle,
    accent: "bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white",
  },
];

export const DashboardHome = () => {
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Executive Welcome Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#0F2C45] to-[#114B5F] p-6 text-white shadow-[0_12px_40px_rgba(15,44,69,0.22)] sm:p-7">
        {/* Subtle decorative radial glow */}
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#CE8745]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-300">
              {todayLabel}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[28px]">
              Welcome back to DNK Console
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Monitor live website traffic, capture incoming property leads, and manage every campaign from one unified command center.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/addProject/new"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-teal-900/25 transition-all hover:bg-teal-400"
            >
              + New Project
            </Link>
            <a
              href="https://www.dnkre.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              Live Site <MdOpenInNew className="text-sm" />
            </a>
          </div>
        </div>
      </section>

      {/* Quick Access Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${item.accent}`}
              >
                <Icon className="text-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-slate-900">
                  {item.label}
                </p>
                <p className="truncate text-[11px] text-slate-500">{item.hint}</p>
              </div>
              <MdArrowForward className="shrink-0 text-sm text-slate-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-600" />
            </Link>
          );
        })}
      </section>

      {/* Live Analytics Section */}
      <AnalyticsSummary />

      {/* Server Health & Recent Errors */}
      <ServerStatus />
    </div>
  );
};

export default DashboardHome;
