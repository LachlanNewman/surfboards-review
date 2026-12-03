export const CONSTRUCTIONS = ["PU", "Epoxy", "Other"] as const;
export type Construction = (typeof CONSTRUCTIONS)[number];

export const RATINGS = [
  { key: "rating_small_waves", label: "Small waves", hint: "Knee to chest, weak" },
  { key: "rating_big_waves", label: "Big waves", hint: "Overhead+, punchy" },
  { key: "rating_big_mushy", label: "Big & mushy", hint: "Size but no push" },
  { key: "rating_barreling", label: "Barreling", hint: "Hollow, throwing" },
  { key: "rating_onshore_choppy", label: "Onshore & choppy", hint: "Bumpy, wind-affected" },
  { key: "rating_paddling", label: "Paddling", hint: "Paddle speed, wave catching" },
] as const;

export const OVERALL = { key: "rating_overall", label: "Overall", hint: "" } as const;

export type RatingKey = (typeof RATINGS)[number]["key"] | typeof OVERALL.key;
export const ALL_RATING_KEYS: RatingKey[] = [...RATINGS.map((r) => r.key), OVERALL.key];

export const BOARD_TYPES = [
  "Shortboard",
  "Step-up",
  "Gun",
  "Groveler",
  "Fish",
  "Twin",
  "Mid-length",
  "Hybrid",
  "Longboard",
  "Other",
];
export const FIN_SETUPS = ["Thruster", "Quad", "Twin", "Twin + trailer", "5-fin", "Single", "2+1"];

export type Board = {
  id: number;
  created_at: Date;
  updated_at: Date;
  url: string | null;
  brand: string;
  model: string;
  shaper: string | null;
  board_type: string | null;
  length_inches: number | null;
  width_inches: number | null;
  thickness_inches: number | null;
  volume_litres: number | null;
  construction: Construction | null;
  fin_setup: string | null;
  tail_shape: string | null;
  year_acquired: number | null;
  still_own: boolean;
  notes: string | null;
} & Record<RatingKey, number | null>;

/** Columns the form writes. */
export type BoardInput = Omit<Board, "id" | "created_at" | "updated_at">;

const NUMERIC = ["length_inches", "width_inches", "thickness_inches", "volume_litres"] as const;

/** postgres returns numeric columns as strings; normalise to numbers. */
export function toBoard(row: Record<string, unknown>): Board {
  const b = { ...row } as Record<string, unknown>;
  for (const k of NUMERIC) b[k] = b[k] == null ? null : Number(b[k]);
  b.id = Number(b.id);
  return b as Board;
}

// ---------- formatting ----------

/** 2.4375 -> "2 7/16", 19.25 -> "19 1/4"; falls back to decimals if not a clean 1/16th. */
export function fraction(v: number): string {
  const whole = Math.floor(v);
  const sixteenths = Math.round((v - whole) * 16);
  if (Math.abs((v - whole) * 16 - sixteenths) > 0.02) return String(+v.toFixed(3));
  if (sixteenths === 0) return String(whole);
  if (sixteenths === 16) return String(whole + 1);
  let n = sixteenths, d = 16;
  while (n % 2 === 0) { n /= 2; d /= 2; }
  return whole ? `${whole} ${n}/${d}` : `${n}/${d}`;
}

export function formatLength(inches: number | null): string {
  if (inches == null) return "–";
  const ft = Math.floor(inches / 12);
  return `${ft}'${fraction(inches - ft * 12)}"`;
}

export function formatInches(v: number | null): string {
  return v == null ? "–" : `${fraction(v)}"`;
}

export function formatDims(b: Board): string {
  const parts = [
    b.length_inches != null ? formatLength(b.length_inches) : null,
    b.width_inches != null ? formatInches(b.width_inches) : null,
    b.thickness_inches != null ? formatInches(b.thickness_inches) : null,
  ].filter(Boolean);
  const vol = b.volume_litres != null ? `${b.volume_litres}L` : null;
  return [parts.join(" × "), vol].filter(Boolean).join(" · ") || "No dimensions";
}

// ---------- form parsing ----------

export type FormErrors = Partial<Record<string, string>>;

function str(fd: FormData, k: string): string | null {
  const v = fd.get(k);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

function num(fd: FormData, k: string, errors: FormErrors, min: number, max: number): number | null {
  const v = str(fd, k);
  if (v == null) return null;
  // allow fractions like "19 1/4" or "2 3/8"
  const m = v.match(/^(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?$|^(\d+)\/(\d+)$/);
  let n: number;
  if (m && m[1] !== undefined) n = Number(m[1]) + (m[2] ? Number(m[2]) / Number(m[3]) : 0);
  else if (m && m[4] !== undefined) n = Number(m[4]) / Number(m[5]);
  else n = NaN;
  if (!Number.isFinite(n) || n < min || n > max) {
    errors[k] = `Must be a number between ${min} and ${max}`;
    return null;
  }
  return Math.round(n * 1000) / 1000;
}

export function parseBoardForm(fd: FormData): { data?: BoardInput; errors: FormErrors } {
  const errors: FormErrors = {};

  const brand = str(fd, "brand");
  const model = str(fd, "model");
  if (!brand) errors.brand = "Brand is required";
  if (!model) errors.model = "Model is required";

  let url = str(fd, "url");
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  if (url) {
    try {
      new URL(url);
    } catch {
      errors.url = "Not a valid link";
    }
  }

  const ft = num(fd, "length_ft", errors, 3, 12);
  const inch = num(fd, "length_in", errors, 0, 11.99);
  const length_inches = ft == null && inch == null ? null : (ft ?? 0) * 12 + (inch ?? 0);

  const construction = str(fd, "construction");
  if (construction && !CONSTRUCTIONS.includes(construction as Construction)) {
    errors.construction = "Pick PU, Epoxy or Other";
  }

  const width_inches = num(fd, "width_inches", errors, 10, 30);
  const thickness_inches = num(fd, "thickness_inches", errors, 1, 5);
  const volume_litres = num(fd, "volume_litres", errors, 10, 120);
  const year = num(fd, "year_acquired", errors, 1950, 2100);

  const ratings = {} as Record<RatingKey, number | null>;
  for (const k of ALL_RATING_KEYS) {
    const v = num(fd, k, errors, 1, 10);
    ratings[k] = v == null ? null : Math.round(v);
  }

  if (Object.keys(errors).length) return { errors };

  return {
    errors,
    data: {
      url,
      brand: brand!,
      model: model!,
      shaper: str(fd, "shaper"),
      board_type: str(fd, "board_type"),
      length_inches,
      width_inches,
      thickness_inches,
      volume_litres,
      construction: construction as Construction | null,
      fin_setup: str(fd, "fin_setup"),
      tail_shape: str(fd, "tail_shape"),
      year_acquired: year == null ? null : Math.round(year),
      still_own: fd.get("still_own") === "on",
      notes: str(fd, "notes"),
      ...ratings,
    },
  };
}
