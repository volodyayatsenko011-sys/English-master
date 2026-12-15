#!/bin/bash
# Запуск: PGARGS="-h localhost -U postgres -d test" bash supabase/tests/ranked-test.sh
# Перед цим: psql -f supabase/tests/supabase-emu.sql -f supabase/schema.sql -f supabase/ranked.sql -f supabase/ranked_questions.sql
# Сценарні тести Ranked на справжньому PostgreSQL
P="psql ${PGARGS:--h /tmp/pg -p 5433 -U postgres -d em} -v ON_ERROR_STOP=1 -q -t -A"
A=aaaaaaaa-0000-0000-0000-000000000001; B=bbbbbbbb-0000-0000-0000-000000000002; C=cccccccc-0000-0000-0000-000000000003; D=dddddddd-0000-0000-0000-000000000004
as() { $P -c "set role authenticated; set request.jwt.claim.sub = '$1'; $2" 2>&1; }
su() { $P -c "$1" 2>&1; }
ok() { if [ "$1" = "$2" ]; then echo "✅ $3"; else echo "❌ $3 — очікувалось [$2], отримано [$1]"; fi; }
# правильні відповіді матчу (як адмін) → json-масив
right() { su "select jsonb_agg(q.answers[1] order by o.ord) from rk_matches m, unnest(m.question_ids) with ordinality o(qid, ord) join rk_questions q on q.id = o.qid where m.id = '$1'" | sed "s/'/''/g"; }
back() { su "update rk_matches set started_at = started_at - interval '$2 seconds' where id = '$1'"; }

su "truncate rk_history, rk_season_results, rk_champions, rk_queue, rk_matches, rk_players, rk_seasons restart identity cascade; delete from auth.users;
    insert into auth.users values ('$A','anna@x.ua'),('$B','bohdan@x.ua'),('$C','clara@x.ua'),('$D','dima@x.ua');" >/dev/null

echo "— Формула ELO"
ok "$(su "select round(rk_expected(1000,1000)::numeric,3)")" "0.500" "рівні суперники: E = 0.5"
ok "$(su "select round(rk_expected(1200,1000)::numeric,3)")" "0.760" "сильніший на 200: E ≈ 0.76"
ok "$(su "select rk_k(1000,3)||','||rk_k(1500,30)||','||rk_k(2100,30)")" "40,24,16" "K: новачок 40, звичайний 24, топ 16"
ok "$(su "select rk_tier(999)::text||rk_tier(1100)||rk_tier(1400)||rk_tier(1550)||rk_tier(2150)")" "01348" "межі рангів"
ok "$(su "select rk_norm('I''m   NOT tired!')||'|'||rk_is_correct('She doesn’t like coffee.', array['She does not like coffee.'])")" "i am not tired|true" "нормалізація відповідей і скорочень"

echo "— Профіль і сезон"
ok "$(as $A "select (rk_me()->'player'->>'elo')||'/'||(rk_me()->>'tier')||'/'||(rk_me()->'season'->>'name')")" "1000/0/Сезон 1" "новий гравець: 1000 ELO, BRONZE, Сезон 1"

echo "— Матч з ботом: перемога"
M=$(as $A "select rk_start_bot_match('mixed')->>'match_id'")
ok "$(as $A "select jsonb_array_length(rk_start_bot_match('grammar')->'questions')>0")" "t" "старт нового матчу (попередній незавершений → поразка)"
ok "$(su "select status||'/'||result from rk_matches where id='$M'")" "finished/2" "покинутий матч зараховано як поразку"
M=$(su "select id from rk_matches where p1='$A' and status='active'")
ok "$(as $A "select rk_match_state('$M')->'questions'->0 ? 'answers'")" "f" "клієнт не отримує правильних відповідей"
back $M 60
ELO0=$(su "select elo from rk_players where user_id='$A'")
R=$(as $A "select rk_submit('$M', '$(right $M)'::jsonb)")
ok "$(echo "$R" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['me']['correct']==d['n'], d['result'] in ('win','draw'), d['opponent']['is_bot'])")" "True True True" "усі відповіді правильні → перемога над ботом, бот позначений як BOT"
ELO1=$(su "select elo from rk_players where user_id='$A'")
ok "$( [ $ELO1 -gt $ELO0 ] && echo up)" "up" "ELO зріс ($ELO0 → $ELO1)"
ok "$(as $A "select rk_submit('$M', '[]'::jsonb)" | grep -c match_not_active)" "1" "повторна здача відхилена (захист від повторного зарахування)"
ok "$(su "select count(*) from rk_history where match_id='$M'")" "1" "один запис в історії рейтингу"

