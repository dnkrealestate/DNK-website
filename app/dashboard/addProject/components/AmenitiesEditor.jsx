"use client";
import React, { useState } from "react";
import { MdAdd, MdClose } from "react-icons/md";
import { AMENITY_GROUPS, AMENITY_META } from "@/utils/amenities";

// Dashboard editor for a project's Features & Amenities: grouped preset
// tick-boxes plus free-text custom amenities. Calls onChange with
// { amenities } or { customAmenities }.
export default function AmenitiesEditor({ amenities, customAmenities, onChange }) {
  const [customInput, setCustomInput] = useState("");

  const selectedCount =
    Object.values(amenities).filter((v) => v === true).length + customAmenities.length;

  const toggle = (key) => {
    const next = { ...amenities };
    if (next[key] === true) delete next[key];
    else next[key] = true;
    onChange({ amenities: next });
  };

  const addCustom = () => {
    const label = customInput.trim().slice(0, 60);
    if (!label) return;
    const exists =
      customAmenities.some((c) => c.toLowerCase() === label.toLowerCase()) ||
      Object.values(AMENITY_META).some((m) => m.label.toLowerCase() === label.toLowerCase());
    if (!exists) onChange({ customAmenities: [...customAmenities, label] });
    setCustomInput("");
  };

  const removeCustom = (label) => {
    onChange({ customAmenities: customAmenities.filter((c) => c !== label) });
  };

  const clearAll = () => onChange({ amenities: {}, customAmenities: [] });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-[#5B6472]">
          <span className="font-semibold text-[#1A2233]">{selectedCount}</span> selected
        </p>
        {selectedCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-[#B42318] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-5">
        {AMENITY_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#7A8494]">
              {group.title}
            </p>
            <div className="flex flex-wrap gap-2">
              {group.keys.map((key) => {
                const meta = AMENITY_META[key];
                if (!meta) return null;
                const Icon = meta.icon;
                const active = amenities[key] === true;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggle(key)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                      active
                        ? "border-[#18A4A0] bg-[#18A4A0]/10 text-[#0F2C45] font-medium"
                        : "border-[#D7DCE3] bg-white text-[#33394B] hover:border-[#0F2C45]/40"
                    }`}
                  >
                    <Icon className={active ? "text-[#18A4A0]" : "text-[#8791A1]"} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#7A8494]">
            Custom amenities
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              maxLength={60}
              placeholder="e.g. Rooftop Infinity Pool"
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              className="w-full rounded-lg border border-[#D7DCE3] bg-white px-3.5 py-2.5 text-sm text-[#1A2233] placeholder:text-[#9AA4B2] focus:border-[#0F2C45] focus:outline-none focus:ring-2 focus:ring-[#0F2C45]/10"
            />
            <button
              type="button"
              onClick={addCustom}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0F2C45] px-4 text-sm font-medium text-white hover:bg-[#173B5C]"
            >
              <MdAdd /> Add
            </button>
          </div>
          {customAmenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {customAmenities.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#18A4A0] bg-[#18A4A0]/10 px-3 py-1.5 text-sm font-medium text-[#0F2C45]"
                >
                  {label}
                  <button
                    type="button"
                    onClick={() => removeCustom(label)}
                    aria-label={`Remove ${label}`}
                    className="text-[#5B6472] hover:text-[#B42318]"
                  >
                    <MdClose />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
