// POST { plan, phone }  ->  { ok: true }   Sends an M-Pesa STK push (Safaricom Daraja) to the phone.
// Deploy: supabase functions deploy mpesa-stk
// Secrets: MPESA_ENV (sandbox|production), MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY,
//          MPESA_CALLBACK_SECRET (any long random string), SITE_URL
import { admin, cors, json, PLANS, userFrom } from '../_shared/util.ts';

const base = () => (Deno.env.get('MPESA_ENV') === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  const user = await userFrom(req);
  if (!user) return json(req, { error: 'Sign in first.' }, 401);
  const { plan, phone } = await req.json().catch(() => ({}));
  const p = PLANS[plan];
  const msisdn = String(phone ?? '').replace(/\D/g, '').replace(/^0/, '254').replace(/^\+/, '');
  if (!p || !/^254(7|1)\d{8}$/.test(msisdn)) return json(req, { error: 'Enter a valid Safaricom number, e.g. 0712345678.' }, 400);

  const auth = await (await fetch(`${base()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: 'Basic ' + btoa(`${Deno.env.get('MPESA_CONSUMER_KEY')}:${Deno.env.get('MPESA_CONSUMER_SECRET')}`) },
  })).json();

  const ts = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const short = Deno.env.get('MPESA_SHORTCODE')!;
  const password = btoa(short + Deno.env.get('MPESA_PASSKEY') + ts);
  const callback = `${Deno.env.get('SUPABASE_URL')}/functions/v1/mpesa-callback?t=${Deno.env.get('MPESA_CALLBACK_SECRET')}`;

  const res = await (await fetch(`${base()}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      BusinessShortCode: short, Password: password, Timestamp: ts,
      TransactionType: 'CustomerPayBillOnline', Amount: p.kes, PartyA: msisdn, PartyB: short,
      PhoneNumber: msisdn, CallBackURL: callback, AccountReference: 'Reelwish', TransactionDesc: p.label,
    }),
  })).json();
  if (res.ResponseCode !== '0') return json(req, { error: res.errorMessage ?? res.ResponseDescription ?? 'M-Pesa request failed' }, 502);

  await admin().from('payments').insert({ user_id: user.id, provider: 'mpesa', reference: res.CheckoutRequestID, plan, amount_kes: p.kes });
  return json(req, { ok: true });
});
