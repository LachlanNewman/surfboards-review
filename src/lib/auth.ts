import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "sb_admin";

function token(password: string) {
  return createHmac("sha256", password).update("surfboards-review:admin").digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * Anyone can view. Writing needs APP_PASSWORD. If it's unset, writes are
 * allowed in local dev only, never in production.
 */
export async function canEdit(): Promise<boolean> {
  // Read cookies first so this is always request-time (never prerendered).
  const c = (await cookies()).get(COOKIE)?.value;
  const pw = process.env.APP_PASSWORD;
  if (!pw) return process.env.NODE_ENV !== "production";
  return !!c && safeEqual(c, token(pw));
}

export async function requireEditor() {
  if (!(await canEdit())) throw new Error("Not authorised: log in first.");
}

export async function logIn(password: string): Promise<boolean> {
  const pw = process.env.APP_PASSWORD;
  if (!pw || !safeEqual(password, pw)) return false;
  (await cookies()).set(COOKIE, token(pw), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return true;
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
