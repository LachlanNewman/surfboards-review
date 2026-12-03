# Quiver Log

Log every surfboard you've owned (link, brand, model, dims, volume, PU/epoxy, fins…) and rate how each went
in small waves, big waves, big & mushy, barreling, onshore/choppy, paddling, plus an overall score.
Sort the quiver by any condition to see which board is best for it.

Next.js 16 (App Router, Server Actions) + Postgres, deployed on Vercel.

## Deploy on Vercel

1. Import this repo as a Vercel project.
2. **Storage tab → Create Database → Neon (Postgres)** and connect it to the project. That sets `DATABASE_URL`.
3. **Settings → Environment Variables:** add `APP_PASSWORD`, which you'll need to add, edit or delete boards. Anyone with the URL can view.
4. Redeploy. `npm run build` applies `db/migrations/*.sql` before `next build`, so the table is created automatically.

## Local dev

```bash
cp .env.example .env.local   # or: vercel env pull .env.local
npm install
npm run db:migrate
npm run dev
```

If `APP_PASSWORD` isn't set, editing is open in dev and disabled in production.

## Layout

- `db/migrations/`: SQL schema, applied once each by `scripts/migrate.mjs`
- `src/lib/boards.ts`: board fields, rating categories, form parsing (accepts fractions like `19 1/4`)
- `src/app/actions.ts`: server actions (save, delete, log in/out); every write checks auth
- `src/app/`: pages: list `/`, detail `/boards/[id]`, add `/boards/new`, edit `/boards/[id]/edit`

To add a new rating category, add a migration with the column and an entry in `RATINGS` in `src/lib/boards.ts`.
