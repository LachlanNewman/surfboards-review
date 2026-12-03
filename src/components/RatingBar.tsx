export function RatingBar({ label, value, hint }: { label: string; value: number | null; hint?: string }) {
  return (
    <div className="grid grid-cols-[minmax(7rem,9rem)_1fr_2rem] items-center gap-3 text-sm">
      <div className="truncate text-slate-600" title={hint}>
        {label}
      </div>
      <div className="flex h-2 gap-0.5" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`flex-1 rounded-sm ${value != null && i < value ? "bg-teal-600" : "bg-slate-200"}`}
          />
        ))}
      </div>
      <div className="text-right tabular-nums font-medium text-slate-900">
        {value ?? <span className="text-slate-400">–</span>}
      </div>
    </div>
  );
}

export function ScoreBadge({ value, size = "md" }: { value: number | null; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "h-16 w-16 text-2xl" : "h-11 w-11 text-base";
  return (
    <div
      className={`${cls} flex shrink-0 flex-col items-center justify-center rounded-full font-semibold tabular-nums ${
        value == null ? "bg-slate-100 text-slate-400" : "bg-teal-700 text-white"
      }`}
      title="Overall rating"
    >
      {value ?? "–"}
      {size === "lg" && <span className="text-[10px] font-normal uppercase tracking-wide opacity-80">/ 10</span>}
    </div>
  );
}
