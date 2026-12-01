# StockHours landing page (nourtrades.com)

A static sales page for the StockHours Signals Chat, with the Vanquish Trader (code NOUR) offer and the free Discord as fallbacks. Checkout runs inside the page through Whop's embedded checkout. There's no build step.

## What changed from the current nourtrades.com

| Problem on the current site | What this page does instead |
| --- | --- |
| Phone first screen is the logo and a TradingView ticker of unrelated prices; no button in view | The headline, the 46-second video and the Join button all fit on the first screen of an iPhone 13 / Pixel 7 |
| Video autoplays muted behind a "Your Video Is Playing, Click To Unmute" box (Vidalytics) | Self-hosted video with a cover frame; tapping plays it with sound. It loads only on tap |
| 5.6 MB page, 220 images, TradingView + Vidalytics + Whop + Stripe + hCaptcha all loaded at once | About 1.5 MB on load; Whop/Stripe load only when someone touches a checkout button |
| Only 3 bullet points describe the product | "This is what a signal looks like" (Nour's real Discord posts) and "Your day inside StockHours" (from the video: pre-market voice, Maki on SPY, option flow and news, 8pm ET lessons) |
| 200 screenshots with no amounts, names or dates | Ticker of real member wins; Mohammed S.'s $7,100 posted-wins statement; 24 captioned receipts; 12 testimonials |
| No Vanquish offer: someone who won't pay $249 can only leave | Vanquish "Trade the alerts on someone else's money" section with the $300K+ claim, 4 payout cards and the NOUR code |
| No FAQ or objection handling | 9-question FAQ, starting with "Is it worth $249 a month?" and "Is this for beginners?" |
| No sticky button on phones; on phones the plan picker comes after the description | Sticky price + Join bar; the plan builder comes before the comparison table |

## December 2026 challenge (temporary)

A slim banner at the very top of the page explains the challenge in one line and jumps to the `#challenge` section, which sits right after the hero and ticker. The StockHours hero stays the first screen. Runs until Dec 31, 2026, 4:00 PM ET. `nourtrades.com/challenge` (for ManyChat) is rewritten to the home page in `vercel.json`; the page then shows `/#challenge` in the address bar, keeps any UTM params and scrolls straight to the section. The phone sticky bar hides while the section is on screen.

| File | What it holds |
| --- | --- |
| `data/challenge.json` | **All** leaderboard and prize data: `endsAt`, `updatedAt`, `weeks`, `single`, `total`, `prizes` |
| `assets/challenge-data.js` | The only code that reads the data (`window.ChallengeData.load()`); swap the JSON for an API or Google Sheet here |
| `assets/challenge.js` | Countdown, `/challenge` URL cleanup, leaderboards (tabs on phones, month and week toggle), prize ladder |
| `assets/styles.css` | Block marked `December 2026 challenge` at the end |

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

### Reverting after the challenge

1. `index.html`: delete the `December 2026 challenge banner` link at the top of `<body>`, everything between `DECEMBER 2026 CHALLENGE` and `END DECEMBER 2026 CHALLENGE`, and the two `challenge*.js` script tags. Drop the last sentence of the meta description.
2. `assets/styles.css`: delete the `December 2026 challenge` block at the end.
3. `assets/app.js`: remove `"challenge"` from the sticky bar's `watched` list.
4. Delete `assets/challenge.js`, `assets/challenge-data.js` and `data/`, and remove the `/challenge` rewrite and `/data` header from `vercel.json` (or point `/challenge` at a results page).

Or `git revert` the commit that added the challenge.

## Page order

0. December challenge banner (links to `#challenge`), until Dec 31
1. Proof bar (★ 4.9, 729 reviews)
2. Hero: headline, video, Join button, price
3. Ticker of member wins
3a. December 2026 challenge (`#challenge`), until Dec 31
4. What a signal looks like (Nour's posts)
5. Your day inside StockHours (timeline)
6. One member, 23 days, $7,100 (statement)
7. Receipts wall + testimonials
8. The youngest kid on Wall Street (photos)
9. Same market, different seat (on your own vs StockHours)
10. Three steps
11. Plan builder + comparison table (`#join`), opening Whop checkout in a dialog
12. Vanquish Trader / code NOUR (`#funded`)
13. Free Discord
14. FAQ
15. Close + P.S.
16. Footer with the full legal disclosure from the current site

## Tracking

Uses the same Meta Pixel (`881783226132391`) and Google Ads tag (`AW-226885992`) as the current site.

| Moment | Meta | Google |
| --- | --- | --- |
| Page load | `PageView` | page view |
| Plans section scrolled into view | `ViewContent` | `view_item_list` |
| Video played | `VideoPlay` (custom) | `video_start` |
| Checkout opened (paid plan) | `InitiateCheckout` (value, USD) | `begin_checkout` |
| Checkout opened (free Discord) | `Lead` | `generate_lead` |
| Purchase completed (Whop `onComplete`) | `Purchase` (value, USD) | `purchase` |
| Free Discord claimed | `CompleteRegistration` | `sign_up` |
| Vanquish button | `VanquishClick` (custom) | `vanquish_click` |
| NOUR code copied | `CopyCode` (custom) | — |

To count purchases as Google Ads conversions, add a `send_to: "AW-226885992/<label>"` to the `purchase` event in `assets/app.js` using the conversion label from Google Ads.

## Files

- `index.html` — the page
- `thanks.html` — where Whop sends buyers after checkout
- `assets/styles.css` — styles
- `assets/app.js` — video, receipts, lightbox, plan builder, copy code, sticky bar, tracking
- `assets/checkout.js` — Whop embedded checkout (plan IDs live here)
- `assets/img/` — screenshots, photos, payout cards, signals, logo
- `assets/video/vsl.mp4` — 1080p welcome video (8 MB)
- `vercel.json` — cache headers

## Plans

| Plan | Price | Whop plan |
| --- | --- | --- |
| Signals Chat · Monthly | $249/mo | `plan_mNqOeTtQdUwdI` |
| Signals Chat · 3 months | $499.99 | `plan_rJGyBGGeKU3xL` |
| VIP Bundle · Monthly | $275/mo | `plan_gSHcTOO8Tepwk` |
| VIP Bundle · 3 months | $549.99 | `plan_ZRJSPKXw7ttxY` |
| Free Discord | $0 | `plan_WafKE7MWvAvTm` |

## Deploy

CSS and JS are cached by browsers for an hour, so `index.html` and `thanks.html` load them with a version tag (`styles.css?v=20261201`). When you change a CSS or JS file, bump that date in both files so visitors get the new version right away.


1. Import this repo in Vercel (framework preset **Other**, no build command, output = repo root).
2. Check a test purchase on the preview URL, then point nourtrades.com at it.

Preview locally with `python3 -m http.server 8000`.
