import Link from "next/link";
import { canEdit } from "@/lib/auth";

/** Renders children only for a logged-in editor; otherwise a login prompt. */
export async function EditorGate({ next, children }: { next: string; children: React.ReactNode }) {
  if (await canEdit()) return <>{children}</>;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-slate-700">You need to log in to add or edit boards.</p>
      <Link
        href={`/login?next=${encodeURIComponent(next)}`}
        className="mt-3 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
      >
        Log in
      </Link>
    </div>
  );
}
