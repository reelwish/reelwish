-- Reelwish social layer: likes, comments, reposts, bookmarks, streaks. Apply after schema.sql.
alter table public.challenges add column likes int not null default 0, add column comments int not null default 0, add column reposts int not null default 0;

create table public.likes (challenge_id uuid references public.challenges(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, created_at timestamptz default now(), primary key (challenge_id, user_id));
create table public.reposts (challenge_id uuid references public.challenges(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, created_at timestamptz default now(), primary key (challenge_id, user_id));
create table public.bookmarks (challenge_id uuid references public.challenges(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, created_at timestamptz default now(), primary key (challenge_id, user_id));
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 280 and body !~ '[<>]'),
  created_at timestamptz not null default now()
);
create index on public.comments (challenge_id, created_at desc);
create index on public.likes (user_id); create index on public.bookmarks (user_id, created_at desc); create index on public.reposts (user_id);
alter table public.likes enable row level security; alter table public.reposts enable row level security; alter table public.bookmarks enable row level security; alter table public.comments enable row level security;

create policy "own likes read" on public.likes for select using (user_id = auth.uid());
create policy "like" on public.likes for insert with check (user_id = auth.uid() and exists (select 1 from public.challenges c where c.id = challenge_id and c.status = 'live'));
create policy "unlike" on public.likes for delete using (user_id = auth.uid());
create policy "own reposts read" on public.reposts for select using (user_id = auth.uid());
create policy "repost" on public.reposts for insert with check (user_id = auth.uid() and exists (select 1 from public.challenges c where c.id = challenge_id and c.status = 'live'));
create policy "unrepost" on public.reposts for delete using (user_id = auth.uid());
create policy "own bookmarks" on public.bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "read comments on live" on public.comments for select using (exists (select 1 from public.challenges c where c.id = challenge_id and c.status = 'live'));
create policy "comment" on public.comments for insert with check (user_id = auth.uid() and public.can_publish() and exists (select 1 from public.challenges c where c.id = challenge_id and c.status = 'live'));
create policy "delete own or on own challenge" on public.comments for delete using (user_id = auth.uid() or exists (select 1 from public.challenges c where c.id = challenge_id and c.owner = auth.uid()));

-- counters kept by triggers (clients cannot update challenges directly)
create function public.bump_counter() returns trigger language plpgsql security definer set search_path = public as $$
declare d int := case tg_op when 'INSERT' then 1 else -1 end; cid uuid := coalesce(new.challenge_id, old.challenge_id);
begin
  if tg_table_name = 'likes' then update challenges set likes = greatest(likes + d, 0) where id = cid;
  elsif tg_table_name = 'reposts' then update challenges set reposts = greatest(reposts + d, 0) where id = cid;
  elsif tg_table_name = 'comments' then update challenges set comments = greatest(comments + d, 0) where id = cid; end if;
  return null;
end $$;
revoke execute on function public.bump_counter() from public, anon, authenticated;
create trigger likes_n after insert or delete on public.likes for each row execute function public.bump_counter();
create trigger reposts_n after insert or delete on public.reposts for each row execute function public.bump_counter();
create trigger comments_n after insert or delete on public.comments for each row execute function public.bump_counter();

create function public.limit_comments() returns trigger language plpgsql set search_path = public as $$
begin
  if (select count(*) from public.comments where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then raise exception 'Comment limit reached'; end if;
  return new;
end $$;
create trigger comments_limit before insert on public.comments for each row execute function public.limit_comments();

-- feed with counts and the caller's own flags
drop function public.get_feed(text,int,int);
create function public.get_feed(p_sort text default 'trending', p_limit int default 30, p_offset int default 0)
returns table (id uuid, title text, questions jsonb, owner uuid, handle text, plays int, likes int, comments int, reposts int, liked boolean, saved boolean, created_at timestamptz, score double precision)
language sql stable security definer set search_path = public as $$
  select c.id, c.title, c.questions, c.owner, p.handle, c.plays, c.likes, c.comments, c.reposts,
         exists (select 1 from likes l where l.challenge_id = c.id and l.user_id = auth.uid()),
         exists (select 1 from bookmarks b where b.challenge_id = c.id and b.user_id = auth.uid()),
         c.created_at,
         ((coalesce((select count(*) from plays x where x.challenge_id = c.id and x.created_at > now() - interval '7 days'),0) + 1 + c.likes * 3 + c.comments * 4 + c.reposts * 5)
         / power(extract(epoch from now() - c.created_at)/86400.0 + 2, 1.3))::double precision as score
  from challenges c left join profiles p on p.id = c.owner
  where c.status = 'live' and not exists (select 1 from blocks b where b.blocker = auth.uid() and b.blocked = c.owner)
  order by case when p_sort = 'new' then extract(epoch from c.created_at) else 0 end desc, score desc
  limit least(p_limit, 50) offset greatest(p_offset, 0);
$$;
grant execute on function public.get_feed(text,int,int) to anon, authenticated;

-- one challenge with counts + flags
create function public.challenge_stats(cid uuid)
returns table (likes int, comments int, reposts int, plays int, liked boolean, saved boolean, reposted boolean)
language sql stable security definer set search_path = public as $$
  select c.likes, c.comments, c.reposts, c.plays,
    exists (select 1 from likes l where l.challenge_id = c.id and l.user_id = auth.uid()),
    exists (select 1 from bookmarks b where b.challenge_id = c.id and b.user_id = auth.uid()),
    exists (select 1 from reposts r where r.challenge_id = c.id and r.user_id = auth.uid())
  from challenges c where c.id = cid and c.status = 'live';
$$;
grant execute on function public.challenge_stats(uuid) to anon, authenticated;

create function public.get_comments(cid uuid, p_limit int default 30, p_offset int default 0)
returns table (id uuid, user_id uuid, handle text, body text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.id, m.user_id, p.handle, m.body, m.created_at from comments m left join profiles p on p.id = m.user_id
  where m.challenge_id = cid and exists (select 1 from challenges c where c.id = cid and c.status = 'live')
    and not exists (select 1 from blocks b where b.blocker = auth.uid() and b.blocked = m.user_id)
  order by m.created_at desc limit least(p_limit, 50) offset greatest(p_offset, 0);
$$;
grant execute on function public.get_comments(uuid,int,int) to anon, authenticated;

-- saved + reposted lists for the signed-in user
create function public.my_collection(p_kind text) returns table (id uuid, title text, questions jsonb, owner uuid, handle text, plays int, likes int, comments int, reposts int, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.title, c.questions, c.owner, p.handle, c.plays, c.likes, c.comments, c.reposts, c.created_at
  from challenges c left join profiles p on p.id = c.owner
  join (select challenge_id, created_at from bookmarks where user_id = auth.uid() and p_kind = 'saved'
        union all select challenge_id, created_at from reposts where user_id = auth.uid() and p_kind = 'reposts'
        union all select challenge_id, created_at from likes where user_id = auth.uid() and p_kind = 'liked') x on x.challenge_id = c.id
  where c.status = 'live' order by x.created_at desc limit 50;
$$;
revoke execute on function public.my_collection(text) from public, anon; grant execute on function public.my_collection(text) to authenticated;

-- streaks: one counted day per local calendar day
create table public.streaks (user_id uuid primary key references auth.users(id) on delete cascade, cur int not null default 0, best int not null default 0, last_day date, total int not null default 0);
alter table public.streaks enable row level security;
create policy "own streak" on public.streaks for select using (user_id = auth.uid());
create function public.touch_streak(p_day date) returns table (cur int, best int, total int, is_new boolean)
language plpgsql security definer set search_path = public as $$
declare s streaks; isnew boolean := false;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_day not between (current_date - 1) and (current_date + 1) then p_day := current_date; end if;
  insert into streaks (user_id) values (auth.uid()) on conflict do nothing;
  select * into s from streaks where user_id = auth.uid() for update;
  if s.last_day is null or p_day > s.last_day then
    isnew := true;
    s.cur := case when s.last_day = p_day - 1 then s.cur + 1 else 1 end;
    s.best := greatest(s.best, s.cur); s.total := s.total + 1; s.last_day := p_day;
    update streaks set cur = s.cur, best = s.best, total = s.total, last_day = s.last_day where user_id = auth.uid();
  end if;
  return query select s.cur, s.best, s.total, isnew;
end $$;
revoke execute on function public.touch_streak(date) from public, anon; grant execute on function public.touch_streak(date) to authenticated;
-- read streak without counting a day (resets to 0 on the client if a day was missed)
create function public.my_streak() returns table (cur int, best int, total int, last_day date)
language sql stable security definer set search_path = public as $$ select cur, best, total, last_day from streaks where user_id = auth.uid(); $$;
revoke execute on function public.my_streak() from public, anon; grant execute on function public.my_streak() to authenticated;

-- ===== answer suggestions (answers surface only once 3 different people gave them) =====
create table if not exists public.answer_votes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  challenge text not null check (char_length(challenge) between 3 and 40 and challenge !~ '[<>]'),
  q smallint not null check (q between 0 and 4),
  answer text not null check (char_length(answer) between 1 and 30 and answer !~ '[<>]'),
  created_at timestamptz not null default now(),
  primary key (user_id, challenge, q, answer)
);
alter table public.answer_votes enable row level security;
-- functions submit_answers(p_challenge text, p_answers text[]) and top_answers(p_challenge text, p_q int) are applied live (migration answer_suggestions)

-- ===== circle (applied as migration circle_activity) =====
-- profiles.is_staff / share_activity / invited_by; table challenge_done (answers shared with a person's circle only);
-- functions circle_of (internal), record_done, circle_activity, circle_answers, claim_invite; get_feed now ranks the circle higher
-- and returns cover_url + rel; get_feed('following') returns only the circle. Staff are marked by SQL:  update profiles set is_staff = true where handle = '...';

-- ===== free day (applied as migration trial_start) =====
-- profiles.trial_started_at (not client-writable) + start_trial(p_at): sets it once, clamped to the last 90 days, returns the stored value.

-- share_links migration (applied): profiles.share_code (short random referral code, not client-writable), my_share_code(),
-- claim_invite_code(text), share_meta(text) (public title/creator/cover for link previews; creator hidden for under-18).
