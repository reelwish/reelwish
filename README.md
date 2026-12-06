# Reelwish

**Create. Share. Trend.**

Reelwish is a mobile-first video challenge app. Pick a challenge, add your own video, answer five questions, choose an animated template, and export a ready-to-post 9:16 video.

Everything is made **on the user's device**. Videos and photos are never uploaded.

## Features

- 40 built-in challenges across Music, Personality, Friendship, Memories, Funny, Love, Goals and Holiday
- Create your own challenge (for example "When I die list") and share it with a code
- 42 animated templates drawn on HTML Canvas: scrapbook, anime, teddy bear, cakes, chocolates, luxury gifts, watches, masculine styles and more
- Real video export with `MediaRecorder` (9:16, about 12 seconds)
- Your own music, your video's original sound, or built-in sound effects (generated with the Web Audio API, no licensed audio)
- Photo templates that use your own pictures (Plus)
- Installable PWA that works offline after the first visit

## Run it locally

No build step. It is a single `index.html`.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Use Chrome (Android or desktop) for the best video export support.

## Deploy

This repo includes a GitHub Pages workflow (`.github/workflows/pages.yml`). Push to `main`, then in the repository go to **Settings > Pages** and set **Source** to **GitHub Actions**.

## What is built in this version

- **Security:** all user-supplied text is escaped before rendering, challenge codes are sanitised, and a Content-Security-Policy limits where scripts can load from and where data can be sent.
- **Login page:** dedicated sign-in / create-account screen (email code, phone code, Google), parental-consent and terms checkboxes, resend timer, friendly errors, skippable.
- **Install popup:** "Get the Reelwish app" with Install / Maybe later / Don't ask again (native prompt on Android and desktop, Add-to-Home-Screen steps on iPhone, optional store links in `config.js`).
- **Accounts (Supabase):** email code/link, phone code, Google. Saved items, creations and your own challenges sync across devices. Works fully offline/local when `config.js` is empty.
- **Plus:** server-side entitlement (`profiles.plus_until`) set only by payment webhooks (Paystack cards + M-Pesa, or direct Daraja STK push).
- **Community:** publish challenges, trending/new feed, play counts, follow, report (3 reports auto-hide), block, delete.
- **Safety & legal:** 13+ age gate, parental-consent checkbox for under-18 accounts, Privacy Policy and Terms pages (drafts: get a lawyer to review), download-my-data and delete-my-data (including the cloud account).
- **Sharing:** real links (`?c=` for challenge codes, `?o=` built-in, `?p=` community), Open Graph image, native share.
- **Ops:** version-stamped service worker (network-first for app code, so releases reach users), update toast, storage-full warnings, PostHog analytics (anonymous, with an off switch), Sentry error tracking.

See `CONNECTORS.md` for the services to connect and `backend/README.md` for setup.

## Known limits (be honest with yourself)

- Videos are rendered **in the browser**, so Plus gating is a UI check, not DRM. A determined user can bypass it. Real enforcement needs server-side rendering.
- Exports are MP4 on current Chrome/Safari, WebM on older browsers/Firefox (some apps reject WebM). A converter (ffmpeg.wasm or a render server) was not added because it can't be verified here.
- Phone sign-in needs an SMS provider; Google sign-in needs an OAuth client.
- Payments and edge functions were written to the providers' documented APIs but **not tested against live accounts**. Test with Paystack test keys and the Daraja sandbox first.
- The app is still one big `index.html` (plus `cloud.js`). Splitting it into modules (Vite/TypeScript) is a good next step, now that behaviour is stable.

## Privacy

Videos, photos and songs stay on the device. Challenges, saved items and creation history are stored in the browser's local storage; if you sign in they also sync to your account. No account is required. See `privacy.html`.

## Social layer
`social.js` + `backend/supabase/social.sql`: likes, comments, reposts, bookmarks, daily streaks, generated art and shareable PNG cards. Apply `social.sql` after `schema.sql`.

Note: the notifications, cover-photo (storage bucket `covers`) and following-feed migration is applied to the live project (`notifications_covers_following`) but is not yet saved in `social.sql`.
