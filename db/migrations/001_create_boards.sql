-- Surfboards + their reviews (one review per board, stored on the row).
create table if not exists public.boards (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Identity
  url text,
  brand text not null,
  model text not null,
  shaper text,
  board_type text,

  -- Dimensions
  length_inches numeric(5,2),
  width_inches numeric(5,3),
  thickness_inches numeric(5,3),
  volume_litres numeric(5,2),

  -- Build
  construction text check (construction in ('PU', 'Epoxy', 'Other')),
  fin_setup text,
  tail_shape text,

  -- Ownership
  year_acquired smallint,
  still_own boolean not null default true,

  -- Review: 1-10 for each condition (null = never surfed it in that)
  rating_small_waves smallint check (rating_small_waves between 1 and 10),
  rating_big_waves smallint check (rating_big_waves between 1 and 10),
  rating_big_mushy smallint check (rating_big_mushy between 1 and 10),
  rating_barreling smallint check (rating_barreling between 1 and 10),
  rating_onshore_choppy smallint check (rating_onshore_choppy between 1 and 10),
  rating_paddling smallint check (rating_paddling between 1 and 10),
  rating_overall smallint check (rating_overall between 1 and 10),
  notes text
);
