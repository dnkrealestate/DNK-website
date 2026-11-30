"use client";

import React, { useId, useState } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import Swal from "sweetalert2";
import { track } from "@vercel/analytics";
import { userUserServices } from "@/services/userServices";
import { isValidPhoneNumber } from "@/utils/validatePhone";
import { useGclid } from "@/app/hooks/useGclid";

// Field values sent to the CRM are always English; only labels are localised.
export default function GroundsForm({
  t,
  compact = false,
  defaultProperty = "",
  defaultDocument = "",
  submitLabel,
  onSuccess,
}) {
  const f = t.form;
  const uid = useId();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [property, setProperty] = useState(defaultProperty);
  const [budget, setBudget] = useState("");
  const [contactMethod, setContactMethod] = useState("WhatsApp");
  // Set by the button that opened the form, not asked for.
  const documentRequested = defaultDocument;
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { contactData } = userUserServices();
  const gclid = useGclid();

  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = f.errors.name;
    if (!email.trim()) e.email = f.errors.email;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = f.errors.emailFormat;
    if (!phoneNumber) e.phoneNumber = f.errors.phone;
    else if (!isValidPhoneNumber(phoneNumber)) e.phoneNumber = f.errors.phoneFormat;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Only fields the client actually filled in, each as "Field Name: value".
  const extraFieldsSummary = () => {
    const parts = [];
    if (property) parts.push(`Preferred Property: ${property}`);
    if (budget) parts.push(`Budget Range: ${budget}`);
    // The compact form doesn't ask, so don't report a preference from it.
    if (!compact && contactMethod) parts.push(`Preferred Contact Method: ${contactMethod}`);
    if (documentRequested) parts.push(`Document Requested: ${documentRequested}`);
    if (message) parts.push(`Message: ${message}`);
    return parts;
  };

  const addLeadToBitrix = async (extraFields) => {
    try {
      await fetch("https://crm.dnkre.com/rest/1/tu18jyuvffebb7mc/crm.lead.add.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            TITLE: t.lead.crmTitle,
            NAME: fullName,
            PHONE: [{ VALUE: phoneNumber, VALUE_TYPE: "WORK" }],
            EMAIL: [{ VALUE: email, VALUE_TYPE: "WORK" }],
            ADDRESS_CITY: extraFields.length ? extraFields.join(" | ") : "General Enquiry",
            COMMENTS: [...extraFields, t.lead.source, ...(gclid ? [`GCLID: ${gclid}`] : [])].join(" | "),
          },
        }),
      });
    } catch (err) {
      console.error("Bitrix24 error:", err);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);

    track(t.lead.trackEvent, { name: fullName, phone: phoneNumber, email, property, documentRequested });

    const extraFields = extraFieldsSummary();

    // Fired independently of our own backend call below, so a Bitrix24 lead
    // is still created even if contactData() fails.
    addLeadToBitrix(extraFields);

    try {
      await contactData({
        fullName,
        email,
        phoneNumber,
        city: extraFields.length ? extraFields.join(" | ") : "General Enquiry",
        gclid,
      });

      if (window.snaptr) {
        window.snaptr("track", "SIGN_UP", {
          user_email: email,
          user_phone_number: phoneNumber,
          firstname: fullName,
        });
      }

      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "contact_form_submitted",
        form_name: t.lead.formName,
        user_name: fullName,
        user_email: email,
        property_preference: property || "Not decided",
        document_requested: documentRequested || "none",
      });

      const documentLabel = f.documents.find(([value]) => value === documentRequested)?.[1];
      Swal.fire({
        title: f.successTitle.replace("{name}", fullName),
        text: documentLabel
          ? f.successDocument.replace("{document}", t.lang === "en" ? documentLabel.toLowerCase() : documentLabel)
          : f.successGeneral,
        icon: "success",
        confirmButtonColor: "#A6452D",
      });

      setFullName("");
      setEmail("");
      setPhoneNumber("");
      setProperty(defaultProperty);
      setBudget("");
      setContactMethod("WhatsApp");
      setMessage("");
      setErrors({});
      onSuccess?.();
    } catch (err) {
      Swal.fire(f.failTitle, f.failText, "error");
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, control, error) => (
    <div className="g-field">
      <label htmlFor={`${uid}-${key}`}>{label}</label>
      {control}
      {error && <p className="g-error" role="alert">{error}</p>}
    </div>
  );

  const select = (key, value, onChange, options, placeholder) => (
    <select id={`${uid}-${key}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(([val, label]) => (
        <option key={val} value={val}>{label}</option>
      ))}
    </select>
  );

  return (
    <form className={`g-form ${compact ? "is-compact" : ""}`} onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="gclid" value={gclid} readOnly />
      {field(
        "name", f.name,
        <input id={`${uid}-name`} type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />,
        errors.fullName
      )}
      {field(
        "phone", f.phone,
        <div className="g-phone" dir="ltr">
          <PhoneInput
            enableSearch
            country="ae"
            value={phoneNumber}
            onChange={setPhoneNumber}
            inputProps={{ id: `${uid}-phone`, autoComplete: "tel" }}
          />
        </div>,
        errors.phoneNumber
      )}
      {field(
        "email", f.email,
        <input id={`${uid}-email`} type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />,
        errors.email
      )}
      {field("property", f.property, select("property", property, setProperty, f.properties, f.anyProperty))}

      {!compact && (
        <>
          {field("budget", f.budget, select("budget", budget, setBudget, f.budgets.map((b) => [b, b]), f.anyBudget))}
          {field("contact", f.contact, select("contact", contactMethod, setContactMethod, f.contacts))}
          {field(
            "message", f.message,
            <textarea id={`${uid}-message`} rows={2} placeholder={f.messageHint} value={message} onChange={(e) => setMessage(e.target.value)} />
          )}
        </>
      )}

      <div className="g-form-end">
        <button type="submit" className="g-btn g-btn-primary g-btn-block" disabled={loading}>
          {loading ? f.sending : submitLabel || f.submit}
        </button>
        <p className="g-form-note">{f.note}</p>
      </div>
    </form>
  );
}