echo "— Матч з ботом: поразка і накрутка"
M=$(as $A "select rk_start_bot_match('vocabulary')->>'match_id'"); back $M 60
as $A "select rk_submit('$M', '[\"x\",\"x\",\"x\"]'::jsonb)" >/dev/null
ok "$(su "select result||'/'||(p1_delta<0) from rk_matches where id='$M'")" "2/true" "неправильні відповіді → поразка, ELO знижується"
M=$(as $A "select rk_start_bot_match('mixed')->>'match_id'")
as $A "select rk_submit('$M', '$(right $M)'::jsonb)" >/dev/null
ok "$(su "select p1_correct||'/'||('too_fast' = any(flags)) from rk_matches where id='$M'")" "0/true" "неможливо швидкі відповіді анулюються (too_fast)"
ok "$(su "select count(*)>0 from rk_matches m where p1='$A' and mode='bot' and exists(select 1 from rk_players where user_id=m.p1)")" "t" "гравець є в rk_players"
ok "$(su "select count(*) from rk_players where name ilike '%bot%'")" "0" "жодного бота серед гравців"

echo "— Обмеження ботів"
su "update rk_players set elo=1540 where user_id='$A'" >/dev/null
M=$(as $A "select rk_start_bot_match('mixed')->>'match_id'"); back $M 120
as $A "select rk_submit('$M', '$(right $M)'::jsonb)" >/dev/null
ok "$(su "select elo<=1549 from rk_players where user_id='$A'")" "t" "перемоги над ботами не піднімають вище PLATINUM (1549)"
su "update rk_players set elo=1600 where user_id='$A'" >/dev/null
ok "$(as $A "select rk_start_bot_match('mixed')" | grep -c bots_not_ranked)" "1" "з DIAMOND рейтингові матчі з ботами недоступні"
ok "$(as $C "select rk_queue_join()" | grep -c pvp_locked)" "1" "PvP закрито для рангів нижче PLATINUM"

echo "— PvP: підбір, підтвердження, результат"
su "update rk_players set elo=1450 where user_id='$A'" >/dev/null
as $B "select rk_me()" >/dev/null; su "update rk_players set elo=1500, games=12 where user_id='$B'" >/dev/null
ok "$(as $A "select rk_queue_join()->>'state'")" "searching" "A шукає суперника"
ok "$(as $A "select rk_queue_poll()->>'range'")" "100" "діапазон пошуку ±100 на старті"
su "update rk_queue set joined_at = now() - interval '35 seconds' where user_id='$A'" >/dev/null
ok "$(as $A "select rk_queue_poll()->>'range'")" "250" "діапазон розширюється з часом (35 с → ±250)"
F=$(as $B "select rk_queue_join()")
ok "$(echo "$F" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['state'], d['opponent']['is_bot'], d['opponent']['elo'])")" "found False 1450" "B знайшов реального суперника A (ELO 1450)"
PM=$(echo "$F" | python3 -c "import sys,json;print(json.load(sys.stdin)['match_id'])")
ok "$(as $A "select rk_queue_poll()->>'match_id'")" "$PM" "A бачить той самий матч"
ok "$(as $A "select rk_accept('$PM', true)->>'status'")" "pending" "A прийняв, чекаємо B"
ok "$(as $B "select rk_accept('$PM', true)->>'status'")" "active" "B прийняв → матч почався"
ok "$(as $C "select rk_match_state('$PM')" | grep -c not_participant)" "1" "сторонній гравець не бачить матч"
back $PM 90
RA=$(right $PM)
as $A "select rk_submit('$PM', '$RA'::jsonb)" >/dev/null
ok "$(as $A "select rk_match_state('$PM')->>'status'")" "active" "A здав — чекаємо B"
ok "$(as $A "select rk_submit('$PM', '$RA'::jsonb)" | grep -c already_submitted)" "1" "A не може здати вдруге"
as $B "select rk_submit('$PM', '[\"no\"]'::jsonb)" >/dev/null
S=$(as $A "select rk_match_state('$PM')")
ok "$(echo "$S" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['status'], d['result'], d['me']['delta']>0, d['them']['delta']<0)")" "finished win True True" "A переміг: A +ELO, B −ELO"
ok "$(su "select p1_delta + p2_delta between -12 and 12 from rk_matches where id='$PM'")" "t" "зміни ELO обох гравців майже симетричні"
ok "$(su "select (p1_delta > 20)::text from rk_matches where id='$PM'")" "true" "перемога над сильнішим (1450 над 1500) дає більше ELO"
ok "$(su "select pvp_games from rk_players where user_id='$A'")" "1" "PvP-матч врахований у профілі"

echo "— Захист від фарму однієї пари"
for i in 1 2 3; do
  as $A "select rk_queue_join()" >/dev/null; F=$(as $B "select rk_queue_join()"); PM=$(echo "$F" | python3 -c "import sys,json;print(json.load(sys.stdin).get('match_id',''))")
  as $A "select rk_accept('$PM', true)" >/dev/null; as $B "select rk_accept('$PM', true)" >/dev/null; back $PM 90
  as $A "select rk_submit('$PM', '$(right $PM)'::jsonb)" >/dev/null; as $B "select rk_submit('$PM', '[]'::jsonb)" >/dev/null
