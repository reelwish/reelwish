// Reelwish runtime config. Everything here is PUBLIC (it ships to the browser).
// NEVER put secret keys here (Supabase service_role, Paystack secret, M-Pesa secrets, Stripe secret...).
// Secrets live only in Supabase Edge Function secrets (see backend/README.md).
window.RW_CONFIG = {
  siteUrl: '__SITE_URL__',            // stamped by the deploy workflow, e.g. https://you.github.io/reelwish/
  supabaseUrl: 'https://tpaowtdgcefxbnretsle.supabase.co',                    // https://xxxx.supabase.co   (leave empty = app runs fully local, like before)
  supabaseAnonKey: 'sb_publishable_W3tNjrADHC0lwSm3qvqpUA_pP8PhJnf',                // public anon key
  posthogKey: 'phc_D7xkZ3umegQ6HAbAsdfwMGuDvARQfo28yTNwptd9EvuA',                     // PostHog project API key (phc_...). Empty = no analytics
  posthogHost: 'https://eu.i.posthog.com',
  sentryLoaderUrl: 'https://js.sentry-cdn.com/b557057dbd1a69a04042ee5af2ca8ca0.min.js',                // Sentry "Loader Script" URL: https://js.sentry-cdn.com/<key>.min.js. Empty = no error tracking
  demoUnlock: false,                  // keep false: no free premium bypass
  paymentProvider: 'paystack',        // 'paystack' (card + M-Pesa) or 'mpesa' (Daraja STK push)
  paymentsLive: false,                // flip to true after Paystack/M-Pesa edge functions + secrets are set up
  storeLinks: { android: '', ios: '' }, // optional: Play Store / App Store URLs once you publish native wrappers
  supportEmail: '',                   // optional: shown as the Contact/Report mailto. Empty = in-app feedback form
  googleAuth: false,                  // true once Google OAuth is enabled in Supabase (shows the Google button)
  phoneAuth: false,                   // true once an SMS provider is set up (shows the Phone option)
  minAge: 13
};
