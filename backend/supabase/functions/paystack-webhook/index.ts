// Paystack calls this after a payment. Deploy WITHOUT jwt check:
//   supabase functions deploy paystack-webhook --no-verify-jwt
// Then set the webhook URL in Paystack dashboard (Settings > API Keys & Webhooks) to
//   https://<project>.supabase.co/functions/v1/paystack-webhook
// Secrets: PAYSTACK_SECRET_KEY
import { admin } from '../_shared/util.ts';

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

Deno.serve(async (req) => {
  const raw = await req.text();
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY')!;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const sig = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)));
  if (sig !== req.headers.get('x-paystack-signature')) return new Response('bad signature', { status: 401 });

  const evt = JSON.parse(raw);
  if (evt.event !== 'charge.success') return new Response('ignored');
  const reference: string = evt.data.reference;

  // Never trust the webhook body alone: confirm with Paystack.
  const v = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json();
  if (!v.status || v.data.status !== 'success') return new Response('not paid');

  const db = admin();
  const { data: pay } = await db.from('payments').select('*').eq('reference', reference).maybeSingle();
  if (!pay || pay.status === 'paid') return new Response('ok');            // unknown or already processed (idempotent)
  if (v.data.currency !== 'KES' || v.data.amount < pay.amount_kes * 100) { await db.from('payments').update({ status: 'failed' }).eq('id', pay.id); return new Response('amount mismatch'); }

  await db.from('payments').update({ status: 'paid' }).eq('id', pay.id);
  await db.rpc('grant_plus', { p_user: pay.user_id, p_plan: pay.plan });
  return new Response('ok');
});