done
ok "$(su "select ('repeat_pair' = any(flags))||'/'||abs(p1_delta) from rk_matches where id='$PM'")" "true/$(su "select abs(p1_delta) from rk_matches where id='$PM'")" "4-й матч тієї ж пари за 24 год позначено repeat_pair"
ok "$(su "select abs(p1_delta) < (select abs(p1_delta) from rk_matches where p1 in ('$A','$B') and mode='pvp' and status='finished' order by created_at limit 1) from rk_matches where id='$PM'")" "t" "повторні матчі дають менше ELO"
as $A "select rk_queue_join()" >/dev/null; ok "$(as $B "select rk_queue_join()->>'state'")" "searching" "після 4 матчів пару більше не зводить"
as $A "select rk_queue_leave()" >/dev/null; as $B "select rk_queue_leave()" >/dev/null

echo "— Відмова і таймаут підтвердження"
as $D "select rk_me()" >/dev/null; su "update rk_players set elo=1460 where user_id='$D'" >/dev/null
as $A "select rk_queue_join()" >/dev/null; F=$(as $D "select rk_queue_join()"); PM=$(echo "$F" | python3 -c "import sys,json;print(json.load(sys.stdin).get('match_id',''))")
ok "$(as $D "select rk_accept('$PM', false)->>'status'")" "cancelled" "D відхилив матч"
ok "$(as $A "select rk_queue_poll()->>'state'")" "searching" "A повернувся в пошук"
ok "$(su "select count(*) from rk_history where match_id='$PM'")" "0" "скасований матч не змінює ELO"
as $A "select rk_queue_leave()" >/dev/null

echo "— Світовий рейтинг і титули"
as $C "select rk_me()" >/dev/null
su "update rk_players set games=10 where true; update rk_players set elo=2300 where user_id='$C'; update rk_players set elo=2250 where user_id='$D'; update rk_players set elo=2200 where user_id='$B'; update rk_players set elo=1500 where user_id='$A'; select rk_refresh_titles();" >/dev/null
L=$(as $A "select rk_leaderboard('',100,0)")
ok "$(echo "$L" | python3 -c "import sys,json;d=json.load(sys.stdin);print([r['name'] for r in d['rows']][:3], d['me']['position'])")" "['clara', 'dima', 'bohdan'] 4" "TOP-3 визначено автоматично, моя позиція #4"
ok "$(su "select name from rk_champions where until is null")" "clara" "WORLD CHAMPION — clara"
su "update rk_players set elo=2400, peak_elo=2400 where user_id='$D'; select rk_refresh_titles();" >/dev/null
ok "$(su "select string_agg(name||':'||(until is null), ',' order by id) from (select * from rk_champions order by id desc limit 2) c")" "clara:false,dima:true" "титул перейшов до нового лідера, історія збережена"
su "update rk_players set games=2 where user_id='$B'" >/dev/null
ok "$(as $A "select rk_leaderboard('',100,0)->>'total'")" "3" "гравці з <5 матчами не входять у світовий рейтинг"
ok "$(as $A "select rk_leaderboard('dim',100,0)->'rows'->0->>'name'")" "dima" "пошук гравця за іменем"

echo "— Безпека (RLS і права)"
ok "$(as $A "select count(*) from rk_questions" | grep -c "permission denied\|^0$")" "1" "клієнт не може прочитати правильні відповіді"
ok "$(as $A "update rk_players set elo=9999 where user_id='$A'" | grep -c "permission denied\|UPDATE 0")" "1" "клієнт не може змінити свій ELO напряму"
ok "$(as $A "select rk_apply('$A','$PM',1,1000,1,1,null,false,'{}')" | grep -c "permission denied")" "1" "внутрішні функції недоступні клієнту"
ok "$($P -c "set role anon; select rk_me()" 2>&1 | grep -c "permission denied")" "1" "неавторизований користувач не має доступу"

echo "— Сезони"
su "update rk_players set games=10 where user_id='$B'" >/dev/null
su "update rk_seasons set ends_at = now() - interval '1 minute' where id=1" >/dev/null
ok "$(as $A "select rk_me()->'season'->>'name'")" "Сезон 2" "сезон завершився → почався Сезон 2"
ok "$(su "select string_agg(name||'#'||position||':'||coalesce(title,'-'), ',' order by position) from rk_season_results where season_id=1")" "dima#1:WORLD CHAMPION,clara#2:GLOBAL LEGENDS,bohdan#3:GLOBAL ELITE,anna#4:-" "підсумки Сезону 1 і титули збережені"
ok "$(su "select elo||'/'||peak_elo from rk_players where user_id='$D'")" "1980/2400" "м'який перехід ELO (2400 → 1980), пік збережено"
ok "$(as $D "select rk_me()->'seasons'->0->>'title'")" "WORLD CHAMPION" "історія сезонів у профілі"
