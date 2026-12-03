// Applies db/migrations/*.sql in filename order, once each.
// Usage: DATABASE_URL=... npm run db:migrate   (also reads .env.local)
// Runs automatically before `next build` on Vercel.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

try {
  process.loadEnvFile?.(".env.local");
} catch {}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  if (process.env.VERCEL) {
    console.warn("No DATABASE_URL yet: skipping migrations. Add a Postgres database in the Vercel Storage tab.");
    process.exit(0);
  }
  console.error("Set DATABASE_URL first (see .env.example).");
  process.exit(1);
}

const local = /localhost|127\.0\.0\.1/.test(url);
const sql = postgres(url, { ssl: local ? false : "require", prepare: false, max: 1, onnotice: () => {} });

const dir = path.join(process.cwd(), "db", "migrations");
try {
  await sql`create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())`;
  const applied = new Set((await sql`select name from _migrations`).map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const body = await readFile(path.join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into _migrations (name) values (${file})`;
    });
    console.log(`applied ${file}`);
  }
  console.log("migrations up to date");
} finally {
  await sql.end();
}
