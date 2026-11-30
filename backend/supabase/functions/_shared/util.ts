import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const PLANS: Record<string, { kes: number; label: string }> = {
  m: { kes: 250, label: 'Reelwish Plus (monthly)' },
  y: { kes: 1500, label: 'Reelwish Plus (yearly)' },
};

const allowed = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
export const cors = (req: Request) => ({
  'Access-Control-Allow-Origin': allowed && req.headers.get('origin') === allowed ? allowed : (allowed || '*'),
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
});
export const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

export async function userFrom(req: Request) {
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error ? null : data.user;
}
