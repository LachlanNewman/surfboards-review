import { Suspense } from "react";
import Link from "next/link";
import { BoardCard } from "@/components/BoardCard";
import { isSortKey, listBoards, type SortKey } from "@/lib/queries";
import { OVERALL, RATINGS } from "@/lib/boards";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Recent" },
  { key: OVERALL.key, label: "Overall" },
  ...RATINGS.map((r) => ({ key: r.key as SortKey, label: r.label })),
  { key: "volume", label: "Volume" },
  { key: "length", label: "Length" },
];

const OWNED = [
  { key: "", label: "All" },
  { key: "yes", label: "Current quiver" },
  { key: "no", label: "Past boards" },
];

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My boards</h1>
        <p className="mt-1 text-slate-600">Every board I&apos;ve had, and how each went in different conditions.</p>
      </div>
      <Suspense fallback={<GridSkeleton />}>
        <Boards searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Boards({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const sort = isSortKey(sp.sort) ? sp.sort : "recent";
  const owned = sp.owned === "yes" || sp.owned === "no" ? sp.owned : undefined;
  const boards = await listBoards(sort, owned);

  const href = (s: string, o: string | undefined) => {
    const q = new URLSearchParams();
    if (s !== "recent") q.set("sort", s);
    if (o) q.set("owned", o);
    const qs = q.toString();
    return qs ? `/?${qs}` : "/";
  };

  return (
    <>
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-slate-500">Best for</span>
          {SORT_OPTIONS.map((o) => (
            <Chip key={o.key} href={href(o.key, owned)} active={sort === o.key}>
              {o.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-slate-500">Show</span>
          {OWNED.map((o) => (
            <Chip key={o.key} href={href(sort, o.key || undefined)} active={(owned ?? "") === o.key}>
              {o.label}
            </Chip>
          ))}
        </div>
      </div>

      {boards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-700">No boards here yet.</p>
          <Link href="/boards/new" className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">
            Log your first board →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((b) => (
            <BoardCard key={b.id} board={b} />
          ))}
        </div>
      )}
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active
          ? "border-teal-700 bg-teal-700 text-white"
          : "border-slate-300 bg-white text-slate-700 hover:border-teal-600"
      }`}
    >
      {children}
    </Link>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ))}
    </div>
  );
}
