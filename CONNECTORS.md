# Connectors & services Reelwish needs

Legend: **MUST** = app features don't work without it. **SHOULD** = launch quality. **LATER** = optional.

| # | Service | Used for | Priority | Claude connector available? | Where it plugs in |
|---|---------|----------|----------|-----------------------------|-------------------|
| 1 | **GitHub** (+ Pages) | Hosting, auto-deploy, version-stamped service worker | MUST | Use `git` / `gh` (already configured in the workflow) | `.github/workflows/pages.yml` |
| 2 | **Supabase** | Accounts (email, phone, Google), database, RLS, edge functions | MUST | Yes: "Supabase" in the connector directory | `config.js` (`supabaseUrl`, `supabaseAnonKey`), `backend/supabase/schema.sql`, `backend/supabase/functions/*` |
| 3 | **Paystack** | Plus subscriptions: cards + M-Pesa (Kenya) | MUST (or #4) | Not in the directory. Wired through edge functions | `create-checkout`, `paystack-webhook` |
| 4 | **Safaricom Daraja (M-Pesa)** | Direct M-Pesa STK push, lower fees, no card | Alternative to #3 | Not in the directory | `mpesa-stk`, `mpesa-callback`, `paymentProvider:'mpesa'` |
| 5 | **SMS provider for phone sign-in** (Twilio / MessageBird / Vonage via Supabase Auth) | Phone OTP login | SHOULD (email + Google work without it) | Not in the directory | Supabase Dashboard → Auth → Providers → Phone |
| 6 | **Google Cloud OAuth client** | "Continue with Google" | SHOULD | Not in the directory | Supabase Dashboard → Auth → Providers → Google |
| 7 | **Email sender (SMTP: Resend / Brevo / Postmark)** | Reliable sign-in emails (Supabase's built-in sender is rate-limited) | SHOULD | Not in the directory | Supabase → Auth → SMTP settings |
| 8 | **PostHog** | Usage analytics (exports, shares, templates) | SHOULD | Yes: "PostHog" | `config.js` → `posthogKey` |
| 9 | **Sentry** | Error tracking | SHOULD | Yes: "Sentry" | `config.js` → `sentryLoaderUrl` |
| 10 | **Custom domain + DNS** (Cloudflare or your registrar) | `reelwish.app`-style URL, needed for good deep links and store listings | SHOULD | "Cloudflare Developer Platform" exists | GitHub Pages custom domain |
| 11 | **Stripe** | Card payments outside Kenya | LATER | Yes: "Stripe" (note: Stripe doesn't onboard Kenyan merchants directly) | Would be a new edge function like `create-checkout` |
| 12 | **ffmpeg.wasm or a render server** | Guaranteed MP4 export on older browsers | LATER | n/a | See README "Known limits" |

## Connection status (29 Nov 2026)
| Service | Status |
|---|---|
| Supabase | Connected. Project `reelwish` created, schema applied, `delete-account` deployed, keys in `config.js` |
| PostHog | Connected. EU project key in `config.js` |
| Sentry | Connected. Project `reelwish-web` created, loader URL in `config.js` |
| GitHub | Not connected. Use `push.sh`, then set Pages source to GitHub Actions |
| Paystack / Daraja | Not connected. Needs your merchant account keys (secrets, never in the repo) |
| Google OAuth, SMS provider, SMTP | Not connected. Dashboard steps in `backend/README.md` |
