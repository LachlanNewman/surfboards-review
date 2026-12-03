import Link from "next/link";
import { formatDims, RATINGS, type Board } from "@/lib/boards";
import { RatingBar, ScoreBadge } from "./RatingBar";

export function BoardCard({ board }: { board: Board }) {
  const meta = [board.board_type, board.construction, board.fin_setup].filter(Boolean).join(" · ");
  return (
    <Link
      href={`/boards/${board.id}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-600/50 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{board.brand}</p>
          <h3 className="truncate text-lg font-semibold text-slate-900 group-hover:text-teal-800">{board.model}</h3>
          <p className="mt-0.5 text-sm tabular-nums text-slate-600">{formatDims(board)}</p>
          {meta && <p className="mt-0.5 text-xs text-slate-500">{meta}</p>}
        </div>
        <ScoreBadge value={board.rating_overall} />
      </div>
      <div className="mt-4 space-y-1.5">
        {RATINGS.map((r) => (
          <RatingBar key={r.key} label={r.label} value={board[r.key]} hint={r.hint} />
        ))}
      </div>
      {!board.still_own && (
        <p className="mt-3 self-start rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">No longer owned</p>
      )}
    </Link>
  );
}
