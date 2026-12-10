-- Recommendation engine schema (applied as migrations enable_net_cron + recommendation_engine).
-- Tables are service-role only: RLS on, no policies. The `rec` edge function is the sole reader/writer.
create extension if not exists pg_net;
create extension if not exists pg_cron;
create table if not exists rec_chart(provider text, scope text, kind text, items jsonb, fetched_at timestamptz default now(), primary key(provider,scope,kind));
create table if not exists rec_entity(key text primary key, kind text, name text, origin_country text, mbid text, source text, locked boolean default false, checked_at timestamptz);
create table if not exists rec_intent(id text primary key, pattern text, intent text, category text, active boolean default true);
create table if not exists rec_editorial(id bigserial primary key, intent text, country text default '*', text text, tags text[], active boolean default true);
create table if not exists rec_cache(key text primary key, payload jsonb, fetched_at timestamptz default now());
alter table rec_chart enable row level security; alter table rec_entity enable row level security;
alter table rec_intent enable row level security; alter table rec_editorial enable row level security; alter table rec_cache enable row level security;
-- Manual origin overrides (locked rows are never overwritten by MusicBrainz enrichment):
-- insert into rec_entity(key,kind,name,origin_country,source,locked,checked_at) values ('artist:bien','artist','Bien','KE','manual',true,now());
-- Schedule (replace URL): select cron.schedule('rec-tick','*/5 * * * *',$$select net.http_post(url:='https://<project>.supabase.co/functions/v1/rec',headers:='{"Content-Type":"application/json"}'::jsonb,body:='{"op":"tick"}'::jsonb)$$);
