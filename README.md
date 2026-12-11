# StockHours landing page (nourtrades.com)

Two static pages, each with one primary button. There's no build step.

| Route | File | Job | Primary button |
| --- | --- | --- | --- |
| `/` | `index.html` | Sell the StockHours Signals Chat | Join the Signals Chat · $249/mo → plan builder + Whop embedded checkout |
| `/challenge` | `challenge.html` | Run the December $100K Vanquish challenge (ManyChat keyword PROP links here) | Get on Vanquish · code NOUR 50% off → vanquishtrader.co/nour/ |

## Copy rules (Dec 11 brief)

- No hyphens or dashes in visible copy ("premarket", "1 on 1", "full time"). The footer's full legal disclosure is kept as is.
- Banned words: unlock, transform, blueprint, system, level up, financial freedom, limited time, tape, sidelines.
- No income claims, guarantees or fake urgency. The real Dec 31 countdown is fine.
- Vanquish is "a partner firm" or just "Vanquish". Never say Nour helped build it. No "affiliate" wording outside the footer disclosure.
- Testimonials: first name + last initial. Use the approved, trimmed excerpts only; never the raw Discord screenshots.
- Community payouts figure: $600K+.

## Hero A/B variants

Both pages carry two hero versions. The default ("More Nour") shows normally; add `?hero=b` to the URL for the clean alternate. Elements are marked `data-variant="a"` / `data-variant="b"`, and an inline script in `<head>` sets `html[data-hero="b"]` before first paint, so there's no flash. Point an ad set or a split test at `?hero=b` to compare.

## December 2026 challenge (temporary)

`/challenge` is its own page (`challenge.html`, served by the rewrite in `vercel.json`). The homepage only has the slim top bar linking to it, plus the "See the board" link in the Vanquish FAQ answer. Runs until Dec 31, 2026, 4:00 PM ET.

Challenge page order: small StockHours logo (links to `/`, no other nav) · 1. hero with countdown and the Vanquish button · 2. leaderboard · 3. how it works · 4. prize cards + ladder · 5. proof: "$600K+ paid out", Andrew H. (with his payout cards) and Valeriia K. testimonial cards, the Vanquish payout tiles · 6. rules · 7. final button + email capture · 8. disclosures and footer.

| File | What it holds |
| --- | --- |
| `data/challenge.json` | **All** leaderboard and prize data: `endsAt`, `updatedAt`, `weeks`, `single`, `total`, `prizes` |
| `assets/challenge-data.js` | The only code that reads the data (`window.ChallengeData.load()`); swap the JSON for an API or Google Sheet here |
| `challenge.html` | The page |
| `assets/challenge.js` | Countdown, leaderboards (tabs on phones, month and week toggle), prize ladder |
| `assets/signup.js` | "Get leaderboard updates" email capture (see below) |
| `assets/styles.css` | Blocks marked `December 2026 challenge` and `/challenge page` |

### Updating the leaderboard

Edit `data/challenge.json` and deploy (or edit it on GitHub; Vercel redeploys on push). The file is served with a 60 second CDN cache.

```json
"updatedAt": "2026-12-08T17:00:00-05:00",
"single": {
  "month": [{ "rank": 1, "handle": "@trader", "amount": 12580 }],
  "weeks": { "w1": [], "w2": [{ "rank": 1, "handle": "@trader", "amount": 12580 }], "w3": [], "w4": [] }
},
"total": { "month": [], "weeks": { "w1": [], "w2": [], "w3": [], "w4": [] } }
```

- Use only approved payouts from Vanquish data. `amount` is plain USD (cents are dropped on screen). Only the top 10 by `rank` show.
- `updatedAt` is ISO time with the ET offset (`-05:00`); it shows as "Last updated ... ET".
- Prize `value` strings starting with `TODO` show as "To be announced". Replace them with the retail value (for example `"$1,500"`).
- An empty list shows "First payouts land soon. Check back after the close."
- To use a Google Sheet or an API instead, change `SOURCE` / `fetchRaw()` in `assets/challenge-data.js` to return the same shape.

### Email capture ("Get leaderboard updates")

