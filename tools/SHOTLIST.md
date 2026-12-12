# Reelwish photo shot list

The app has no photographs yet: it runs on illustrations until you add them. This list is the art direction for every slot, so the set stays consistent.

**Style for every prompt:** Photorealistic candid editorial photograph, natural skin texture, real facial expression, cinematic studio-quality lighting, shallow depth of field, rich violet / magenta / blue accent lighting, premium magazine look, no text, no logos, no illustration, no 3D, no anime.

**Rules:** only publish images you have the right to use. AI renders must not depict a real, identifiable person without consent. Keep everyone clearly an adult unless a context calls for otherwise; no minors in 'love', 'party' or close-up portrait slots. Do not reuse one photo across categories.

## How to add them
1. Save renders into `photos-src/` (git-ignored) using the file names below. JPG/PNG/WebP, at least 1200 px on the long side.
2. Run `python3 tools/photos.py` : crops, makes 480/960 px WebP, previews and `img/photos/manifest.json`.
3. Commit `img/photos/` and push. No code changes. Slots with no photo keep the illustration.

## Category covers (portrait 3:4). 4 per category; the app picks one per challenge so covers differ

- `music-1.jpg`: young woman laughing with headphones around her neck, neon magenta rim light, night street
- `music-2.jpg`: man in his 30s eyes closed enjoying music in over-ear headphones, violet studio backlight
- `music-3.jpg`: two friends sharing earbuds on a rooftop at dusk, blue and pink city lights
- `music-4.jpg`: woman producer at a mixing desk smiling, warm purple room glow
- `personality-1.jpg`: confident woman in a bold jacket looking at camera, magenta gradient backdrop, editorial portrait
- `personality-2.jpg`: thoughtful man by a window, soft violet light, close portrait
- `personality-3.jpg`: teenager-looking adult (18+) with colourful braids, playful half-smile, studio pink light
- `personality-4.jpg`: older woman laughing warmly, silver hair, deep blue background
- `friendship-1.jpg`: group of four friends laughing close together, golden hour, diverse ages 20s
- `friendship-2.jpg`: two best friends in a selfie, joyful, city lights bokeh
- `friendship-3.jpg`: friends sharing food at a table, candid laughter, warm purple ambient light
- `friendship-4.jpg`: friends jumping together on a beach at dusk
- `memories-1.jpg`: young traveller holding an instant photo up to the sky, nostalgic film look
- `memories-2.jpg`: grandmother and granddaughter looking through an old photo album, soft window light
- `memories-3.jpg`: person at a train window with golden light, wistful, cinematic
- `memories-4.jpg`: friends around a campfire at night, faces lit warm, stars
- `funny-1.jpg`: woman mid-laugh covering her mouth, genuine, bright candid party light
- `funny-2.jpg`: man with a surprised comedic reaction face, magenta studio backdrop
- `funny-3.jpg`: friends doubled over laughing on a sofa, confetti, candid
- `funny-4.jpg`: kid-free group of adults pulling goofy faces for a photo booth strip
- `love-1.jpg`: couple embracing, silhouetted by warm string lights, tender, cinematic
- `love-2.jpg`: couple laughing together in a kitchen, natural light, authentic
- `love-3.jpg`: couple walking hand in hand on a city street at blue hour, neon reflections
- `love-4.jpg`: couple dancing slowly in a living room, soft violet lamp light
- `goals-1.jpg`: runner at sunrise on a rooftop, arms raised, cinematic wide
- `goals-2.jpg`: woman climbing a rock face, determined, golden light
- `goals-3.jpg`: entrepreneur at a desk at night, city view, focused, violet glow
- `goals-4.jpg`: graduate throwing a cap, joyful, blue sky
- `holiday-1.jpg`: family in matching knit sweaters by a decorated tree, cosy warm light
- `holiday-2.jpg`: friends toasting with mugs at a winter market, string lights
- `holiday-3.jpg`: child-free couple wrapping gifts, candid laughter, fireplace glow
- `holiday-4.jpg`: friends in santa hats taking a selfie, snow outside

## Hero banners (landscape 16:9), one per category, text sits on the left so keep the subject on the right

- `hero-music.jpg`: wide version of the music look: young woman laughing with headphones around her neck, neon magenta rim light, night street, subject on the right third
- `hero-personality.jpg`: wide version of the personality look: confident woman in a bold jacket looking at camera, magenta gradient backdrop, editorial portrait, subject on the right third
- `hero-friendship.jpg`: wide version of the friendship look: group of four friends laughing close together, golden hour, diverse ages 20s, subject on the right third
- `hero-memories.jpg`: wide version of the memories look: young traveller holding an instant photo up to the sky, nostalgic film look, subject on the right third
- `hero-funny.jpg`: wide version of the funny look: woman mid-laugh covering her mouth, genuine, bright candid party light, subject on the right third
- `hero-love.jpg`: wide version of the love look: couple embracing, silhouetted by warm string lights, tender, cinematic, subject on the right third
- `hero-goals.jpg`: wide version of the goals look: runner at sunrise on a rooftop, arms raised, cinematic wide, subject on the right third
- `hero-holiday.jpg`: wide version of the holiday look: family in matching knit sweaters by a decorated tree, cosy warm light, subject on the right third

## Community and creators (portrait 3:4)

- `community-1.jpg`: creator filming a vertical video on a phone, ring light, violet room
- `community-2.jpg`: two people reacting to a phone screen together, laughing
- `community-3.jpg`: person editing a video on a laptop at night, magenta screen glow
- `community-4.jpg`: street portrait of a young musician with a guitar, golden hour

## Avatars for people with no profile photo (square 1:1, head and shoulders, plain colourful backdrop, 12 different adults: mix of ages, genders, skin tones)

- `avatar-1.jpg`
- `avatar-2.jpg`
- `avatar-3.jpg`
- `avatar-4.jpg`
- `avatar-5.jpg`
- `avatar-6.jpg`
- `avatar-7.jpg`
- `avatar-8.jpg`
- `avatar-9.jpg`
- `avatar-10.jpg`
- `avatar-11.jpg`
- `avatar-12.jpg`

## Empty states and onboarding (landscape 4:3)

- `empty-library.jpg`: person happily browsing a phone on a sofa
- `empty-creations.jpg`: creator holding a phone showing an empty frame, curious smile
- `empty-friends.jpg`: two friends waving at the camera from a distance
- `onboard-1.jpg`: friends laughing around a phone
- `onboard-2.jpg`: person recording a video with headphones on
- `onboard-3.jpg`: group celebrating a shared moment

## One challenge only (optional, wins over its category)

Name it `c-<challenge title as a slug>.jpg`, e.g. `c-my-top-5-songs-of-2026.jpg` (portrait 3:4).
