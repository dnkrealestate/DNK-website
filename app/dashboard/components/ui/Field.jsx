"use client";

import { MdSearch, MdClose } from "react-icons/md";

const baseInput =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-150 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 disabled:bg-slate-50 disabled:text-slate-400";

export function FieldWrapper({ label, required, hint, error, className = "", children }) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, required, hint, error, className = "", wrapperClassName = "", ...props }) {
  return (
    <FieldWrapper label={label} required={required} hint={hint} error={error} className={wrapperClassName}>
      <input
        className={`${baseInput} ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : ""} ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}

export function Textarea({ label, required, hint, error, className = "", wrapperClassName = "", ...props }) {
  return (
    <FieldWrapper label={label} required={required} hint={hint} error={error} className={wrapperClassName}>
      <textarea
        className={`${baseInput} resize-y ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : ""} ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}

export function Select({
  label,
  required,
  hint,
  error,
  className = "",
  wrapperClassName = "",
  children,
  ...props
}) {
  return (
    <FieldWrapper label={label} required={required} hint={hint} error={error} className={wrapperClassName}>
      <select
        className={`${baseInput} ${error ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10" : ""} ${className}`}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search...", className = "" }) {
  return (
    <div className={`relative w-full max-w-xs ${className}`}>
      <MdSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-150 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange({ target: { value: "" } })}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <MdClose className="text-sm" />
        </button>
      )}
    </div>
  );
}
