-- TuxDig database setup.
-- Paste this WHOLE file into Supabase > SQL Editor > Run. It is safe to run again any time (new versions of the game may add to it),
-- and it never deletes scores, suggestions or feedback.
-- Nobody can read or change the tables directly. The site can only call the functions below.
-- Then run set-admin-password.sql once, to lock the /test page and the inbox with a password only you know.

-- ---------- tables ----------
create table if not exists scores (
  player uuid not null,
  day int not null check (day between 0 and 1000),
  meters int not null check (meters between 0 and 700),
  created_at timestamptz not null default now()
);
-- hard mode scores (v4.0): one row per player, day and mode
alter table scores add column if not exists mode text not null default 'normal' check (mode in ('normal','hard'));
do $$ begin
  if coalesce((select array_length(conkey, 1) from pg_constraint where conname = 'scores_pkey' and conrelid = 'public.scores'::regclass), 0) = 2 then
    alter table scores drop constraint scores_pkey;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'scores_pkey' and conrelid = 'public.scores'::regclass) then
    alter table scores add primary key (player, day, mode);
  end if;
end $$;

-- v5.3: meters are back to 10 to 100 per answer (a full day is 700 m). If the short-lived v5.0 scale (x10) was applied, undo it once.
create table if not exists migrations (name text primary key);
alter table migrations enable row level security;
do $$ begin
  alter table scores drop constraint if exists scores_meters_check;
  if exists (select 1 from migrations where name = 'v5-meters-x10') then
    update scores set meters = meters / 10 where meters > 0;
    delete from migrations where name = 'v5-meters-x10';
  end if;
  update scores set meters = 700 where meters > 700;
  alter table scores add constraint scores_meters_check check (meters between 0 and 700);
end $$;

create table if not exists suggestions (
  id bigserial primary key,
  day int not null check (day between 0 and 1000),
  q text not null check (length(q) between 1 and 200),
  answer text not null check (length(answer) between 1 and 80),
  player uuid,
  created_at timestamptz not null default now()
);

create table if not exists feedback (
  id bigserial primary key,
  kind text not null check (kind in ('suggestion','bug','criticism','praise','other')),
  message text not null check (length(message) between 1 and 1000),
  player uuid,
  created_at timestamptz not null default now()
);

-- what each player answered on each prompt, so the game can show how rare an answer really is
create table if not exists plays (
  player uuid not null,
  day int not null check (day between 0 and 1000),
  qi int not null check (qi between 0 and 6),
  mode text not null default 'normal' check (mode in ('normal','hard')),
  answer text check (answer is null or length(answer) between 1 and 80),
  tier int not null check (tier between -1 and 4),
  created_at timestamptz not null default now(),
  primary key (player, day, qi, mode)
);

-- the points shop: points come from achievements, and the server decides what each one is worth
create table if not exists ach_values (id text primary key, pts int not null check (pts >= 0));
create table if not exists shop_items (id text primary key, cost int not null check (cost >= 0));
create table if not exists claims (
  player uuid not null,
  ach text not null,
  pts int not null,
  created_at timestamptz not null default now(),
  primary key (player, ach)
);
create table if not exists purchases (
  player uuid not null,
  item text not null,
  cost int not null,
  created_at timestamptz not null default now(),
  primary key (player, item)
);

-- the owner login for /test and the inbox
create table if not exists admin_key (id int primary key check (id = 1), h text not null);
-- if set-admin-password.sql was ever run without typing a real password, that public example is not a password
delete from admin_key where h = encode(sha256(convert_to('type-your-password-here', 'utf8')), 'hex');
create table if not exists admin_fails (at timestamptz not null default now());
alter table admin_fails add column if not exists who text not null default 'unknown'; -- where a wrong try came from (v7.1), kept for one day
create index if not exists admin_fails_at_idx on admin_fails (at);

alter table scores enable row level security;
alter table suggestions enable row level security;
alter table feedback enable row level security;
alter table plays enable row level security;
alter table ach_values enable row level security;
alter table shop_items enable row level security;
alter table claims enable row level security;
alter table purchases enable row level security;
alter table admin_key enable row level security;
alter table admin_fails enable row level security;
revoke all on scores, suggestions, feedback, plays, ach_values, shop_items, claims, purchases, admin_key, admin_fails, migrations from anon, authenticated;

-- Your own view of the suggestions: how many people suggested each answer.
create or replace view suggestion_summary with (security_invoker = true) as
  select q, lower(trim(answer)) as answer, count(*) as people, min(created_at) as first_seen
  from suggestions group by q, lower(trim(answer)) order by people desc, q;
