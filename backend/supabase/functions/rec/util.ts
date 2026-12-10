import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const allowed = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
export const cors = (req: Request) => ({
  'Access-Control-Allow-Origin': allowed && req.headers.get('origin') === allowed ? allowed : (allowed || '*'),
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
});
export const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
