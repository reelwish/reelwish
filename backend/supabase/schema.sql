-- Reelwish database schema for Supabase (Postgres). Run once in the SQL editor, or as a migration.
-- Every table has Row Level Security ON. Clients can only do what the policies below allow.

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique check (handle ~ '^[A-Za-z0-9_ .-]{2,20}$'),
  plus_until timestamptz,                       -- set ONLY by payment webhooks (service role)
  is_minor boolean not null default false,
  parent_consent boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);
-- clients may change ONLY their handle (never plus_until / minor flags)
revoke update on public.profiles from authenticated, anon;
grant update (handle) on public.profiles to authenticated;

-- (no public_profiles view: handles are exposed only through get_feed(), avoiding a SECURITY DEFINER view)

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, handle, is_minor, parent_consent)
  values (new.id,
          'user' || substr(replace(new.id::text,'-',''),1,8),
          coalesce((new.raw_user_meta_data->>'is_minor')::boolean,false),
          coalesce((new.raw_user_meta_data->>'parent_consent')::boolean,false));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- synced personal data ----------
create table public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
create policy "own data" on public.user_data for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- community challenges ----------
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 40 and title !~ '[<>]'),
  questions jsonb not null check (jsonb_typeof(questions)='array' and jsonb_array_length(questions)=5 and questions::text !~ '[<>]'),
  status text not null default 'live' check (status in ('live','hidden','removed')),
  plays integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.challenges (status, created_at desc);
alter table public.challenges enable row level security;

create function public.can_publish() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and (not p.is_minor or p.parent_consent));
$$;

create policy "read live or own" on public.challenges for select using (status = 'live' or owner = auth.uid());
create policy "publish own" on public.challenges for insert with check (owner = auth.uid() and status = 'live' and public.can_publish());
create policy "delete own" on public.challenges for delete using (owner = auth.uid());
-- no update policy on purpose: status/plays can only change through the functions below

-- limit publishing to 20 challenges per user per day
create function public.limit_publish() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.challenges where owner = new.owner and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Daily publish limit reached';
  end if;
  return new;
end $$;
create trigger challenges_limit before insert on public.challenges for each row execute function public.limit_publish();

create table public.plays (challenge_id uuid references public.challenges(id) on delete cascade, user_id uuid, created_at timestamptz not null default now());
create index on public.plays (challenge_id, created_at);
alter table public.plays enable row level security;      -- no policies: only security-definer functions touch it

create function public.bump_play(cid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  -- one counted play per signed-in user per challenge per day (anonymous plays are not counted, to resist spam)
  if auth.uid() is null then return; end if;
  if exists (select 1 from plays where challenge_id = cid and user_id = auth.uid() and created_at > now() - interval '1 day') then return; end if;
  insert into plays (challenge_id, user_id) values (cid, auth.uid());
  update challenges set plays = plays + 1 where id = cid and status = 'live';
end $$;

-- ---------- follows, blocks, reports ----------
create table public.follows (follower uuid references auth.users(id) on delete cascade, followee uuid references auth.users(id) on delete cascade, created_at timestamptz default now(), primary key (follower, followee), check (follower <> followee));
alter table public.follows enable row level security;
create policy "see own follow rows" on public.follows for select using (auth.uid() in (follower, followee));
create policy "follow" on public.follows for insert with check (follower = auth.uid());
create policy "unfollow" on public.follows for delete using (follower = auth.uid());

create table public.blocks (blocker uuid references auth.users(id) on delete cascade, blocked uuid references auth.users(id) on delete cascade, primary key (blocker, blocked), check (blocker <> blocked));
alter table public.blocks enable row level security;
create policy "own blocks" on public.blocks for all using (blocker = auth.uid()) with check (blocker = auth.uid());

create table public.reports (
  id bigint generated always as identity primary key,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  reporter uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('hateful','sexual','violent','spam','privacy','other')),
  created_at timestamptz not null default now(),
  unique (challenge_id, reporter)
);
alter table public.reports enable row level security;
create policy "report" on public.reports for insert with check (reporter = auth.uid());
-- reports are readable only by admins using the service role / dashboard

-- auto-hide a challenge once 3 different people report it; an admin reviews it in the dashboard
create function public.auto_hide() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from reports where challenge_id = new.challenge_id) >= 3 then
    update challenges set status = 'hidden' where id = new.challenge_id and status = 'live';
  end if;
  return new;
end $$;
create trigger reports_auto_hide after insert on public.reports for each row execute function public.auto_hide();

-- ---------- feed + trending ----------
-- sort: 'trending' (plays in the last 7 days, newer is boosted) or 'new'. Hides challenges by creators the caller blocked.
create function public.get_feed(p_sort text default 'trending', p_limit int default 30, p_offset int default 0)
returns table (id uuid, title text, questions jsonb, owner uuid, handle text, plays int, created_at timestamptz, score double precision)
language sql stable security definer set search_path = public as $$
  select c.id, c.title, c.questions, c.owner, p.handle, c.plays, c.created_at,
         (coalesce((select count(*) from plays x where x.challenge_id = c.id and x.created_at > now() - interval '7 days'),0) + 1)
         / power(extract(epoch from now() - c.created_at)/86400.0 + 2, 1.3) as score
  from challenges c
  left join profiles p on p.id = c.owner
  where c.status = 'live'
    and not exists (select 1 from blocks b where b.blocker = auth.uid() and b.blocked = c.owner)
  order by case when p_sort = 'new' then extract(epoch from c.created_at) else 0 end desc,
           score desc
  limit least(p_limit, 50) offset greatest(p_offset, 0);
$$;
grant execute on function public.get_feed(text,int,int) to anon, authenticated;

create function public.follow_counts(uid uuid) returns table (followers bigint, following bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) from follows where followee = uid), (select count(*) from follows where follower = uid);
$$;
grant execute on function public.follow_counts(uuid) to anon, authenticated;

-- ---------- payments (server only) ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('paystack','mpesa')),
  reference text unique not null,           -- Paystack reference, or M-Pesa CheckoutRequestID
  plan text not null check (plan in ('m','y')),
  amount_kes integer not null,
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
create policy "see own payments" on public.payments for select using (user_id = auth.uid());
-- no insert/update policies: only Edge Functions (service role) write payments

-- Extend Plus. Called only by Edge Functions with the service role.
create function public.grant_plus(p_user uuid, p_plan text) returns timestamptz language plpgsql security definer set search_path = public as $$
declare base timestamptz; newend timestamptz;
begin
  select greatest(coalesce(plus_until, now()), now()) into base from profiles where id = p_user;
  newend := base + case p_plan when 'y' then interval '366 days' else interval '31 days' end;
  update profiles set plus_until = newend where id = p_user;
  return newend;
end $$;
revoke all on function public.grant_plus(uuid,text) from public, anon, authenticated;

-- hardening applied after the first advisor run
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.auto_hide() from public, anon, authenticated;
revoke execute on function public.can_publish() from public, anon;
revoke execute on function public.bump_play(uuid) from public, anon;
grant execute on function public.bump_play(uuid) to authenticated;