revoke all on suggestion_summary from anon, authenticated;

-- Which game day it is now (0 = launch day, 2026-12-16, counted in UTC like the site does). Keep it equal to launch in config.js.
create or replace function game_day() returns int
language sql stable set search_path = public as $$ select ((now() at time zone 'utc')::date - date '2026-12-16'); $$;

-- the abuse limits below count recent rows, so keep that fast
create index if not exists scores_created_idx on scores (created_at);
create index if not exists plays_created_idx on plays (created_at);
create index if not exists suggestions_created_idx on suggestions (created_at);
create index if not exists feedback_created_idx on feedback (created_at);
create index if not exists claims_created_idx on claims (created_at);

-- ---------- scores and leaderboards ----------
drop function if exists submit_score(uuid, int, int);
drop function if exists day_rank(int, int);
drop function if exists overall_rank(uuid);

-- Anti-abuse: a score must be for a day that has started, a possible number of meters, and the player and the whole site are rate limited.
create or replace function submit_score(p_player uuid, p_day int, p_meters int, p_mode text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or p_day is null or p_meters is null or p_day not between 0 and game_day() + 1 or p_meters not between 0 and 700 or p_meters % 5 <> 0 then return; end if;
  if (select count(*) from scores where player = p_player and created_at > now() - interval '1 hour') >= 40 then return; end if;
  if (select count(*) from scores where created_at > now() - interval '1 minute') >= 600 then return; end if;
  insert into scores(player, day, meters, mode) values (p_player, p_day, p_meters, case when p_mode = 'hard' then 'hard' else 'normal' end) on conflict do nothing;
end $$;

-- How many players finished this day, and how many scored more than p_meters.
create or replace function day_rank(p_day int, p_meters int, p_mode text) returns table(total bigint, better bigint)
language sql security definer set search_path = public as $$
  select count(*), count(*) filter (where meters > p_meters) from scores
  where day = p_day and mode = case when p_mode = 'hard' then 'hard' else 'normal' end;
$$;

-- Same, over all days added up per player.
create or replace function overall_rank(p_player uuid, p_mode text) returns table(total bigint, better bigint)
language sql security definer set search_path = public as $$
  with t as (select player, sum(meters) as m from scores where mode = case when p_mode = 'hard' then 'hard' else 'normal' end group by player),
       me as (select coalesce((select m from t where player = p_player), 0) as m)
  select (select count(*) from t), (select count(*) from t, me where t.m > me.m);
$$;

-- ---------- suggestions and feedback ----------
create or replace function submit_suggestion(p_day int, p_q text, p_answer text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or p_day is null or p_day not between 0 and game_day() + 1 or length(trim(coalesce(p_answer, ''))) = 0 or length(trim(coalesce(p_q, ''))) = 0 then return; end if;
  -- quietly ignore floods: per player, and across the whole site (a spammer can make endless player ids)
  if (select count(*) from suggestions where player = p_player and created_at > now() - interval '1 hour') >= 30 then return; end if;
  if (select count(*) from suggestions where created_at > now() - interval '1 hour') >= 400 then return; end if;
  insert into suggestions(day, q, answer, player) values (p_day, left(trim(p_q), 200), left(trim(p_answer), 80), p_player);
end $$;

create or replace function submit_feedback(p_kind text, p_msg text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or p_kind not in ('suggestion','bug','criticism','praise','other') or length(trim(coalesce(p_msg, ''))) = 0 then return; end if;
  if (select count(*) from feedback where player = p_player and created_at > now() - interval '1 hour') >= 5 then return; end if;
  if (select count(*) from feedback where created_at > now() - interval '1 hour') >= 60 then return; end if;
  if exists (select 1 from feedback where player = p_player and message = left(trim(p_msg), 1000) and created_at > now() - interval '1 day') then return; end if;
  insert into feedback(kind, message, player) values (p_kind, left(trim(p_msg), 1000), p_player);
end $$;

-- ---------- how rare is an answer, really ----------
create or replace function record_play(p_player uuid, p_day int, p_qi int, p_mode text, p_answer text, p_tier int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or p_day is null or p_qi is null or p_tier is null or p_day not between 0 and game_day() + 1 or p_qi not between 0 and 6 or p_tier not between -1 and 4 then return; end if;
  if (select count(*) from plays where player = p_player and created_at > now() - interval '1 hour') >= 300 then return; end if;
  if (select count(*) from plays where created_at > now() - interval '1 minute') >= 4000 then return; end if;
  insert into plays(player, day, qi, mode, answer, tier)
  values (p_player, p_day, p_qi, case when p_mode = 'hard' then 'hard' else 'normal' end, nullif(left(lower(trim(coalesce(p_answer, ''))), 80), ''), p_tier)
  on conflict do nothing;
end $$;

-- How many players played this prompt, and how many of them gave p_answer.
create or replace function answer_share(p_day int, p_qi int, p_answer text) returns table(total bigint, found bigint)
language sql security definer set search_path = public as $$
  select count(*), count(*) filter (where answer = lower(trim(p_answer))) from plays where day = p_day and qi = p_qi;
$$;

-- ---------- the points shop ----------
create or replace function wallet_json(p_player uuid) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'earned', coalesce((select sum(pts) from claims where player = p_player), 0),
    'spent', coalesce((select sum(cost) from purchases where player = p_player), 0),
    'owned', coalesce((select jsonb_agg(item) from purchases where player = p_player), '[]'::jsonb),
    'claimed', coalesce((select jsonb_agg(ach) from claims where player = p_player), '[]'::jsonb));
$$;

create or replace function wallet(p_player uuid) returns jsonb
language sql security definer set search_path = public as $$ select wallet_json(p_player); $$;

-- The game says which achievements a player has; the server decides what each is worth and pays each one once.
create or replace function claim_achievements(p_player uuid, p_ids text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null then return null; end if;
  if (select count(*) from claims where created_at > now() - interval '1 minute') >= 3000 then return wallet_json(p_player); end if;
  insert into claims(player, ach, pts)
  select p_player, a.id, a.pts from ach_values a where a.id = any(p_ids[1:200]) on conflict do nothing;
  return wallet_json(p_player);
end $$;

create or replace function buy_item(p_player uuid, p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c int; bal int;
begin
  if p_player is null then return null; end if;
  perform pg_advisory_xact_lock(hashtext(p_player::text));
  select cost into c from shop_items where id = p_item;
  if c is null then return wallet_json(p_player) || '{"ok":false,"why":"unknown"}'::jsonb; end if;
  if exists (select 1 from purchases where player = p_player and item = p_item) then return wallet_json(p_player) || '{"ok":false,"why":"owned"}'::jsonb; end if;
  select coalesce((select sum(pts) from claims where player = p_player), 0) - coalesce((select sum(cost) from purchases where player = p_player), 0) into bal;
  if bal < c then return wallet_json(p_player) || '{"ok":false,"why":"poor"}'::jsonb; end if;
  insert into purchases(player, item, cost) values (p_player, p_item, c);
  return wallet_json(p_player) || '{"ok":true}'::jsonb;
end $$;

-- ---------- owner only ----------
-- The address a request comes from, as Supabase's network reports it. One home connection with IPv6 has endless addresses, so those count as one.
create or replace function caller() returns text
language plpgsql stable set search_path = public as $$
declare ip inet;
begin
  ip := (nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip')::inet;
  if ip is null then return 'unknown'; end if;
  return case when family(ip) = 6 then network(set_masklen(ip, 64))::text else host(ip) end;
exception when others then return 'unknown';
end $$;

-- Gives 'ok', 'bad', 'locked' (too many wrong tries) or 'unset' (no password yet).
-- Wrong tries count per address (20 in 10 minutes), so a stranger can only lock out themselves and never the owner.
-- The limit for everyone together is far higher and only there to stop guessing from many addresses at once.
create or replace function admin_status(p_key text) returns text
language plpgsql security definer set search_path = public as $$
declare me text := caller();
begin
  delete from admin_fails where at < now() - interval '1 day';
  if not exists (select 1 from admin_key) then return 'unset'; end if;
  if (select count(*) from admin_fails where who = me and at > now() - interval '10 minutes') >= 20 then return 'locked'; end if;
  if (select count(*) from admin_fails where at > now() - interval '10 minutes') >= 2000 then return 'locked'; end if;
  if exists (select 1 from admin_key where h = encode(sha256(convert_to(coalesce(p_key, ''), 'utf8')), 'hex')) then return 'ok'; end if;
  insert into admin_fails(who) values (me);
  return 'bad';
end $$;

create or replace function admin_login(p_key text) returns text
language sql security definer set search_path = public as $$ select admin_status(p_key); $$;

create or replace function admin_feedback(p_key text) returns table(id bigint, kind text, message text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if admin_status(p_key) <> 'ok' then return; end if;
  return query select f.id, f.kind, f.message, f.created_at from feedback f order by f.created_at desc limit 300;
end $$;

create or replace function admin_suggestions(p_key text) returns table(day int, q text, answer text, people bigint, first_seen timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if admin_status(p_key) <> 'ok' then return; end if;
  return query select s.day, s.q, lower(trim(s.answer)), count(*), min(s.created_at) from suggestions s
    group by s.day, s.q, lower(trim(s.answer)) order by count(*) desc, min(s.created_at) desc limit 1000;
end $$;

create or replace function admin_rarity(p_key text) returns table(day int, qi int, answer text, tier int, n bigint, total bigint)
language plpgsql security definer set search_path = public as $$
begin
  if admin_status(p_key) <> 'ok' then return; end if;
  return query
    with t as (select p.day, p.qi, count(*) as c from plays p group by p.day, p.qi)
    select p.day, p.qi, p.answer, max(p.tier), count(*), t.c from plays p join t on t.day = p.day and t.qi = p.qi
    where p.answer is not null group by p.day, p.qi, p.answer, t.c order by p.day, p.qi, count(*) desc limit 8000;
end $$;

-- ---------- generated: what each achievement and shop item is worth ----------
-- BEGIN GENERATED (do not edit by hand: node make_sql.js)
insert into ach_values(id, pts) values
  ('hello', 10),
  ('crew', 20),
  ('sigint', 10),
  ('typo', 10),
  ('panic', 10),
  ('notfound', 20),
  ('cat', 10),
  ('pr', 20),
  ('aurora', 75),
  ('night', 20),
  ('stable', 20),
  ('aur', 40),
  ('src', 75),
  ('ml', 150),
  ('diver', 75),
  ('fast', 40),
  ('buzzer', 40),
  ('daily', 20),
  ('compile', 40),
  ('maint', 75),
  ('bedrock', 150),
  ('up3', 20),
  ('up7', 40),
  ('up14', 75),
  ('rolling', 20),
  ('lts', 75),
  ('archive', 20),
  ('core', 40),
  ('mantle', 75),
  ('clean', 20),
  ('nopre', 40),
  ('mixed', 75),
  ('twoml', 150),
  ('opener', 75),
  ('boss', 40),
  ('ten', 40),
  ('all', 150),
  ('up21', 150),
  ('tect', 150),
  ('weekend', 20),
  ('xmas', 20),
  ('newyear', 20),
  ('early', 20),
  ('img', 10),
  ('fb', 20),
  ('sunrise', 20),
  ('sunset', 20),
  ('rain', 10),
  ('blizzard', 40),
  ('fullmoon', 20),
  ('newmoon', 20),
  ('phases', 75),
  ('forecast', 150),
  ('tap', 10),
  ('sweat', 20),
  ('calm', 40),
  ('h1', 40),
  ('h2', 40),
  ('h3', 75),
  ('h4', 75),
  ('h5', 75),
  ('h6', 75),
  ('h7', 150),
  ('buy1', 10),
  ('own5', 20),
  ('own15', 40),
  ('hats', 75),
  ('dress', 20),
  ('hopper', 40),
  ('placed', 40),
  ('rdiv', 75),
  ('rkernel', 0),
  ('zoo', 40),
  ('spend', 40),
  ('look', 10),
  ('theme', 10),
  ('top', 75),
  ('slash', 40),
  ('sudorm', 75),
  ('vimq', 20),
  ('arch', 20),
  ('konami', 40),
  ('sl', 20),
  ('fetch', 20),
  ('fork', 75),
  ('sandwich', 20),
  ('exit', 10),
  ('honk', 20),
  ('sex', 20),
  ('rude', 10),
  ('reboot', 40),
  ('trophy', 40)
on conflict (id) do update set pts = excluded.pts;
insert into shop_items(id, cost) values
  ('hat_beanie', 75),
  ('hat_party', 100),
  ('hat_bunny', 125),
  ('hat_santa', 125),
  ('hat_chef', 140),
  ('hat_flowers', 160),
  ('hat_cowboy', 175),
  ('hat_graduation', 175),
  ('hat_propeller', 200),
  ('hat_viking', 225),
  ('hat_pirate', 250),
  ('hat_tophat', 250),
  ('hat_wizard', 325),
  ('hat_crown', 500),
  ('scarf_blue', 40),
  ('scarf_green', 40),
  ('scarf_yellow', 40),
  ('scarf_orange', 40),
  ('scarf_pink', 40),
  ('scarf_teal', 40),
  ('scarf_purple', 65),
  ('scarf_black', 65),
  ('scarf_sea', 100),
  ('scarf_tuxedo', 100),
  ('scarf_candy', 150),
  ('scarf_sunset', 190),
  ('scarf_rainbow', 275),
  ('skin_arctic', 100),
  ('skin_mint', 125),
  ('skin_rose', 125),
  ('skin_lavender', 125),
  ('skin_coral', 125),
  ('skin_lime', 125),
  ('skin_snow', 150),
  ('skin_shadow', 175),
  ('skin_midnight', 200),
  ('skin_ember', 225),
  ('skin_cyber', 275),
  ('skin_golden', 375),
  ('face_freckles', 60),
  ('face_mustache', 90),
  ('face_eyepatch', 100),
  ('face_sunglasses', 125),
  ('face_nerd', 130),
  ('face_goggles', 150),
  ('face_hearts', 150),
  ('face_glasses3d', 175),
  ('face_monocle', 190),
  ('face_headphones', 200),
  ('look_forest', 125),
  ('look_ocean', 125),
  ('look_sakura', 125),
  ('look_amber', 125),
  ('look_violet', 125),
  ('look_crimson', 125),
  ('look_lagoon', 125),
  ('look_slate', 125),
  ('look_gold', 200),
  ('look_terminal', 200),
  ('distro_ubuntu', 150),
  ('distro_debian', 150),
  ('distro_arch', 150),
  ('distro_fedora', 150),
  ('distro_mint', 150),
  ('distro_suse', 150),
  ('distro_manjaro', 150),
  ('distro_gentoo', 200),
  ('distro_nixos', 200),
  ('distro_kali', 200),
  ('pet_duck', 120),
  ('pet_chick', 120),
  ('pet_seal', 150),
  ('pet_cat', 150),
  ('pet_robot', 200)
on conflict (id) do update set cost = excluded.cost;
-- END GENERATED

-- ---------- ranked (v5.9) ----------
-- Rating comes only from the scores table, so there is nothing new to store. Every finished day compares you with everyone who
-- finished that day: beat most of them and you gain up to +25, trail most of them and you lose up to -25 (ties count as half).
-- Days nobody else played are worth 0. Rating starts at 1000 and is shown after 3 finished days. Today's change can still move
-- until the day ends, because more people keep finishing it.
create or replace function ranked_status(p_player uuid, p_mode text) returns jsonb
language sql stable security definer set search_path = public as $$
  with s as (
    select player, day, meters,
      (rank() over (partition by day order by meters) - 1 + (count(*) over (partition by day, meters) - 1) / 2.0)
        / greatest(count(*) over (partition by day) - 1, 1) as pct,
      count(*) over (partition by day) as n
    from scores where mode = case when p_mode = 'hard' then 'hard' else 'normal' end
  ),
  d as (select player, day, case when n < 2 then 0 else round((pct - 0.5) * 50)::int end as delta from s),
  r as (select player, count(*) as days, 1000 + sum(delta) as rating from d group by player),
  ranked as (select player, days, rating, rank() over (order by rating desc, days desc) as pos from r where days >= 3)
  select jsonb_build_object(
    'days', coalesce((select days from r where player = p_player), 0),
    'rating', (select rating from ranked where player = p_player),
    'pos', (select pos from ranked where player = p_player),
    'total', (select count(*) from ranked),
    'recent', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'delta', delta) order by day desc)
                        from (select day, delta from d where player = p_player order by day desc limit 7) x), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('pos', pos, 'rating', rating, 'days', days, 'me', player = p_player) order by pos, days desc)
                     from (select * from ranked order by pos, days desc limit 10) t), '[]'::jsonb)
  );
$$;

-- ---------- who can call what ----------
revoke execute on function wallet_json(uuid), admin_status(text), caller() from public, anon, authenticated;
grant execute on function
  submit_score(uuid,int,int,text), day_rank(int,int,text), overall_rank(uuid,text),
  submit_suggestion(int,text,text,uuid), submit_feedback(text,text,uuid),
  record_play(uuid,int,int,text,text,int), answer_share(int,int,text), ranked_status(uuid,text),
  wallet(uuid), claim_achievements(uuid,text[]), buy_item(uuid,text),
  admin_login(text), admin_feedback(text), admin_suggestions(text), admin_rarity(text)
to anon;
