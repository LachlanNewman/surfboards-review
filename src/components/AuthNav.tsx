import Link from "next/link";
import { canEdit } from "@/lib/auth";
import { logoutAction } from "@/app/actions";

export async function AuthNav() {
  const editor = await canEdit();
  if (!editor) {
    return (
      <Link href="/login" className="text-sm text-slate-500 hover:text-slate-900">
        Log in
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-3">
      {process.env.APP_PASSWORD && (
        <form action={logoutAction}>
          <button className="text-sm text-slate-500 hover:text-slate-900">Log out</button>
        </form>
      )}
      <Link href="/boards/new" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-800">
        + Add board
      </Link>
    </div>
  );
}
