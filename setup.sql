-- TuxDig database setup. Paste this whole file into Supabase > SQL Editor > Run.
-- Nobody can read or change the tables directly. The site can only call the functions below.

create table if not exists scores (
  player uuid not null,
  day int not null check (day between 0 and 1000),
  meters int not null check (meters between 0 and 700),
  created_at timestamptz not null default now(),
  primary key (player, day)
);
create table if not exists suggestions (
  id bigserial primary key,
  day int not null check (day between 0 and 1000),
  q text not null check (length(q) between 1 and 200),
  answer text not null check (length(answer) between 1 and 80),
  player uuid,
  created_at timestamptz not null default now()
);

alter table scores enable row level security;
alter table suggestions enable row level security;
revoke all on scores, suggestions from anon, authenticated;

-- Your own view of the suggestions: how many people suggested each answer.
create or replace view suggestion_summary with (security_invoker = true) as
  select q, lower(trim(answer)) as answer, count(*) as people, min(created_at) as first_seen
  from suggestions group by q, lower(trim(answer)) order by people desc, q;
revoke all on suggestion_summary from anon, authenticated;

create or replace function submit_score(p_player uuid, p_day int, p_meters int) returns void
language sql security definer set search_path = public as $$
  insert into scores(player, day, meters) values (p_player, p_day, p_meters) on conflict do nothing;
$$;

-- How many players finished this day, and how many scored more than p_meters.
create or replace function day_rank(p_day int, p_meters int) returns table(total bigint, better bigint)
language sql security definer set search_path = public as $$
  select count(*), count(*) filter (where meters > p_meters) from scores where day = p_day;
$$;

-- Same, over all days added up per player.
create or replace function overall_rank(p_player uuid) returns table(total bigint, better bigint)
language sql security definer set search_path = public as $$
  with t as (select player, sum(meters) as m from scores group by player),
       me as (select coalesce((select m from t where player = p_player), 0) as m)
  select (select count(*) from t), (select count(*) from t, me where t.m > me.m);
$$;

create or replace function submit_suggestion(p_day int, p_q text, p_answer text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is not null and (select count(*) from suggestions where player = p_player and created_at > now() - interval '1 hour') >= 60 then
    return; -- quietly ignore floods
  end if;
  insert into suggestions(day, q, answer, player) values (p_day, left(p_q, 200), left(trim(p_answer), 80), p_player);
end $$;

grant execute on function submit_score(uuid,int,int), day_rank(int,int), overall_rank(uuid), submit_suggestion(int,text,text,uuid) to anon;

-- Feedback box (added in v3.7). Run this part once more in the SQL Editor if you set the database up earlier.
create table if not exists feedback (
  id bigserial primary key,
  kind text not null check (kind in ('suggestion','bug','criticism','praise','other')),
  message text not null check (length(message) between 1 and 1000),
  player uuid,
  created_at timestamptz not null default now()
);
alter table feedback enable row level security;
revoke all on feedback from anon, authenticated;

create or replace function submit_feedback(p_kind text, p_msg text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('suggestion','bug','criticism','praise','other') or length(trim(p_msg)) = 0 then return; end if;
  if p_player is not null and (select count(*) from feedback where player = p_player and created_at > now() - interval '1 hour') >= 10 then
    return; -- quietly ignore floods
  end if;
  insert into feedback(kind, message, player) values (p_kind, left(trim(p_msg), 1000), p_player);
end $$;
grant execute on function submit_feedback(text,text,uuid) to anon;
-- To read what people wrote: Supabase > Table Editor > feedback.
