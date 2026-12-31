export function Skeleton({ className = "" }) {
  return <div className={`dnk-skeleton ${className}`} aria-hidden="true" />;
}

export function KpiSkeletonGrid({ count = 4, cols = "sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2.5 flex-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeletonRows({ cols = 5, rows = 5 }) {
  return Array.from({ length: rows }).map((_, r) => (
    <tr key={r}>
      {Array.from({ length: cols }).map((__, c) => (
        <td key={c} className="px-5 py-3.5">
          <Skeleton className={`h-4 ${c === 0 ? "w-36" : c === cols - 1 ? "w-14" : "w-24"}`} />
        </td>
      ))}
    </tr>
  ));
}
