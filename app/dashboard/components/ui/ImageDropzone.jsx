"use client";

import Image from "next/image";
import { MdCloudUpload } from "react-icons/md";

export default function ImageDropzone({
  id,
  name,
  label,
  hint,
  src,
  alt = "Upload preview",
  onChange,
  accept = "image/*",
  aspectClass = "h-52 w-full",
  imgClassName = "object-cover",
  darkBg = false,
  required = false,
  error,
}) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <label
        htmlFor={id}
        className={`group relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200 ${
          error
            ? "border-rose-300 bg-rose-50/40"
            : "border-slate-200 hover:border-teal-500/60"
        } ${darkBg ? "bg-slate-900" : "bg-slate-50"} ${aspectClass}`}
      >
        {src && (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            className={`${imgClassName} transition-transform duration-300 group-hover:scale-[1.02]`}
            unoptimized={typeof src === "string" && (src.startsWith("blob:") || src.startsWith("http"))}
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-950/0 text-white opacity-0 transition-all duration-200 group-hover:bg-slate-950/50 group-hover:opacity-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
            <MdCloudUpload className="text-xl" />
          </div>
          <span className="text-xs font-semibold tracking-wide">
            Click to replace image
          </span>
        </div>
      </label>
      <input
        type="file"
        id={id}
        name={name || id}
        accept={accept}
        onChange={onChange}
        className="hidden"
      />
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
