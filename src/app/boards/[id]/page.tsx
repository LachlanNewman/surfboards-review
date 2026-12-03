import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoard } from "@/lib/queries";
import { canEdit } from "@/lib/auth";
import { deleteBoard } from "@/app/actions";
import { formatInches, formatLength, RATINGS } from "@/lib/boards";
import { RatingBar, ScoreBadge } from "@/components/RatingBar";
import { DeleteButton } from "@/components/DeleteButton";

export default function BoardPage({ params }: PageProps<"/boards/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-slate-500 hover:text-slate-900">
        ← All boards
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-white" />}>
        <BoardDetail params={params} />
      </Suspense>
    </div>
  );
}

async function BoardDetail({ params }: { params: PageProps<"/boards/[id]">["params"] }) {
  const { id } = await params;
  const [board, editor] = await Promise.all([getBoard(Number(id)), canEdit()]);
  if (!board) notFound();

  const specs: [string, string][] = [
    ["Length", formatLength(board.length_inches)],
    ["Width", formatInches(board.width_inches)],
    ["Thickness", formatInches(board.thickness_inches)],
    ["Volume", board.volume_litres != null ? `${board.volume_litres} L` : "–"],
    ["Construction", board.construction ?? "–"],
    ["Fins", board.fin_setup ?? "–"],
    ["Tail", board.tail_shape ?? "–"],
    ["Type", board.board_type ?? "–"],
    ["Shaper", board.shaper ?? "–"],
    ["Got it", board.year_acquired ? String(board.year_acquired) : "–"],
    ["Status", board.still_own ? "In the quiver" : "No longer owned"],
  ];

  return (
    <article className="mt-4 space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">{board.brand}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{board.model}</h1>
          {board.url && (
            <a href={board.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-teal-700 hover:underline">
              {new URL(board.url).hostname.replace(/^www\./, "")} ↗
            </a>
          )}
        </div>
        <ScoreBadge value={board.rating_overall} size="lg" />
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">How it went</h2>
        <div className="space-y-2.5">
          {RATINGS.map((r) => (
            <RatingBar key={r.key} label={r.label} value={board[r.key]} hint={r.hint} />
          ))}
        </div>
        {board.notes && (
          <p className="mt-6 whitespace-pre-wrap border-t border-slate-100 pt-4 leading-relaxed text-slate-700">{board.notes}</p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Specs</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide text-slate-500">{k}</dt>
              <dd className="tabular-nums text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {editor && (
        <div className="flex justify-end gap-3">
          <DeleteButton action={deleteBoard.bind(null, board.id)} />
          <Link href={`/boards/${board.id}/edit`} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
            Edit
          </Link>
        </div>
      )}
    </article>
  );
}
