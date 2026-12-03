"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { logIn, logOut, requireEditor } from "@/lib/auth";
import { parseBoardForm, type FormErrors } from "@/lib/boards";

export type FormState = { errors: FormErrors; message?: string };

export async function saveBoard(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireEditor();
  const { data, errors } = parseBoardForm(fd);
  if (!data) return { errors, message: "Fix the highlighted fields." };

  const sql = db();
  let boardId = id;
  if (id == null) {
    const [row] = await sql`insert into boards ${sql(data)} returning id`;
    boardId = Number(row.id);
  } else {
    const res = await sql`update boards set ${sql(data)}, updated_at = now() where id = ${id}`;
    if (res.count === 0) return { errors: {}, message: "That board no longer exists." };
  }
  revalidatePath("/", "layout");
  redirect(`/boards/${boardId}`);
}

export async function deleteBoard(id: number) {
  await requireEditor();
  await db()`delete from boards where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/");
}

export async function loginAction(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const pw = fd.get("password");
  if (!process.env.APP_PASSWORD) return { error: "APP_PASSWORD isn't set on the server." };
  if (typeof pw !== "string" || !(await logIn(pw))) return { error: "Wrong password." };
  const next = fd.get("next");
  redirect(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logoutAction() {
  await logOut();
  redirect("/");
}
