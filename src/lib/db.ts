import "server-only";
import postgres from "postgres";

declare global {
  var __sql: postgres.Sql | undefined;
}

/** Lazily-created Postgres client (one per server instance). */
export function db(): postgres.Sql {
  if (globalThis.__sql) return globalThis.__sql;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add a Postgres database in the Vercel Storage tab, or set it in .env.local.",
    );
  }
  const local = /localhost|127\.0\.0\.1/.test(url);
  globalThis.__sql = postgres(url, {
    ssl: local ? false : "require",
    prepare: false, // safe with poolers (pgbouncer / Neon pooled URLs)
    max: 5,
    idle_timeout: 20,
  });
  return globalThis.__sql;
}
