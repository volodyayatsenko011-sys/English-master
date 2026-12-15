-- =====================================================================
-- ENGLISH MASTER — RANKED: ELO, боти, PvP, сезони, світовий рейтинг
-- Виконай один раз у Supabase → SQL Editor → Run (можна запускати повторно).
-- Потрібні таблиці з schema.sql (auth.users існує в Supabase за замовчуванням).
--
-- Безпека:
--  • правильні відповіді лежать лише в rk_questions, до якої клієнти не мають доступу;
--  • усі рейтингові дії — тільки через функції (security definer), які перевіряють auth.uid();
--  • відповіді перевіряє сервер, час рахує сервер, результат матчу зараховується один раз;
--  • боти не є записами в rk_players, тож не можуть потрапити в рейтинг.
-- =====================================================================

-- ----------------------------- ТАБЛИЦІ ------------------------------
create table if not exists public.rk_questions (
  id          serial primary key,
  kind        text not null check (kind in ('grammar','vocabulary','listening','reading','construction','error','translation')),
  difficulty  smallint not null check (difficulty between 1 and 5),
  format      text not null check (format in ('choice','text','order')),
  prompt      text not null,
  context     text,
  audio       text,
  options     jsonb,
  answers     text[] not null,
  explanation text not null default ''
);

