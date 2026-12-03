"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import { saveBoard, type FormState } from "@/app/actions";
import {
  BOARD_TYPES,
  CONSTRUCTIONS,
  FIN_SETUPS,
  OVERALL,
  RATINGS,
  fraction,
  type Board,
} from "@/lib/boards";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";

function Field({
  label,
  error,
  children,
  hint,
  className = "",
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

function RatingPicker({
  name,
  label,
  hint,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue: number | null;
  error?: string;
}) {
  return (
    <fieldset className="py-3">
      <legend className="mb-2 text-sm">
        <span className="font-medium text-slate-800">{label}</span>
        {hint && <span className="ml-2 text-slate-400">{hint}</span>}
      </legend>
      <div className="grid grid-cols-11 gap-1 sm:flex">
        <RatingOption name={name} value="" label="n/a" defaultChecked={defaultValue == null} wide />
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <RatingOption key={n} name={name} value={String(n)} label={String(n)} defaultChecked={defaultValue === n} />
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </fieldset>
  );
}

function RatingOption({
  name,
  value,
  label,
  defaultChecked,
  wide,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked: boolean;
  wide?: boolean;
}) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        className={`flex h-9 ${wide ? "px-1 sm:px-2.5" : "sm:w-9"} items-center justify-center rounded-md border border-slate-300 bg-white text-sm tabular-nums text-slate-700 transition peer-checked:border-teal-700 peer-checked:bg-teal-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600/40 hover:border-teal-600`}
      >
        {label}
      </span>
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 text-base font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

export function BoardForm({ board }: { board?: Board }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveBoard.bind(null, board?.id ?? null),
    { errors: {} },
  );
  const e = state.errors;
  const ft = board?.length_inches != null ? Math.floor(board.length_inches / 12) : null;
  const inch = board?.length_inches != null ? fraction(board.length_inches - (ft ?? 0) * 12) : null;

  return (
    <form
      action={action}
      // Submit manually so React doesn't reset the fields when validation fails.
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
      className="space-y-6"
    >
      {state.message && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>
      )}

      <Section title="The board">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link" hint="(product page)" error={e.url} className="sm:col-span-2">
            <input name="url" type="text" inputMode="url" autoComplete="url" defaultValue={board?.url ?? ""} placeholder="https://…" className={input} />
          </Field>
          <Field label="Brand" error={e.brand}>
            <input name="brand" required defaultValue={board?.brand ?? ""} placeholder="e.g. Channel Islands" className={input} />
          </Field>
          <Field label="Model" error={e.model}>
            <input name="model" required defaultValue={board?.model ?? ""} placeholder="e.g. Happy Everyday" className={input} />
          </Field>
          <Field label="Shaper" hint="(optional)">
            <input name="shaper" defaultValue={board?.shaper ?? ""} className={input} />
          </Field>
          <Field label="Type">
            <input name="board_type" list="board-types" defaultValue={board?.board_type ?? ""} placeholder="Shortboard, fish…" className={input} />
            <datalist id="board-types">{BOARD_TYPES.map((t) => <option key={t} value={t} />)}</datalist>
          </Field>
        </div>
      </Section>

      <Section title="Dimensions">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Field label="Length" hint="ft" error={e.length_ft}>
            <input name="length_ft" inputMode="numeric" defaultValue={ft ?? ""} placeholder="5" className={input} />
          </Field>
          <Field label="&nbsp;" hint="in" error={e.length_in}>
            <input name="length_in" inputMode="decimal" defaultValue={inch ?? ""} placeholder="10" className={input} />
          </Field>
          <Field label="Width" hint="in" error={e.width_inches}>
            <input name="width_inches" inputMode="decimal" defaultValue={board?.width_inches != null ? fraction(board.width_inches) : ""} placeholder="19 1/4" className={input} />
          </Field>
          <Field label="Thickness" hint="in" error={e.thickness_inches}>
            <input name="thickness_inches" inputMode="decimal" defaultValue={board?.thickness_inches != null ? fraction(board.thickness_inches) : ""} placeholder="2 7/16" className={input} />
          </Field>
          <Field label="Volume" hint="L" error={e.volume_litres}>
            <input name="volume_litres" inputMode="decimal" defaultValue={board?.volume_litres ?? ""} placeholder="30.5" className={input} />
          </Field>
        </div>
        <p className="mt-2 text-xs text-slate-500">Fractions like 19 1/4 or 2 7/16 work too.</p>
      </Section>

      <Section title="Build">
        <div className="grid gap-4 sm:grid-cols-3">
          <fieldset>
            <legend className="mb-1 text-sm font-medium text-slate-700">Construction</legend>
            <div className="flex gap-1">
              {CONSTRUCTIONS.map((c) => (
                <RatingOption key={c} name="construction" value={c} label={c} defaultChecked={board?.construction === c} wide />
              ))}
            </div>
            {e.construction && <p className="mt-1 text-sm text-red-600">{e.construction}</p>}
          </fieldset>
          <Field label="Fins">
            <input name="fin_setup" list="fin-setups" defaultValue={board?.fin_setup ?? ""} placeholder="Thruster, quad…" className={input} />
            <datalist id="fin-setups">{FIN_SETUPS.map((t) => <option key={t} value={t} />)}</datalist>
          </Field>
          <Field label="Tail">
            <input name="tail_shape" defaultValue={board?.tail_shape ?? ""} placeholder="Squash, swallow, round…" className={input} />
          </Field>
          <Field label="Year got it" error={e.year_acquired}>
            <input name="year_acquired" inputMode="numeric" defaultValue={board?.year_acquired ?? ""} placeholder="2024" className={input} />
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
            <input type="checkbox" name="still_own" defaultChecked={board?.still_own ?? true} className="h-4 w-4 accent-teal-700" />
            Still in the quiver
          </label>
        </div>
      </Section>

      <Section title="How it went">
        <p className="-mt-2 mb-2 text-sm text-slate-500">1 = terrible, 10 = magic. Leave n/a if you never surfed it in those conditions.</p>
        <div className="divide-y divide-slate-100">
          {RATINGS.map((r) => (
            <RatingPicker key={r.key} name={r.key} label={r.label} hint={r.hint} defaultValue={board?.[r.key] ?? null} error={e[r.key]} />
          ))}
          <RatingPicker name={OVERALL.key} label={OVERALL.label} defaultValue={board?.rating_overall ?? null} error={e.rating_overall} />
        </div>
        <Field label="Notes" className="mt-4">
          <textarea name="notes" rows={5} defaultValue={board?.notes ?? ""} placeholder="Where you rode it, best sessions, what you'd change…" className={input} />
        </Field>
      </Section>

      <div className="flex items-center justify-end gap-3">
        <Link href={board ? `/boards/${board.id}` : "/"} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "Saving…" : board ? "Save changes" : "Add board"}
        </button>
      </div>
    </form>
  );
}
