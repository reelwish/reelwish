# Reelwish backend (Supabase)

## Status (already done through the connectors)
- Supabase project **reelwish** (`tpaowtdgcefxbnretsle`, eu-west-1): schema + RLS applied, security advisor clean except intended public RPCs (`get_feed`, `follow_counts`).
- Edge function **delete-account** deployed. Payment functions are NOT deployed yet (they need your Paystack/M-Pesa secrets).
- PostHog (EU) key and Sentry project `reelwish-web` are already in `config.js`.

## Still to do by hand (dashboard only, cannot be done through connectors)
1. **Auth → URL Configuration**: set *Site URL* to your deployed app URL and add it under *Redirect URLs*. Until then, email links point at localhost.
2. **Auth → Email Templates → Magic Link**: include the code, e.g. `Your Reelwish code is {{ .Token }}`  (or tap {{ .ConfirmationURL }}). The new sign-in page asks users to type this code.
3. **Auth → SMTP**: add a real sender (Resend/Brevo). The built-in sender allows only a handful of emails per hour.
4. **Auth → Providers**: enable Google (OAuth client) and Phone (SMS provider) if you want them. The page shows friendly errors until then.
5. **Payments**: follow section 3 below, then set `paymentsLive: true` and `demoUnlock: false` in `config.js`.

---
Nothing here is deployed automatically. Do these once.

## 1. Create the project
1. Create a Supabase project. Note the **Project URL** and **anon (public) key** (Settings → API).
2. SQL editor → paste `supabase/schema.sql` → Run. Check every table shows "RLS enabled".

## 2. Auth
Auth → Providers:
- **Email**: on. Auth → Email Templates → "Magic Link": include the code so users can type it too: `Your Reelwish code: {{ .Token }}  or tap: {{ .ConfirmationURL }}`. Set up custom SMTP (Resend/Brevo) before launch.
- **Google**: add a Google OAuth client ID/secret.
- **Phone**: needs an SMS provider (Twilio, MessageBird or Vonage).
- Auth → URL Configuration: Site URL = your GitHub Pages / custom domain URL, and add it to Redirect URLs.

## 3. Edge functions (payments + delete account)
```bash
npm i -g supabase && supabase login && supabase link --project-ref YOUR_REF
cd backend
supabase secrets set SITE_URL=https://YOU.github.io/reelwish/ \
  PAYSTACK_SECRET_KEY=sk_live_xxx \
  MPESA_ENV=sandbox MPESA_CONSUMER_KEY=... MPESA_CONSUMER_SECRET=... MPESA_SHORTCODE=174379 MPESA_PASSKEY=... MPESA_CALLBACK_SECRET=$(openssl rand -hex 24)
supabase functions deploy create-checkout
supabase functions deploy delete-account
supabase functions deploy paystack-webhook --no-verify-jwt
supabase functions deploy mpesa-stk
supabase functions deploy mpesa-callback --no-verify-jwt
```
Only deploy the provider you use. In Paystack → Settings → API Keys & Webhooks, set the webhook URL to `https://YOUR_REF.supabase.co/functions/v1/paystack-webhook`.

## 4. Point the app at it
GitHub repo → Settings → Secrets and variables → Actions → **Variables**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `POSTHOG_KEY`, `SENTRY_LOADER_URL`, and `DEMO_UNLOCK=false`. (These are public values, not secrets.) Push to `main` and the workflow stamps them into `config.js`.

## 5. Moderation
Reports land in `public.reports`. A challenge with 3 reports is auto-hidden (`status='hidden'`). Review in the Supabase table editor and set `status` to `live` or `removed`.

## Never put these in the front end or the repo
`service_role` key, `PAYSTACK_SECRET_KEY`, M-Pesa secrets. They only live in Supabase function secrets.

## Recommendation engine (`rec` edge function)

Answer suggestions are produced by `backend/supabase/functions/rec` (deployed with `verify_jwt = false` so guests get suggestions too).

| Source | What it gives | Terms / notes |
|---|---|---|
| Apple Music charts (`rss.marketingtools.apple.com`) | Official "most played" songs and albums per country (18 storefronts). Artists and the **global** chart are derived from these. | Public feed, shown with attribution ("Apple Music"). No artwork or audio is used. |
| Apple iTunes Search / Lookup | Search, verified song / artist / album records, release dates, artist top songs (personalisation). | Public API, cached up to 24 h to stay inside the rate limit. Only search terms are sent, never user identity. |
| MusicBrainz (CC0 core data) | Artist country of origin, so "Kenyan artists" are really from Kenya. | Max 1 request/second with a descriptive User-Agent. Wrong or missing rows can be fixed by hand: set `rec_entity.origin_country` and `locked = true`. |
| `rec_editorial` table | Curated ideas for non-music questions (food, places, goals, ...), per country. | Edit rows in Supabase, no deploy needed. Always labelled "Editorial". |
| `answer_votes` | Anonymous community answers, shown only when 3+ different people gave the same answer. | Opt-out in the app. |

Scheduling: `pg_cron` job `rec-tick` calls the function every 5 minutes. Each tick is throttled (charts refresh when older than 6 h, artist verification runs in small batches), so a public caller cannot make the server hammer providers.
If a provider is down the engine serves the last stored snapshot (the UI shows how old it is); if nothing is stored the app falls back to the built-in quick ideas and manual entry.

**Not integrated, on purpose**
- **Spotify**: no public charts API, and its developer terms restrict how its data may be stored and used for recommendation features. It needs per-app credentials; add an adapter in `providers.ts` only after reviewing the current Developer Terms.
- **YouTube Music**: there is no public charts API and scraping its charts breaks its terms. The YouTube Data API (`videos.list?chart=mostPopular`) returns video titles, not verified song / artist pairs, so it is not used.
- **Chartmetric**: a paid commercial licence is required. The `providers.ts` structure (one function per provider that returns ranked items) is where it would plug in once you hold a licence.
