-- Halal in a Map · Wien – Datenbank für Login, Bewertungen & Punkte
-- In Supabase: Projekt öffnen → SQL Editor → diesen Text einfügen → "Run".

-- Spielerprofile (1:1 zu auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (char_length(username) between 3 and 20),
  created_at timestamptz not null default now()
);

-- Bewertungen: eine pro Spieler und Ort (Änderungen überschreiben die alte)
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  place_id text not null check (char_length(place_id) <= 120),
  place_name text not null check (char_length(place_name) <= 120),
  place_tier smallint not null check (place_tier between 1 and 4),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  verdict text not null check (verdict in ('legit', 'zweifel', 'nicht_halal')),
  alcohol text not null default 'unbekannt' check (alcohol in ('ja', 'nein', 'unbekannt')),
  comment text not null default '' check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (place_id, user_id)
);
create index if not exists reviews_place_idx on public.reviews (place_id);

-- Row Level Security: jeder darf lesen, nur eigene Daten schreiben
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "profiles lesen" on public.profiles;
create policy "profiles lesen" on public.profiles for select using (true);
drop policy if exists "eigenes profil anlegen" on public.profiles;
create policy "eigenes profil anlegen" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "eigenes profil ändern" on public.profiles;
create policy "eigenes profil ändern" on public.profiles for update using (id = auth.uid());

drop policy if exists "reviews lesen" on public.reviews;
create policy "reviews lesen" on public.reviews for select using (true);
drop policy if exists "eigene review anlegen" on public.reviews;
create policy "eigene review anlegen" on public.reviews for insert with check (user_id = auth.uid());
drop policy if exists "eigene review ändern" on public.reviews;
create policy "eigene review ändern" on public.reviews for update using (user_id = auth.uid());
drop policy if exists "eigene review löschen" on public.reviews;
create policy "eigene review löschen" on public.reviews for delete using (user_id = auth.uid());

-- Punkte (XP): 20 pro Bewertung, +10 mit ausführlichem Kommentar, +30 als Erste/r an einem Ort
create or replace view public.leaderboard as
with firsts as (
  select distinct on (place_id) place_id, user_id from public.reviews order by place_id, created_at
)
select p.id as user_id, p.username,
  count(r.id)::int as reviews,
  (select count(*) from firsts f where f.user_id = p.id)::int as firsts,
  count(*) filter (where r.place_tier = 4)::int as markets,
  count(*) filter (where r.place_tier = 3)::int as oasis,
  (count(r.id) * 20
   + count(*) filter (where char_length(r.comment) >= 30) * 10
   + (select count(*) from firsts f where f.user_id = p.id) * 30)::int as xp
from public.profiles p
left join public.reviews r on r.user_id = p.id
group by p.id, p.username;

grant select on public.leaderboard to anon, authenticated;

-- Data-API-Zugriff ausdrücklich freigeben (nötig, wenn „Grant API access to new tables automatically“ aus ist).
-- Die Zeilen-Regeln (RLS) oben bestimmen weiterhin, wer was ändern darf.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.reviews to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- Alkohol getrennt erfassen: "alcohol" = alkoholische Getränke im Lokal, "alcohol_food" = Alkohol in den Speisen
alter table public.reviews add column if not exists alcohol_food text not null default 'unbekannt' check (alcohol_food in ('ja', 'nein', 'unbekannt'));
