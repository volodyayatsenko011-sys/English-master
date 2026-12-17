-- ===== AI English Teacher: денний ліміт запитів =====
-- Виконай один раз у Supabase → SQL Editor. Дані користувачів не змінюються.
-- Сервер (/api/teacher) викликає ai_take_quota від імені користувача перед кожним запитом до AI.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists "ai_usage: read own" on public.ai_usage;
create policy "ai_usage: read own" on public.ai_usage for select using (auth.uid() = user_id);
-- запис лише через функцію нижче (прямих insert/update політик немає)

create or replace function public.ai_take_quota(p_limit int)
returns json language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_used int; lim int := greatest(1, least(coalesce(p_limit, 40), 500));
begin
  if uid is null then raise exception 'not authenticated'; end if;
  insert into ai_usage (user_id, day, n) values (uid, (now() at time zone 'utc')::date, 0)
    on conflict (user_id, day) do nothing;
  update ai_usage set n = n + 1
    where user_id = uid and day = (now() at time zone 'utc')::date and n < lim
    returning n into v_used;
  if v_used is null then
    select n into v_used from ai_usage where user_id = uid and day = (now() at time zone 'utc')::date;
    return json_build_object('allowed', false, 'used', v_used, 'limit', lim);
  end if;
  return json_build_object('allowed', true, 'used', v_used, 'limit', lim);
end $$;

revoke all on function public.ai_take_quota(int) from public, anon;
grant execute on function public.ai_take_quota(int) to authenticated;

-- скільки запитів використано сьогодні (для показу в застосунку)
create or replace function public.ai_usage_today()
returns json language sql security definer set search_path = public stable as $$
  select json_build_object('used', coalesce((select n from ai_usage where user_id = auth.uid() and day = (now() at time zone 'utc')::date), 0));
$$;
grant execute on function public.ai_usage_today() to authenticated;
