// Safaricom calls this when the customer enters (or cancels) their PIN. Deploy WITHOUT jwt check:
//   supabase functions deploy mpesa-callback --no-verify-jwt
// Callbacks are not signed, so we require our secret token in the URL AND a matching pending CheckoutRequestID.
import { admin } from '../_shared/util.ts';

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (url.searchParams.get('t') !== Deno.env.get('MPESA_CALLBACK_SECRET')) return new Response('forbidden', { status: 403 });
  const cb = (await req.json().catch(() => ({})))?.Body?.stkCallback;
  if (!cb) return new Response('bad', { status: 400 });

  const db = admin();
  const { data: pay } = await db.from('payments').select('*').eq('reference', cb.CheckoutRequestID).eq('provider', 'mpesa').maybeSingle();
  const ok = { ResultCode: 0, ResultDesc: 'Accepted' };
  if (!pay || pay.status !== 'pending') return Response.json(ok);

  if (cb.ResultCode !== 0) { await db.from('payments').update({ status: 'failed' }).eq('id', pay.id); return Response.json(ok); }
  const amount = cb.CallbackMetadata?.Item?.find((i: { Name: string }) => i.Name === 'Amount')?.Value;
  if (Number(amount) < pay.amount_kes) { await db.from('payments').update({ status: 'failed' }).eq('id', pay.id); return Response.json(ok); }

  await db.from('payments').update({ status: 'paid' }).eq('id', pay.id);
  await db.rpc('grant_plus', { p_user: pay.user_id, p_plan: pay.plan });
  return Response.json(ok);
});