The form in section 7 of `challenge.html` stays **hidden until it has somewhere to send emails**. Set `data-endpoint` on `<form data-signup>` to the URL the existing PROP email capture posts to (your email tool's form or webhook URL). On submit it POSTs JSON `{ "email", "tag": "challenge_prospect", "tags": ["challenge_prospect"], "source": "nourtrades.com/challenge" }`, shows a confirmation, and fires Meta `Lead` / Google `generate_lead`. If your tool needs a different body (form fields, an API key header), adjust `assets/signup.js`. Never put a secret key in it, because it ships to the browser.

### Reverting after the challenge

1. `index.html`: delete the `December 2026 challenge bar` link at the top of `<body>` and the "See the board" sentence in the Vanquish FAQ answer.
2. Point `/challenge` at a results page, or delete `challenge.html`, `assets/challenge*.js`, `assets/signup.js` and `data/` and remove the `/challenge` rewrites and the `/data` header from `vercel.json`.
3. `assets/styles.css`: delete the `December 2026 challenge` and `/challenge page` blocks.

## Homepage order

0. Top bar: "December $100K challenge is live. See the board →" (links to `/challenge`), until Dec 31
1. Hero: headline, 46 sec video, Join button, trust line (Instant access on Whop · Cancel anytime · ★ 4.9 from 729 reviews)
2. What a signal looks like (Nour's posts)
3. Your day inside StockHours (timeline)
4. From the room: 8 receipt tiles + Adam, RoccoScalps and Brev testimonial cards
5. The youngest kid on Wall Street (photos)
6. Three steps + plan builder (`#join`), opening Whop checkout in a dialog
7. FAQ
8. Close: Join button + small "Not ready to pay?" link to Stock Hours Lite (`whop.com/c/stock-hours-lite/site-lite`)
9. Footer with the full legal disclosure

## Tracking

Uses the same Meta Pixel (`881783226132391`) and Google Ads tag (`AW-226885992`) as the current site.

| Moment | Meta | Google |
| --- | --- | --- |
| Page load | `PageView` | page view |
| Plans section scrolled into view | `ViewContent` | `view_item_list` |
| Video played | `VideoPlay` (custom) | `video_start` |
| Checkout opened (paid plan) | `InitiateCheckout` (value, USD) | `begin_checkout` |
| Purchase completed (Whop `onComplete`) | `Purchase` (value, USD) | `purchase` |
| Challenge email signup | `Lead` | `generate_lead` |
| Vanquish button | `VanquishClick` (custom) | `vanquish_click` |
| NOUR code copied | `CopyCode` (custom) | — |

To count purchases as Google Ads conversions, add a `send_to: "AW-226885992/<label>"` to the `purchase` event in `assets/app.js` using the conversion label from Google Ads.

## Files

- `index.html` — the Signals sales page (`/`)
- `challenge.html` — the December challenge page (`/challenge`)
- `thanks.html` — where Whop sends buyers after checkout
- `assets/styles.css` — styles
- `assets/app.js` — video, lightbox, plan builder, sticky bar, tracking (both pages)
- `assets/checkout.js` — Whop embedded checkout (plan IDs live here)
- `assets/img/` — screenshots, photos, payout cards, signals, logo
- `assets/video/vsl.mp4` — 1080p welcome video (8 MB)
- `vercel.json` — `/challenge` rewrite, cache headers

## Plans

| Plan | Price | Whop plan |
| --- | --- | --- |
| Signals Chat · Monthly | $249/mo | `plan_mNqOeTtQdUwdI` |
| Signals Chat · 3 months | $499.99 | `plan_rJGyBGGeKU3xL` |
| VIP Bundle · Monthly | $275/mo | `plan_gSHcTOO8Tepwk` |
| VIP Bundle · 3 months | $549.99 | `plan_ZRJSPKXw7ttxY` |

## Deploy

CSS and JS are cached by browsers for an hour, so the pages load them with a version tag (`styles.css?v=20261211`). When you change a CSS or JS file, bump that date in `index.html`, `challenge.html` and `thanks.html` so visitors get the new version right away.


1. Import this repo in Vercel (framework preset **Other**, no build command, output = repo root).
2. Check a test purchase on the preview URL, then point nourtrades.com at it.

Preview locally with `python3 -m http.server 8000`.
