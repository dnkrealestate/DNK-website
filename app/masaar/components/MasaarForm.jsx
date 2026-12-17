"use client";

import React, { useId, useState } from "react";
import { FaWhatsapp, FaLock } from "react-icons/fa";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import Swal from "sweetalert2";
import { track } from "@vercel/analytics";
import { userUserServices } from "@/services/userServices";
import { isValidPhoneNumber, getPhoneValidationMessage } from "@/utils/validatePhone";
import { useGclid } from "@/app/hooks/useGclid";
import { PHONE, WHATSAPP_TEXT } from "../content";

const UNIT_CHOICES = [
  "2 BR Townhouse",
  "3 BR Townhouse",
  "4 BR Townhouse",
  "4 BR Villa",
  "5 BR Villa",
];

const PURPOSE_CHOICES = ["Own Stay / Family", "Investment / High ROI", "Golden Visa"];

export default function MasaarForm({
  theme = "dark",
  compact = false,
  defaultUnit = "",
  defaultDocument = "",
  submitLabel = "Get Official Price List & Floor Plans",
  onSuccess,
}) {
  const uid = useId();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [valid, setValid] = useState(true);
  const [unitType, setUnitType] = useState(defaultUnit);
  const [purpose, setPurpose] = useState("");
  const [contactMethod, setContactMethod] = useState("WhatsApp");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { contactData } = userUserServices();
  const gclid = useGclid();

  const isLight = theme === "light";

  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = "Full name is required.";
    if (!email.trim()) {
      e.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = "Please enter a valid email address.";
    }
    if (!phoneNumber) {
      e.phoneNumber = "Mobile / WhatsApp number is required.";
    } else if (!isValidPhoneNumber(phoneNumber)) {
      e.phoneNumber = "Please enter a valid phone number.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePhoneChange = (val) => {
    setPhoneNumber(val);
    setValid(isValidPhoneNumber(val));
  };

  const buildSummary = () => {
    const parts = [];
    if (unitType) parts.push(`Preferred Unit: ${unitType}`);
    if (purpose) parts.push(`Buyer Goal: ${purpose}`);
    if (contactMethod) parts.push(`Preferred Contact: ${contactMethod}`);
    if (defaultDocument) parts.push(`Requested: ${defaultDocument}`);
    return parts;
  };

  const addLeadToBitrix = async (extraFields) => {
    try {
      const comments = [
        ...extraFields,
        "Source: Masaar by Arada Landing Page (Starting AED 1.9M)",
        ...(gclid ? [`GCLID: ${gclid}`] : []),
      ];
      const res = await fetch("https://crm.dnkre.com/rest/1/tu18jyuvffebb7mc/crm.lead.add.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            TITLE: "Masaar by Arada Sharjah - Website Lead",
            NAME: fullName.trim(),
            PHONE: [{ VALUE: phoneNumber, VALUE_TYPE: "WORK" }],
            EMAIL: [{ VALUE: email.trim(), VALUE_TYPE: "WORK" }],
            ADDRESS_CITY: extraFields.length ? extraFields.join(" | ") : "Masaar General Enquiry",
            COMMENTS: comments.join(" | "),
          },
        }),
      });
      return res.ok;
    } catch (err) {
      console.error("Bitrix24 error:", err);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);

    track("Masaar Arada Lead Submitted", {
      name: fullName,
      phone: phoneNumber,
      email,
      unitType,
      document: defaultDocument || "none",
    });

    const extraFields = buildSummary();

    try {
      const [contactResult, bitrixResult] = await Promise.allSettled([
        contactData({
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber,
          city: extraFields.length ? extraFields.join(" | ") : "Masaar General Enquiry",
          gclid,
        }),
        addLeadToBitrix(extraFields),
      ]);

      const delivered =
        contactResult.status === "fulfilled" ||
        (bitrixResult.status === "fulfilled" && bitrixResult.value === true);

      if (!delivered) {
        throw new Error("Lead delivery failed");
      }

      if (typeof window !== "undefined" && window.snaptr) {
        window.snaptr("track", "SIGN_UP", {
          user_email: email.trim(),
          user_phone_number: phoneNumber,
          firstname: fullName.trim(),
        });
      }

      if (typeof window !== "undefined") {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: "contact_form_submitted",
          form_name: "Masaar by Arada Lead Form",
          user_name: fullName.trim(),
          user_email: email.trim(),
          user_phone: phoneNumber,
          unit_type: unitType || "Not decided",
          document_requested: defaultDocument || "none",
        });
      }

      Swal.fire({
        title: `Thank you, ${fullName.trim()}!`,
        html: `<p style="margin:0;color:#4B5563;">Our Masaar specialist advisor will send you the ${
          defaultDocument ? defaultDocument.toLowerCase() : "official price list & floor plans"
        } shortly. This is an enquiry, not a reservation or payment.</p>`,
        icon: "success",
        confirmButtonColor: "#1B4332",
      });

      setFullName("");
      setEmail("");
      setPhoneNumber("");
      setUnitType(defaultUnit);
      setPurpose("");
      setContactMethod("WhatsApp");
      setErrors({});
      onSuccess?.();
    } catch (err) {
      Swal.fire("Connection Error", "Please check your internet connection and try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const labelCls = isLight
    ? "block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141A17]/65 mb-1.5"
    : "block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70 mb-1.5";

  const inputCls = isLight
    ? "w-full h-11 rounded-xl border border-[#141A17]/15 bg-[#F7F5F0] px-3.5 text-[16px] md:text-sm text-[#141A17] placeholder:text-[#141A17]/40 focus:border-[#1B4332] focus:bg-white focus:outline-none transition-colors"
    : "w-full h-11 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 text-[16px] md:text-sm text-white placeholder:text-white/45 focus:border-[#C49A5B] focus:bg-white/[0.11] focus:outline-none transition-colors";

  const selectCls = isLight
    ? "w-full h-11 rounded-xl border border-[#141A17]/15 bg-[#F7F5F0] px-3.5 text-[16px] md:text-sm text-[#141A17] focus:border-[#1B4332] focus:outline-none transition-colors"
    : "w-full h-11 rounded-xl border border-white/15 bg-[#10261D] px-3.5 text-[16px] md:text-sm text-white focus:border-[#C49A5B] focus:outline-none transition-colors";

  const errorCls = isLight ? "text-red-600 text-xs mt-1 mb-0" : "text-red-300 text-xs mt-1 mb-0";

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-3" : "space-y-3.5"} noValidate>
      <input type="hidden" name="gclid" value={gclid} readOnly />

      <div>
        <span className={labelCls}>Preferred Residence</span>
        <div className="flex flex-wrap gap-1.5">
          {UNIT_CHOICES.map((choice) => {
            const active = unitType === choice;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => setUnitType(active ? "" : choice)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                  active
                    ? "bg-[#C49A5B] border-[#C49A5B] text-[#0B1D16]"
                    : isLight
                    ? "border-[#141A17]/15 bg-[#F7F5F0] text-[#141A17]/75 hover:border-[#1B4332]/40"
                    : "border-white/15 bg-white/[0.05] text-white/80 hover:border-white/35"
                }`}
              >
                {choice}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-name`} className={labelCls}>
          Full Name *
        </label>
        <input
          id={`${uid}-name`}
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          className={inputCls}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        {errors.fullName && <p className={errorCls}>{errors.fullName}</p>}
      </div>

      <div>
        <label htmlFor={`${uid}-phone`} className={labelCls}>
          WhatsApp / Mobile Number *
        </label>
        <div className={`masaar-phone ${isLight ? "masaar-phone-light" : "masaar-phone-dark"}`}>
          <PhoneInput
            enableSearch
            country="ae"
            placeholder="Mobile number"
            value={phoneNumber}
            onChange={handlePhoneChange}
            enableAreaCodeStretch
            inputProps={{ id: `${uid}-phone`, required: true, autoComplete: "tel" }}
          />
        </div>
        {errors.phoneNumber ? (
          <p className={errorCls}>{errors.phoneNumber}</p>
        ) : phoneNumber ? (
          valid ? (
            <p className={`${isLight ? "text-emerald-700" : "text-emerald-300"} text-xs mt-1 mb-0`}>
              Valid number
            </p>
          ) : (
            <p className={errorCls}>{getPhoneValidationMessage(phoneNumber)}</p>
          )
        ) : null}
      </div>

      <div>
        <label htmlFor={`${uid}-email`} className={labelCls}>
          Email Address *
        </label>
        <input
          id={`${uid}-email`}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputCls}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && <p className={errorCls}>{errors.email}</p>}
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${uid}-purpose`} className={labelCls}>
              Buying Purpose
            </label>
            <select
              id={`${uid}-purpose`}
              className={selectCls}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            >
              <option value="">Select purpose</option>
              {PURPOSE_CHOICES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-contact`} className={labelCls}>
              Preferred Contact
            </label>
            <select
              id={`${uid}-contact`}
              className={selectCls}
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Phone Call">Phone Call</option>
              <option value="Email">Email</option>
            </select>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-[#C49A5B] via-[#D4AE72] to-[#B68948] hover:brightness-105 text-[#0B1D16] font-bold py-3.5 px-5 text-sm tracking-wide shadow-lg shadow-black/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0B1D16]/30 border-t-[#0B1D16]" />
        ) : (
          submitLabel
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
        <span className={`inline-flex items-center gap-1.5 ${isLight ? "text-[#141A17]/55" : "text-white/55"}`}>
          <FaLock className="text-[10px]" /> 100% private · Zero obligation
        </span>
        <a
          href={`https://wa.me/${PHONE.replace("+", "")}?text=${encodeURIComponent(WHATSAPP_TEXT)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${
            isLight ? "text-[#1B4332] hover:text-[#2E5E48]" : "text-[#4ADE80] hover:text-[#86EFAC]"
          }`}
        >
          <FaWhatsapp className="text-sm" /> Instant WhatsApp
        </a>
      </div>
    </form>
  );
}