create table if not exists public.rk_players (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  name          text not null default 'Гравець' check (char_length(name) between 1 and 30),
  elo           integer not null default 1000,
  peak_elo      integer not null default 1000,
  games         integer not null default 0,
  wins          integer not null default 0,
  losses        integer not null default 0,
  draws         integer not null default 0,
  pvp_games     integer not null default 0,
  stats         jsonb not null default '{}'::jsonb,
  last_match_at timestamptz,
  banned        boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists rk_players_elo on public.rk_players (elo desc);

create table if not exists public.rk_seasons (
  id        serial primary key,
  name      text not null,
  starts_at timestamptz not null,
  ends_at   timestamptz not null,
  closed    boolean not null default false
);

create table if not exists public.rk_matches (
  id            uuid primary key default gen_random_uuid(),
  mode          text not null check (mode in ('bot','pvp')),
  status        text not null check (status in ('pending','active','finished','cancelled')),
  season_id     integer references public.rk_seasons (id),
  kind          text not null default 'mixed',
  question_ids  integer[] not null,
  time_limit_ms integer not null,
  p1            uuid not null references auth.users (id) on delete cascade,
  p2            uuid references auth.users (id) on delete cascade,
  bot_tier      smallint,
  bot_elo       integer,
  p1_accepted   boolean not null default false,
  p2_accepted   boolean not null default false,
  created_at    timestamptz not null default now(),
  started_at    timestamptz,
  deadline      timestamptz,
  p1_answers    jsonb, p2_answers jsonb,
  p1_submitted_at timestamptz, p2_submitted_at timestamptz,
  p1_correct    integer, p2_correct integer,
  p1_points     integer, p2_points integer,
  p1_time_ms    integer, p2_time_ms integer,
  p1_elo_before integer, p2_elo_before integer,
  p1_delta      integer, p2_delta integer,
  result        smallint,            -- 1: переміг p1, 2: переміг p2 (або бот), 0: нічия
  flags         text[] not null default '{}',
  finished_at   timestamptz
);
create index if not exists rk_matches_p1 on public.rk_matches (p1, created_at desc);
create index if not exists rk_matches_p2 on public.rk_matches (p2, created_at desc);

create table if not exists public.rk_queue (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  elo       integer not null,
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  match_id  uuid
);

create table if not exists public.rk_history (
  id         bigserial primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  match_id   uuid not null references public.rk_matches (id) on delete cascade,
  season_id  integer,
  elo_before integer not null,
  elo_after  integer not null,
  delta      integer not null,
  at         timestamptz not null default now(),
  unique (user_id, match_id)               -- захист від повторного зарахування
);

create table if not exists public.rk_season_results (
  season_id integer not null references public.rk_seasons (id),
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null,
  final_elo integer not null,
  position  integer not null,
  games     integer not null,
  title     text,
  primary key (season_id, user_id)
);

create table if not exists public.rk_champions (
  id        serial primary key,
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null,
  elo       integer not null,
  season_id integer,
  since     timestamptz not null default now(),
  until     timestamptz
);

-- Клієнти не мають прямого доступу до жодної з таблиць: усе через функції нижче.
alter table public.rk_questions      enable row level security;
alter table public.rk_players        enable row level security;
alter table public.rk_seasons        enable row level security;
alter table public.rk_matches        enable row level security;
alter table public.rk_queue          enable row level security;
alter table public.rk_history        enable row level security;
alter table public.rk_season_results enable row level security;
alter table public.rk_champions      enable row level security;

-- ------------------------- ДОПОМІЖНІ ФУНКЦІЇ -------------------------
-- Ранг за ELO: 0 BRONZE … 8 GLOBAL
create or replace function public.rk_tier(p_elo integer) returns integer language sql immutable as $$
  select case when p_elo >= 2150 then 8 when p_elo >= 2000 then 7 when p_elo >= 1850 then 6
              when p_elo >= 1700 then 5 when p_elo >= 1550 then 4 when p_elo >= 1400 then 3
              when p_elo >= 1250 then 2 when p_elo >= 1100 then 1 else 0 end $$;

-- Очікуваний результат за формулою ELO
create or replace function public.rk_expected(p_rating integer, p_opp integer) returns double precision language sql immutable as $$
  select 1.0 / (1.0 + power(10.0, (p_opp - p_rating) / 400.0)) $$;

-- K-фактор: новачки (невизначений рейтинг) змінюються швидше, топ-гравці — повільніше
create or replace function public.rk_k(p_elo integer, p_games integer) returns integer language sql immutable as $$
  select case when p_games < 10 then 40 when p_elo < 2000 then 24 else 16 end $$;

-- Нормалізація тексту відповіді (регістр, апострофи, розділові знаки, скорочення)
create or replace function public.rk_norm(t text) returns text language plpgsql immutable as $$
declare
  x text := lower(coalesce(t, ''));
  pairs text[][] := array[
    ['i''m','i am'],['you''re','you are'],['we''re','we are'],['they''re','they are'],['he''s','he is'],['she''s','she is'],
    ['it''s','it is'],['that''s','that is'],['there''s','there is'],['what''s','what is'],['where''s','where is'],
    ['isn''t','is not'],['aren''t','are not'],['wasn''t','was not'],['weren''t','were not'],['don''t','do not'],
    ['doesn''t','does not'],['didn''t','did not'],['can''t','cannot'],['can not','cannot'],['won''t','will not'],
    ['haven''t','have not'],['hasn''t','has not'],['i''ve','i have'],['we''ve','we have'],['you''ve','you have'],
    ['they''ve','they have'],['i''ll','i will'],['i''d','i would']];
  i integer;
begin
  x := translate(x, '’‘`´“”', '''''''''""');
  x := regexp_replace(x, '[.!?,;:"]+', ' ', 'g');
  x := btrim(regexp_replace(x, '\s+', ' ', 'g'));
  for i in 1 .. array_length(pairs, 1) loop
    x := regexp_replace(x, '(^|\s)' || replace(pairs[i][1], '''', '''') || '(?=\s|$)', '\1' || pairs[i][2], 'g');
  end loop;
  return x;
end $$;

create or replace function public.rk_is_correct(p_given text, p_answers text[]) returns boolean language sql immutable as $$
  select exists (select 1 from unnest(p_answers) a where public.rk_norm(a) = public.rk_norm(p_given)) $$;

-- Поточний сезон (створює перший; закриває завершений і відкриває наступний)
create or replace function public.rk_current_season() returns integer language plpgsql security definer set search_path = public as $$
declare s public.rk_seasons; nid integer;
begin
  select * into s from rk_seasons where not closed order by id desc limit 1;
  if found and now() < s.ends_at then return s.id; end if;
  perform pg_advisory_xact_lock(424242);
  select * into s from rk_seasons where not closed order by id desc limit 1;
  if not found then
    insert into rk_seasons (name, starts_at, ends_at) values ('Сезон 1', now(), now() + interval '56 days') returning id into nid;
    return nid;
  end if;
  if now() < s.ends_at then return s.id; end if;
  -- Закриття сезону: фіксуємо підсумки і титули
  insert into rk_season_results (season_id, user_id, name, final_elo, position, games, title)
  select s.id, user_id, name, elo, pos, games,
         case pos when 1 then 'WORLD CHAMPION' when 2 then 'GLOBAL LEGENDS' when 3 then 'GLOBAL ELITE' end
  from (select p.*, row_number() over (order by elo desc, games desc, created_at) pos
        from rk_players p where not banned and games >= 5) r
  on conflict do nothing;
  update rk_seasons set closed = true where id = s.id;
  -- М'який перехід: ELO зближується до 1000 на 30%, пікові значення й історія зберігаються
  update rk_players set elo = 1000 + round((elo - 1000) * 0.7);
  insert into rk_seasons (name, starts_at, ends_at)
  values ('Сезон ' || (s.id + 1), now(), now() + interval '56 days') returning id into nid;
  perform rk_refresh_titles(nid);
  return nid;
end $$;

-- Передача титулу WORLD CHAMPION (історія чемпіонів)
create or replace function public.rk_refresh_titles(p_season integer default null) returns void language plpgsql security definer set search_path = public as $$
declare top public.rk_players; cur public.rk_champions;
begin
  select * into top from rk_players where not banned and games >= 5 order by elo desc, games desc, created_at limit 1;
  select * into cur from rk_champions where until is null order by id desc limit 1;
  if top.user_id is null then return; end if;
  if cur.id is null or cur.user_id <> top.user_id then
    update rk_champions set until = now() where until is null;
    insert into rk_champions (user_id, name, elo, season_id) values (top.user_id, top.name, top.elo, coalesce(p_season, (select max(id) from rk_seasons)));
  end if;
end $$;

-- Профіль гравця (створює при першому зверненні)
create or replace function public.rk_ensure_player() returns public.rk_players language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p public.rk_players; nm text;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select * into p from rk_players where user_id = uid;
  if found then return p; end if;
  select coalesce(nullif(btrim(pl.name), ''), split_part(u.email, '@', 1), 'Гравець') into nm
  from auth.users u left join players pl on pl.user_id = u.id where u.id = uid;
  insert into rk_players (user_id, name) values (uid, left(coalesce(nm, 'Гравець'), 30)) on conflict (user_id) do nothing;
  select * into p from rk_players where user_id = uid;
  return p;
exception when undefined_table then
  insert into rk_players (user_id) values (uid) on conflict do nothing;
  select * into p from rk_players where user_id = uid; return p;
end $$;

-- Підбір питань: діапазон складності залежить від рангу
create or replace function public.rk_pick_questions(p_tier integer, p_kind text, p_n integer) returns integer[] language plpgsql security definer set search_path = public as $$
declare lo integer; hi integer; ids integer[];
begin
  lo := case when p_tier <= 0 then 1 when p_tier = 1 then 1 when p_tier = 2 then 2 when p_tier = 3 then 2 else 3 end;
  hi := case when p_tier <= 0 then 1 when p_tier = 1 then 2 when p_tier = 2 then 3 when p_tier = 3 then 4 else 5 end;
  for i in 0 .. 4 loop   -- якщо питань замало — поступово розширюємо діапазон
    select array_agg(id) into ids from (
      select id from rk_questions
      where difficulty between greatest(1, lo - i) and least(5, hi + i)
        and (p_kind = 'mixed' or kind = p_kind)
      order by random() limit p_n) q;
    if coalesce(array_length(ids, 1), 0) >= p_n then return ids; end if;
  end loop;
  if coalesce(array_length(ids, 1), 0) < 3 then raise exception 'not_enough_questions'; end if;
  return ids;
end $$;

-- Питання для клієнта — без правильних відповідей
create or replace function public.rk_questions_public(p_ids integer[]) returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'i', o.ord - 1, 'kind', q.kind, 'format', q.format, 'prompt', q.prompt, 'context', q.context,
    'audio', case when q.audio is null then null else encode(convert_to(q.audio, 'UTF8'), 'base64') end,
    'options', case
      when q.format = 'choice' then (select jsonb_agg(v order by random()) from jsonb_array_elements(q.options) v)
      when q.format = 'order' then (select jsonb_agg(w order by random()) from regexp_split_to_table(regexp_replace(q.answers[1], '[.?!]$', ''), '\s+') w)
      else null end
  ) order by o.ord), '[]'::jsonb)
  from unnest(p_ids) with ordinality o(qid, ord) join rk_questions q on q.id = o.qid $$;

-- Перевірка відповідей: кількість правильних, розбір і статистика за дисциплінами
create or replace function public.rk_grade(p_ids integer[], p_answers jsonb, out correct integer, out review jsonb, out by_kind jsonb)
language plpgsql security definer set search_path = public as $$
declare q record; given text; ok boolean;
begin
  correct := 0; review := '[]'::jsonb; by_kind := '{}'::jsonb;
  for q in select o.ord, r.* from unnest(p_ids) with ordinality o(qid, ord) join rk_questions r on r.id = o.qid order by o.ord loop
    given := coalesce(p_answers ->> (q.ord::int - 1), '');
    ok := given <> '' and rk_is_correct(given, q.answers);
    if ok then correct := correct + 1; end if;
    review := review || jsonb_build_object('prompt', q.prompt, 'kind', q.kind, 'given', given, 'ok', ok, 'right', q.answers[1], 'explanation', q.explanation);
    by_kind := jsonb_set(by_kind, array[q.kind], jsonb_build_object(
      'c', coalesce((by_kind -> q.kind ->> 'c')::int, 0) + ok::int,
      't', coalesce((by_kind -> q.kind ->> 't')::int, 0) + 1));
  end loop;
end $$;

-- Бали: 100 за правильну відповідь + до 50 за швидкість (лише якщо правильних ≥ половини)
create or replace function public.rk_points(p_correct integer, p_n integer, p_time integer, p_limit integer) returns integer language sql immutable as $$
  select p_correct * 100 + case when p_correct * 2 >= p_n then greatest(0, (50 * (p_limit - least(p_time, p_limit)))::integer / greatest(p_limit, 1)) else 0 end $$;

-- Порівняння двох результатів: 1 — переміг перший, 2 — другий, 0 — нічия
create or replace function public.rk_winner(c1 integer, t1 integer, c2 integer, t2 integer) returns integer language sql immutable as $$
  select case when c1 > c2 then 1 when c2 > c1 then 2 when abs(t1 - t2) <= 2000 then 0 when t1 < t2 then 1 else 2 end $$;

-- Застосувати зміну рейтингу гравцю
create or replace function public.rk_apply(p_uid uuid, p_match uuid, p_season integer, p_opp_elo integer, p_score double precision,
  p_mult double precision, p_cap integer, p_is_pvp boolean, p_kind_stats jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare p public.rk_players; k integer; delta integer; newelo integer; st jsonb; key text;
begin
  select * into p from rk_players where user_id = p_uid for update;
  k := rk_k(p.elo, p.games);
  delta := round(k * p_mult * (p_score - rk_expected(p.elo, p_opp_elo)));
  newelo := greatest(100, p.elo + delta);
  if p_cap is not null and delta > 0 then newelo := least(newelo, greatest(p.elo, p_cap)); end if;
  delta := newelo - p.elo;
  st := p.stats;
  for key in select jsonb_object_keys(p_kind_stats) loop
    st := jsonb_set(st, array[key], jsonb_build_object(
      'c', coalesce((st -> key ->> 'c')::int, 0) + (p_kind_stats -> key ->> 'c')::int,
      't', coalesce((st -> key ->> 't')::int, 0) + (p_kind_stats -> key ->> 't')::int));
  end loop;
  update rk_players set
    elo = newelo, peak_elo = greatest(peak_elo, newelo), games = games + 1,
    wins = wins + (p_score = 1)::int, losses = losses + (p_score = 0)::int, draws = draws + (p_score = 0.5)::int,
    pvp_games = pvp_games + p_is_pvp::int, stats = st, last_match_at = now()
  where user_id = p_uid;
  insert into rk_history (user_id, match_id, season_id, elo_before, elo_after, delta) values (p_uid, p_match, p_season, p.elo, newelo, delta);
  return delta;
end $$;

-- ------------------------------ БОТИ --------------------------------
-- Рейтингові матчі з ботами доступні до PLATINUM включно (ELO < 1550).
-- Боти не мають записів у rk_players і завжди позначені як AI/BOT.
create or replace function public.rk_start_bot_match(p_kind text default 'mixed') returns jsonb
language plpgsql security definer set search_path = public as $$
declare p public.rk_players; tier integer; ids integer[]; mid uuid; lim integer; season integer; bt integer; today_n integer;
begin
  p := rk_ensure_player();
  if p.banned then raise exception 'banned'; end if;
  if p_kind not in ('mixed','grammar','vocabulary','listening','reading','construction','error','translation') then raise exception 'bad_kind'; end if;
  tier := rk_tier(p.elo);
  if tier >= 4 then raise exception 'bots_not_ranked_at_this_tier'; end if;
  select count(*) into today_n from rk_matches where p1 = p.user_id and mode = 'bot' and created_at > now() - interval '24 hours';
  if today_n >= 30 then raise exception 'daily_bot_limit'; end if;
  -- незавершений матч з ботом зараховується як поразка (захист від «перезапуску» поганої спроби)
  perform rk_finish_bot(id, '[]'::jsonb) from rk_matches where p1 = p.user_id and mode = 'bot' and status = 'active';
  season := rk_current_season();
  ids := rk_pick_questions(tier, p_kind, 10);
  bt := least(tier, 3);
  lim := array_length(ids, 1) * (case when tier >= 2 then 20000 else 45000 end);
  insert into rk_matches (mode, status, season_id, kind, question_ids, time_limit_ms, p1, bot_tier, bot_elo, p1_accepted, started_at, deadline, p1_elo_before)
  values ('bot', 'active', season, p_kind, ids, lim, p.user_id, bt, (array[950,1175,1325,1475])[bt + 1], true, now(), now() + make_interval(secs => lim / 1000.0 + 15), p.elo)
  returning id into mid;
  return jsonb_build_object('match_id', mid, 'mode', 'bot', 'time_limit_ms', lim, 'questions', rk_questions_public(ids),
    'opponent', jsonb_build_object('name', 'AI BOT · ' || (array['Bronze','Silver','Gold','Platinum'])[bt + 1], 'is_bot', true, 'elo', (array[950,1175,1325,1475])[bt + 1], 'tier', bt));
end $$;

create or replace function public.rk_finish_bot(p_match uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m public.rk_matches; g record; n integer; t integer; acc double precision; bc integer := 0; btime integer; res integer; s double precision; d integer; i integer; v_flags text[] := '{}';
begin
  select * into m from rk_matches where id = p_match for update;
  if m.mode <> 'bot' or m.status <> 'active' then raise exception 'match_not_active'; end if;
  n := array_length(m.question_ids, 1);
  t := (extract(epoch from (now() - m.started_at)) * 1000)::integer;
  select * into g from rk_grade(m.question_ids, coalesce(p_answers, '[]'::jsonb));
  if t > m.time_limit_ms + 15000 then g.correct := 0; v_flags := array_append(v_flags, 'timeout'); end if;
  if t < n * 700 and g.correct > 0 then g.correct := 0; v_flags := array_append(v_flags, 'too_fast'); end if;   -- неможливо швидко = накрутка
  t := least(t, m.time_limit_ms);
  -- Результат бота: точність залежить від рівня, ± випадковість
  acc := (array[0.45, 0.58, 0.68, 0.78])[m.bot_tier + 1] + (random() * 0.12 - 0.06);
  for i in 1 .. n loop if random() < acc then bc := bc + 1; end if; end loop;
  btime := least(m.time_limit_ms, (n * ((array[9000, 7500, 6000, 5000])[m.bot_tier + 1] + random() * 3000))::integer);
  res := rk_winner(g.correct, t, bc, btime);
  s := case res when 1 then 1 when 0 then 0.5 else 0 end;
  -- Боти не можуть підняти вище PLATINUM (1549): далі — тільки PvP
  d := rk_apply(m.p1, m.id, m.season_id, m.bot_elo, s, 1.0, 1549, false, g.by_kind);
  update rk_matches set status = 'finished', p1_answers = p_answers, p1_submitted_at = now(), p1_correct = g.correct,
    p1_points = rk_points(g.correct, n, t, m.time_limit_ms), p1_time_ms = t, p2_correct = bc,
    p2_points = rk_points(bc, n, btime, m.time_limit_ms), p2_time_ms = btime, p1_delta = d, result = res, flags = v_flags, finished_at = now()
  where id = m.id;
  perform rk_refresh_titles(m.season_id);
  return jsonb_build_object('review', g.review);
end $$;

-- ------------------------------ PvP ---------------------------------
-- PvP відкривається з PLATINUM (ELO ≥ 1400). Діапазон пошуку: ±100 ELO, +50 кожні 10 с, максимум ±600.
create or replace function public.rk_try_pair(p_uid uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare me public.rk_queue; opp public.rk_queue; win integer; ids integer[]; mid uuid; season integer; tier integer;
begin
  select * into me from rk_queue where user_id = p_uid for update;
  if not found or me.match_id is not null then return me.match_id; end if;
  win := least(600, 100 + 50 * floor(extract(epoch from now() - me.joined_at) / 10)::integer);
  select q.* into opp from rk_queue q
  where q.user_id <> p_uid and q.match_id is null and q.last_seen > now() - interval '15 seconds'
    and abs(q.elo - me.elo) <= greatest(win, least(600, 100 + 50 * floor(extract(epoch from now() - q.joined_at) / 10)::integer))
    -- захист від фарму: не більше 4 матчів з тим самим суперником за 24 години
    and (select count(*) from rk_matches x where x.mode = 'pvp' and x.status = 'finished' and x.created_at > now() - interval '24 hours'
         and ((x.p1 = p_uid and x.p2 = q.user_id) or (x.p2 = p_uid and x.p1 = q.user_id))) < 4
  order by abs(q.elo - me.elo), q.joined_at
  limit 1 for update skip locked;
  if not found then return null; end if;
  season := rk_current_season();
  tier := rk_tier((me.elo + opp.elo) / 2);
  ids := rk_pick_questions(tier, 'mixed', 10);
  insert into rk_matches (mode, status, season_id, kind, question_ids, time_limit_ms, p1, p2, deadline)
  values ('pvp', 'pending', season, 'mixed', ids, array_length(ids, 1) * 20000, opp.user_id, p_uid, now() + interval '25 seconds')
  returning id into mid;
  update rk_queue set match_id = mid where user_id in (p_uid, opp.user_id);
  return mid;
end $$;

create or replace function public.rk_queue_join() returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.rk_players;
begin
  p := rk_ensure_player();
  if p.banned then raise exception 'banned'; end if;
  if rk_tier(p.elo) < 3 then raise exception 'pvp_locked'; end if;
  if exists (select 1 from rk_matches where status = 'active' and mode = 'pvp' and auth.uid() in (p1, p2) and now() < deadline + interval '15 seconds') then
    raise exception 'already_in_match';
  end if;
  insert into rk_queue (user_id, elo) values (p.user_id, p.elo)
  on conflict (user_id) do update set last_seen = now(), elo = excluded.elo;
  return rk_queue_poll();
end $$;

create or replace function public.rk_queue_poll() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); q public.rk_queue; mid uuid; m public.rk_matches; o public.rk_players;
begin
  delete from rk_queue where last_seen < now() - interval '20 seconds';
  update rk_queue set last_seen = now() where user_id = uid returning * into q;
  if not found then return jsonb_build_object('state', 'idle'); end if;
  mid := coalesce(q.match_id, rk_try_pair(uid));
  if mid is null then
    return jsonb_build_object('state', 'searching', 'waited', floor(extract(epoch from now() - q.joined_at)),
      'range', least(600, 100 + 50 * floor(extract(epoch from now() - q.joined_at) / 10)::integer));
  end if;
  select * into m from rk_matches where id = mid;
  if m.status = 'cancelled' then
    update rk_queue set match_id = null where user_id = uid;
    return jsonb_build_object('state', 'searching', 'waited', 0, 'range', 100);
  end if;
  select * into o from rk_players where user_id = case when m.p1 = uid then m.p2 else m.p1 end;
  return jsonb_build_object('state', 'found', 'match_id', m.id, 'accept_until', m.deadline,
    'opponent', jsonb_build_object('name', o.name, 'elo', o.elo, 'tier', rk_tier(o.elo), 'games', o.games, 'wins', o.wins, 'is_bot', false));
end $$;

create or replace function public.rk_queue_leave() returns void language plpgsql security definer set search_path = public as $$
declare q public.rk_queue;
begin
  select * into q from rk_queue where user_id = auth.uid();
  if found and q.match_id is not null then perform rk_accept(q.match_id, false); end if;
  delete from rk_queue where user_id = auth.uid();
end $$;

-- Підтвердження знайденого матчу (обидва мають прийняти за 25 секунд)
create or replace function public.rk_accept(p_match uuid, p_accept boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); m public.rk_matches;
begin
  select * into m from rk_matches where id = p_match for update;
  if not found or uid not in (m.p1, m.p2) then raise exception 'not_participant'; end if;
  if m.status <> 'pending' then return rk_match_state(p_match); end if;
  if not p_accept then
    update rk_matches set status = 'cancelled', finished_at = now() where id = m.id;
    delete from rk_queue where user_id = uid;
    update rk_queue set match_id = null where match_id = m.id;   -- суперник повертається в пошук
    return jsonb_build_object('status', 'cancelled');
  end if;
  if uid = m.p1 then m.p1_accepted := true; else m.p2_accepted := true; end if;
  update rk_matches set p1_accepted = m.p1_accepted, p2_accepted = m.p2_accepted where id = m.id;
  if m.p1_accepted and m.p2_accepted then
    update rk_matches set status = 'active', started_at = now() + interval '3 seconds',
      deadline = now() + interval '3 seconds' + make_interval(secs => m.time_limit_ms / 1000.0),
      p1_elo_before = (select elo from rk_players where user_id = m.p1), p2_elo_before = (select elo from rk_players where user_id = m.p2)
    where id = m.id;
    delete from rk_queue where match_id = m.id;
  end if;
  return rk_match_state(p_match);
end $$;

-- Підсумок PvP-матчу (викликається, коли обидва здали відповіді або минув час)
create or replace function public.rk_finalize_pvp(p_match uuid) returns void language plpgsql security definer set search_path = public as $$
declare m public.rk_matches; n integer; g1 record; g2 record; res integer; s1 double precision; prior integer; mult double precision; d1 integer; d2 integer;
begin
  select * into m from rk_matches where id = p_match for update;
  if m.status <> 'active' then return; end if;
  n := array_length(m.question_ids, 1);
  if m.p1_submitted_at is null and m.p2_submitted_at is null then
    update rk_matches set status = 'cancelled', finished_at = now(), flags = array_append(flags, 'no_submissions') where id = m.id;
    return;
  end if;
  select * into g1 from rk_grade(m.question_ids, coalesce(m.p1_answers, '[]'::jsonb));
  select * into g2 from rk_grade(m.question_ids, coalesce(m.p2_answers, '[]'::jsonb));
  if m.p1_submitted_at is null then g1.correct := 0; m.p1_time_ms := m.time_limit_ms; end if;
  if m.p2_submitted_at is null then g2.correct := 0; m.p2_time_ms := m.time_limit_ms; end if;
  if 'p1_too_fast' = any(m.flags) then g1.correct := 0; end if;
  if 'p2_too_fast' = any(m.flags) then g2.correct := 0; end if;
  res := rk_winner(g1.correct, m.p1_time_ms, g2.correct, m.p2_time_ms);
  s1 := case res when 1 then 1 when 0 then 0.5 else 0 end;
  -- захист від фарму: повторні матчі тієї ж пари за 24 год дають менше ELO
  select count(*) into prior from rk_matches x where x.mode = 'pvp' and x.status = 'finished' and x.id <> m.id
    and x.created_at > now() - interval '24 hours' and ((x.p1 = m.p1 and x.p2 = m.p2) or (x.p1 = m.p2 and x.p2 = m.p1));
  mult := case when prior >= 4 then 0 when prior >= 2 then 0.5 else 1 end;
  d1 := rk_apply(m.p1, m.id, m.season_id, m.p2_elo_before, s1, mult, null, true, g1.by_kind);
  d2 := rk_apply(m.p2, m.id, m.season_id, m.p1_elo_before, 1 - s1, mult, null, true, g2.by_kind);
  update rk_matches set status = 'finished', p1_correct = g1.correct, p2_correct = g2.correct,
    p1_points = rk_points(g1.correct, n, m.p1_time_ms, m.time_limit_ms), p2_points = rk_points(g2.correct, n, m.p2_time_ms, m.time_limit_ms),
    p1_time_ms = m.p1_time_ms, p2_time_ms = m.p2_time_ms, p1_delta = d1, p2_delta = d2, result = res, finished_at = now(),
    flags = case when mult < 1 then array_append(flags, 'repeat_pair') else flags end
  where id = m.id;
  perform rk_refresh_titles(m.season_id);
end $$;

-- Здати відповіді (боти і PvP). Повторна здача неможлива.
create or replace function public.rk_submit(p_match uuid, p_answers jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); m public.rk_matches; t integer; n integer; me integer;
begin
  select * into m from rk_matches where id = p_match for update;
  if not found or uid not in (m.p1, coalesce(m.p2, m.p1)) then raise exception 'not_participant'; end if;
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) > 50 then raise exception 'bad_answers'; end if;
  if m.mode = 'bot' then
    perform rk_finish_bot(p_match, p_answers);
    return rk_match_state(p_match);
  end if;
  if m.status <> 'active' or now() < m.started_at then raise exception 'match_not_active'; end if;
  me := case when uid = m.p1 then 1 else 2 end;
  if (me = 1 and m.p1_submitted_at is not null) or (me = 2 and m.p2_submitted_at is not null) then raise exception 'already_submitted'; end if;
  n := array_length(m.question_ids, 1);
  t := least(m.time_limit_ms, (extract(epoch from (now() - m.started_at)) * 1000)::integer);
  if me = 1 then
    update rk_matches set p1_answers = p_answers, p1_submitted_at = now(), p1_time_ms = t,
      flags = case when t < n * 700 then array_append(flags, 'p1_too_fast') else flags end where id = m.id;
  else
    update rk_matches set p2_answers = p_answers, p2_submitted_at = now(), p2_time_ms = t,
      flags = case when t < n * 700 then array_append(flags, 'p2_too_fast') else flags end where id = m.id;
  end if;
  if (me = 1 and m.p2_submitted_at is not null) or (me = 2 and m.p1_submitted_at is not null) then
    perform rk_finalize_pvp(p_match);
  end if;
  return rk_match_state(p_match);
end $$;

-- Стан матчу для учасника (з автоматичним завершенням за часом)
create or replace function public.rk_match_state(p_match uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); m public.rk_matches; me integer; o public.rk_players; opp jsonb; mine jsonb; theirs jsonb; rev jsonb; submitted boolean;
begin
  select * into m from rk_matches where id = p_match;
  if not found or uid not in (m.p1, coalesce(m.p2, m.p1)) then raise exception 'not_participant'; end if;
  -- автоматичне завершення
  if m.status = 'pending' and now() > m.deadline then
    update rk_matches set status = 'cancelled', finished_at = now(), flags = array_append(flags, 'not_accepted') where id = m.id;
    update rk_queue set match_id = null where match_id = m.id and ((user_id = m.p1 and m.p1_accepted) or (user_id = m.p2 and m.p2_accepted));
    delete from rk_queue where match_id = m.id;
    select * into m from rk_matches where id = p_match;
  elsif m.status = 'active' and m.mode = 'pvp' and now() > m.deadline + interval '15 seconds' then
    perform rk_finalize_pvp(m.id);
    select * into m from rk_matches where id = p_match;
  elsif m.status = 'active' and m.mode = 'bot' and now() > m.deadline + interval '60 seconds' then
    perform rk_finish_bot(m.id, '[]'::jsonb);
    select * into m from rk_matches where id = p_match;
  end if;
  me := case when uid = m.p1 then 1 else 2 end;
  submitted := case when me = 1 then m.p1_submitted_at is not null else m.p2_submitted_at is not null end;
  if m.mode = 'bot' then
    opp := jsonb_build_object('name', 'AI BOT · ' || (array['Bronze','Silver','Gold','Platinum'])[m.bot_tier + 1], 'is_bot', true, 'elo', m.bot_elo, 'tier', m.bot_tier);
  else
    select * into o from rk_players where user_id = case when me = 1 then m.p2 else m.p1 end;
    opp := jsonb_build_object('name', o.name, 'is_bot', false, 'elo', o.elo, 'tier', rk_tier(o.elo), 'games', o.games, 'wins', o.wins);
  end if;
  if m.status = 'finished' then
    mine := jsonb_build_object('correct', case when me = 1 then m.p1_correct else m.p2_correct end, 'points', case when me = 1 then m.p1_points else m.p2_points end,
      'time_ms', case when me = 1 then m.p1_time_ms else m.p2_time_ms end, 'delta', case when me = 1 then m.p1_delta else m.p2_delta end,
      'elo_before', case when me = 1 then m.p1_elo_before else m.p2_elo_before end);
    theirs := jsonb_build_object('correct', case when me = 1 then m.p2_correct else m.p1_correct end, 'points', case when me = 1 then m.p2_points else m.p1_points end,
      'time_ms', case when me = 1 then m.p2_time_ms else m.p1_time_ms end, 'delta', case when me = 1 then m.p2_delta else m.p1_delta end);
    select review into rev from rk_grade(m.question_ids, coalesce(case when me = 1 then m.p1_answers else m.p2_answers end, '[]'::jsonb));
  end if;
  return jsonb_build_object('match_id', m.id, 'mode', m.mode, 'status', m.status, 'kind', m.kind,
    'n', array_length(m.question_ids, 1), 'time_limit_ms', m.time_limit_ms, 'started_at', m.started_at, 'deadline', m.deadline,
    'server_now', now(), 'submitted', submitted, 'opponent', opp,
    'accepted', jsonb_build_object('me', case when me = 1 then m.p1_accepted else m.p2_accepted end, 'opponent', case when me = 1 then m.p2_accepted else m.p1_accepted end),
    'questions', case when m.status = 'active' and not submitted and now() >= m.started_at then rk_questions_public(m.question_ids) end,
    'result', case when m.status = 'finished' then case when m.result = 0 then 'draw' when m.result = me then 'win' else 'loss' end end,
    'me', mine, 'them', theirs, 'review', rev, 'flags', to_jsonb(m.flags));
end $$;

-- --------------------------- ПРОФІЛЬ І РЕЙТИНГ ---------------------------
create or replace function public.rk_set_name(p_name text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform rk_ensure_player();
  if char_length(btrim(p_name)) not between 1 and 30 then raise exception 'bad_name'; end if;
  update rk_players set name = btrim(p_name) where user_id = auth.uid();
end $$;

create or replace function public.rk_position(p_uid uuid) returns integer language sql stable security definer set search_path = public as $$
  select case when p.games >= 5 and not p.banned then
    (select count(*) + 1 from rk_players x where not x.banned and x.games >= 5 and (x.elo > p.elo or (x.elo = p.elo and (x.games > p.games or (x.games = p.games and x.created_at < p.created_at))))) end
  from rk_players p where p.user_id = p_uid $$;

create or replace function public.rk_me() returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.rk_players; season integer; s public.rk_seasons;
begin
  p := rk_ensure_player();
  season := rk_current_season();
  select * into s from rk_seasons where id = season;
  select * into p from rk_players where user_id = p.user_id;
  return jsonb_build_object(
    'player', to_jsonb(p) - 'banned', 'tier', rk_tier(p.elo), 'peak_tier', rk_tier(p.peak_elo), 'position', rk_position(p.user_id),
    'season', jsonb_build_object('id', s.id, 'name', s.name, 'starts_at', s.starts_at, 'ends_at', s.ends_at),
    'bots_today', (select count(*) from rk_matches where p1 = p.user_id and mode = 'bot' and created_at > now() - interval '24 hours'),
    'active_match', (select id from rk_matches where status in ('pending', 'active') and p.user_id in (p1, p2)
                       and (status = 'pending' or (p.user_id = p1 and p1_submitted_at is null) or (p.user_id = p2 and p2_submitted_at is null))
                       and coalesce(deadline, now()) > now() - interval '10 seconds' order by created_at desc limit 1),
    'history', coalesce((select jsonb_agg(h) from (
      select m.id, m.mode, m.kind, m.finished_at as at, h.delta, h.elo_after,
        case when m.result = 0 then 'draw' when (m.result = 1 and m.p1 = p.user_id) or (m.result = 2 and m.p2 = p.user_id) then 'win' else 'loss' end as result,
        case when m.mode = 'bot' then 'AI BOT · ' || (array['Bronze','Silver','Gold','Platinum'])[m.bot_tier + 1]
             else (select name from rk_players where user_id = case when m.p1 = p.user_id then m.p2 else m.p1 end) end as opponent,
        case when m.p1 = p.user_id then m.p1_correct else m.p2_correct end as correct, array_length(m.question_ids, 1) as n
      from rk_history h join rk_matches m on m.id = h.match_id where h.user_id = p.user_id order by h.at desc limit 20) h), '[]'::jsonb),
    'seasons', coalesce((select jsonb_agg(r order by r.season_id desc) from (
      select sr.season_id, se.name, sr.final_elo, sr.position, sr.title from rk_season_results sr join rk_seasons se on se.id = sr.season_id where sr.user_id = p.user_id) r), '[]'::jsonb)
  );
end $$;

create or replace function public.rk_leaderboard(p_search text default '', p_limit integer default 100, p_offset integer default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare season integer;
begin
  season := rk_current_season();
  return jsonb_build_object(
    'total', (select count(*) from rk_players where not banned and games >= 5),
    'rows', coalesce((select jsonb_agg(r order by r.position) from (
      select * from (
        select user_id, name, elo, games, wins, losses, draws, rk_tier(elo) as tier, rk_tier(peak_elo) as peak_tier,
               row_number() over (order by elo desc, games desc, created_at) as position
        from rk_players where not banned and games >= 5) x
      where coalesce(p_search, '') = '' or name ilike '%' || p_search || '%'
      order by position limit least(greatest(p_limit, 1), 500) offset greatest(p_offset, 0)) r), '[]'::jsonb),
    'champions', coalesce((select jsonb_agg(c order by c.since desc) from (
      select ch.name, ch.elo, ch.since, ch.until, se.name as season from rk_champions ch left join rk_seasons se on se.id = ch.season_id order by ch.since desc limit 30) c), '[]'::jsonb),
    'seasons', coalesce((select jsonb_agg(s order by s.id desc) from (
      select se.id, se.name, se.starts_at, se.ends_at, se.closed,
        (select jsonb_agg(jsonb_build_object('position', sr.position, 'name', sr.name, 'elo', sr.final_elo, 'title', sr.title) order by sr.position)
           from rk_season_results sr where sr.season_id = se.id and sr.position <= 3) as podium
      from rk_seasons se) s), '[]'::jsonb),
    'me', (select jsonb_build_object('position', rk_position(auth.uid()), 'elo', elo, 'games', games) from rk_players where user_id = auth.uid())
  );
end $$;

-- ------------------------------ ДОСТУП ------------------------------
revoke all on function public.rk_current_season(), public.rk_refresh_titles(integer), public.rk_ensure_player(),
  public.rk_pick_questions(integer, text, integer), public.rk_questions_public(integer[]), public.rk_grade(integer[], jsonb),
  public.rk_apply(uuid, uuid, integer, integer, double precision, double precision, integer, boolean, jsonb),
  public.rk_finish_bot(uuid, jsonb), public.rk_try_pair(uuid), public.rk_finalize_pvp(uuid), public.rk_position(uuid)
  from public, anon, authenticated;
revoke all on function public.rk_start_bot_match(text), public.rk_submit(uuid, jsonb), public.rk_queue_join(), public.rk_queue_poll(),
  public.rk_queue_leave(), public.rk_accept(uuid, boolean), public.rk_match_state(uuid), public.rk_set_name(text), public.rk_me(),
  public.rk_leaderboard(text, integer, integer) from public, anon;
grant execute on function public.rk_start_bot_match(text), public.rk_submit(uuid, jsonb), public.rk_queue_join(), public.rk_queue_poll(),
  public.rk_queue_leave(), public.rk_accept(uuid, boolean), public.rk_match_state(uuid), public.rk_set_name(text), public.rk_me(),
  public.rk_leaderboard(text, integer, integer) to authenticated;
