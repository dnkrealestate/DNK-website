"use client";
import React from "react";
import { MdCheck } from "react-icons/md";

// Numbered step bar for the project wizard (same idea as the Distress Deals
// admin StepIndicator). Every step is clickable so admins can jump around.
export default function ProjectStepIndicator({ step, labels, onJump }) {
  return (
    <nav aria-label="Project form steps" className="mb-6">
      <ol className="flex flex-wrap items-center gap-y-3">
        {labels.map((label, i) => {
          const n = i + 1;
          const done = step > n;
          const active = step === n;
          return (
            <li
              key={label}
              className="flex items-center"
              style={i < labels.length - 1 ? { flex: 1, minWidth: "fit-content" } : undefined}
            >
              <button
                type="button"
                onClick={() => onJump(n)}
                aria-current={active ? "step" : undefined}
                className="flex shrink-0 items-center gap-2"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    step >= n
                      ? "bg-[#18A4A0] text-white"
                      : "border border-[#D7DCE3] bg-white text-[#8791A1]"
                  }`}
                >
                  {done ? <MdCheck className="text-sm" /> : n}
                </span>
                <span
                  className={`whitespace-nowrap text-sm font-semibold ${
                    step >= n ? "text-[#1A2233]" : "text-[#8791A1]"
                  }`}
                >
                  {label}
                </span>
              </button>
              {i < labels.length - 1 && (
                <div
                  className={`mx-3 h-px flex-1 ${done ? "bg-[#18A4A0]" : "bg-[#D7DCE3]"}`}
                  style={{ minWidth: 20 }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
