"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MdSearch, MdOpenInNew, MdAdd, MdKeyboardReturn } from "react-icons/md";
import { ALL_NAV_ITEMS } from "./navConfig";

const QUICK_ACTIONS = [
  {
    id: "new-project",
    label: "Create New Project",
    description: "Launch the 5-step project wizard",
    href: "/dashboard/addProject/new",
    icon: MdAdd,
    keywords: "new add create project property listing",
  },
  {
    id: "view-site",
    label: "Open Live Website",
    description: "Open www.dnkre.com in a new tab",
    external: "https://www.dnkre.com",
    icon: MdOpenInNew,
    keywords: "live website public view dnkre open",
  },
];

export default function CommandPalette({ open, onClose }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [
      ...QUICK_ACTIONS.map((a) => ({ ...a, group: "Quick Actions" })),
      ...ALL_NAV_ITEMS.map((n) => ({
        id: n.href,
        label: n.label,
        description: n.description,
        href: n.href,
        icon: n.icon,
        keywords: `${n.section} ${n.keywords || ""}`,
        group: n.section,
      })),
    ];
    if (!q) return all;
    return all.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.description || "").toLowerCase().includes(q) ||
        (i.keywords || "").toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const runItem = (item) => {
    if (!item) return;
    onClose();
    if (item.external) {
      window.open(item.external, "_blank", "noopener,noreferrer");
    } else if (item.href) {
      router.push(item.href);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((idx) => (items.length ? (idx + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((idx) =>
        items.length ? (idx - 1 + items.length) % items.length : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      runItem(items[activeIndex]);
    }
  };

  return (
    <div
      className="dnk-modal-backdrop fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/50 px-4 pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <MdSearch className="shrink-0 text-xl text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a page or run an action..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline">
            ESC
          </kbd>
        </div>

        <div className="dnk-admin-scroll max-h-[55vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching pages for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="space-y-0.5">
              {items.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runItem(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active ? "bg-teal-50 text-teal-900" : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Icon className="text-lg" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.label}</p>
                        {item.description && (
                          <p
                            className={`truncate text-xs ${
                              active ? "text-teal-700/80" : "text-slate-500"
                            }`}
                          >
                            {item.description}
                          </p>
                        )}
                      </div>
                      <span
                        className={`hidden shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:inline ${
                          active
                            ? "bg-teal-100 text-teal-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {item.group}
                      </span>
                      {active && (
                        <MdKeyboardReturn className="shrink-0 text-sm text-teal-600" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px]">↑↓</kbd>{" "}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px]">↵</kbd>{" "}
              Open
            </span>
          </div>
          <span>DNK Admin Command</span>
        </div>
      </div>
    </div>
  );
}
