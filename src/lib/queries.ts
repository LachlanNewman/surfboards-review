import "server-only";
import { db } from "./db";
import { ALL_RATING_KEYS, toBoard, type Board, type RatingKey } from "./boards";

export const SORTS = {
  recent: "Recently added",
  ...Object.fromEntries(ALL_RATING_KEYS.map((k) => [k, ""])),
  volume: "Volume",
  length: "Length",
} as Record<string, string>;

export type SortKey = "recent" | "volume" | "length" | RatingKey;

export function isSortKey(v: unknown): v is SortKey {
  return typeof v === "string" && v in SORTS;
}

export async function listBoards(sort: SortKey = "recent", owned?: "yes" | "no"): Promise<Board[]> {
  const sql = db();
  const col =
    sort === "recent" ? "created_at" : sort === "volume" ? "volume_litres" : sort === "length" ? "length_inches" : sort;
  const where =
    owned === "yes" ? sql`where still_own` : owned === "no" ? sql`where not still_own` : sql``;
  const rows = await sql`
    select * from boards ${where}
    order by ${sql(col)} desc nulls last, id desc
  `;
  return rows.map(toBoard);
}

export async function getBoard(id: number): Promise<Board | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const [row] = await db()`select * from boards where id = ${id}`;
  return row ? toBoard(row) : null;
}
