const palette = {
  "off-plan": "bg-amber-50 text-amber-700 ring-amber-600/20",
  buy: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rent: "bg-sky-50 text-sky-700 ring-sky-600/20",
  sell: "bg-violet-50 text-violet-700 ring-violet-600/20",
  form: "bg-sky-50 text-sky-700 ring-sky-600/20",
  whatsapp_click: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  call_click: "bg-amber-50 text-amber-700 ring-amber-600/20",
  chatbot: "bg-violet-50 text-violet-700 ring-violet-600/20",
  live: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  draft: "bg-amber-50 text-amber-700 ring-amber-600/20",
  error: "bg-rose-50 text-rose-700 ring-rose-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  info: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  paused: "bg-slate-100 text-slate-600 ring-slate-500/20",
  default: "bg-slate-100 text-slate-600 ring-slate-400/20",
};

const dotColors = {
  "off-plan": "bg-amber-500",
  buy: "bg-emerald-500",
  rent: "bg-sky-500",
  sell: "bg-violet-500",
  form: "bg-sky-500",
  whatsapp_click: "bg-emerald-500",
  call_click: "bg-amber-500",
  chatbot: "bg-violet-500",
  live: "bg-emerald-500",
  draft: "bg-amber-500",
  error: "bg-rose-500",
  warning: "bg-amber-500",
  info: "bg-indigo-500",
  paused: "bg-slate-400",
  default: "bg-slate-400",
};

export default function Badge({
  children,
  tone = "default",
  dot = false,
  className = "",
}) {
  const style = palette[tone] || palette.default;
  const dotColor = dotColors[tone] || dotColors.default;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize leading-5 ring-1 ring-inset ${style} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />}
      {children}
    </span>
  );
}
