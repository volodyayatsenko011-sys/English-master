-- ENGLISH MASTER: таблиця прогресу користувачів.
-- Виконай цей скрипт один раз: Supabase → SQL Editor → New query → встав → Run.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Кожен бачить і змінює лише власний прогрес.
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
drop policy if exists "progress_insert_own" on public.progress;
drop policy if exists "progress_update_own" on public.progress;
drop policy if exists "progress_delete_own" on public.progress;

create policy "progress_select_own" on public.progress for select to authenticated using (auth.uid() = user_id);
create policy "progress_insert_own" on public.progress for insert to authenticated with check (auth.uid() = user_id);
create policy "progress_update_own" on public.progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress_delete_own" on public.progress for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.progress to authenticated;

-- ================= ЛІГИ ТА РЕЙТИНГ =================
-- XP учня за кожен тиждень і його ліга (0 Бронзова … 4 Діамантова).
create table if not exists public.league_members (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  league     smallint not null default 0 check (league between 0 and 4),
  xp         integer not null default 0 check (xp between 0 and 20000),
  name       text not null default 'Учень' check (char_length(name) between 1 and 30),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start)
);
create index if not exists league_members_board on public.league_members (week_start, league, xp desc);

-- Загальний рейтинг за весь час.
create table if not exists public.players (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null default 'Учень' check (char_length(name) between 1 and 30),
  total_xp   integer not null default 0 check (total_xp >= 0),
  streak     integer not null default 0 check (streak >= 0),
  league     smallint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.league_members enable row level security;
alter table public.players enable row level security;

-- Рейтинг бачать усі, хто увійшов; змінювати можна лише свій рядок.
drop policy if exists "league_read" on public.league_members;
drop policy if exists "league_insert_own" on public.league_members;
drop policy if exists "league_update_own" on public.league_members;
create policy "league_read" on public.league_members for select to authenticated using (true);
create policy "league_insert_own" on public.league_members for insert to authenticated with check (auth.uid() = user_id);
create policy "league_update_own" on public.league_members for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "players_read" on public.players;
drop policy if exists "players_insert_own" on public.players;
drop policy if exists "players_update_own" on public.players;
create policy "players_read" on public.players for select to authenticated using (true);
create policy "players_insert_own" on public.players for insert to authenticated with check (auth.uid() = user_id);
create policy "players_update_own" on public.players for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.league_members to authenticated;
grant select, insert, update on public.players to authenticated;
