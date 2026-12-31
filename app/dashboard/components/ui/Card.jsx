export default function Card({ className = "", hover = false, children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03),0_4px_16px_rgba(15,23,42,0.025)] ${
        hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[0_4px_20px_rgba(15,23,42,0.07)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
