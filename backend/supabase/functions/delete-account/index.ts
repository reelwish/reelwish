// POST -> deletes the signed-in user and (by ON DELETE CASCADE) all their rows. Deploy: supabase functions deploy delete-account
import { admin, cors, json, userFrom } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  const user = await userFrom(req);
  if (!user) return json(req, { error: 'Not signed in' }, 401);
  const { error } = await admin().auth.admin.deleteUser(user.id);
  return error ? json(req, { error: error.message }, 500) : json(req, { ok: true });
});
