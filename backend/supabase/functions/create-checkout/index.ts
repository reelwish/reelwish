// POST { plan: 'm' | 'y' }  ->  { url }   (Paystack hosted checkout: card + M-Pesa)
// Deploy: supabase functions deploy create-checkout
// Secrets: PAYSTACK_SECRET_KEY, SITE_URL
import { admin, cors, json, PLANS, userFrom } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  const user = await userFrom(req);
  if (!user || !user.email) return json(req, { error: 'Sign in with an email address first.' }, 401);
  const { plan } = await req.json().catch(() => ({}));
  const p = PLANS[plan];
  if (!p) return json(req, { error: 'Unknown plan' }, 400);

  const reference = `rw_${crypto.randomUUID().replace(/-/g, '')}`;
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: user.email,
      amount: p.kes * 100,                 // Paystack uses the smallest unit (cents)
      currency: 'KES',
      reference,
      channels: ['card', 'mobile_money'],  // mobile_money = M-Pesa in Kenya
      callback_url: `${Deno.env.get('SITE_URL')}?paid=1`,
      metadata: { user_id: user.id, plan },
    }),
  });
  const out = await res.json();
  if (!out.status) return json(req, { error: out.message ?? 'Could not start checkout' }, 502);

  await admin().from('payments').insert({ user_id: user.id, provider: 'paystack', reference, plan, amount_kes: p.kes });
  return json(req, { url: out.data.authorization_url });
});
