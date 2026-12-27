# BoosterChart

BoosterChart is a public site ranking every Pokémon booster pack by current market price,
estimated expected value (EV) inside, return on investment, and biggest hits.
Pack, sealed-product, and card pages link out to eBay searches (eBay Partner
Network affiliate links, campaign 5339290799, with disclosure in the footer).

- **Live:** https://booster-pack-value-rankings.puzzled-diver.workers.dev
- **Data:** TCGplayer market prices via the
  [Pokémon price tracker](https://pokemon-price-tracker.puzzled-diver.workers.dev)
  API (tcgcsv feed), refreshed daily after the tracker finalizes new prices.
- **Hosting:** Cloudflare Worker + KV cache on the free tier. A cron trigger
  (`*/2 * * * *`) rebuilds the computed payload in chunks into KV whenever the
  tracker finalizes a new price date; visitors always get the last complete
  payload while a rebuild runs.

## How EV works

EV per pack = sum over rarity tiers of (pull probability per pack × mean
market price of that tier's tracked cards in the set) + a small baseline for
the guaranteed bulk/reverse slots. ROI = EV ÷ pack market price; the fees
slider gives net ROI and a break-even pack price.

Pull rates are era-grouped estimates from published pack-opening data and
community counts (modern Scarlet & Violet / Mega rates are the best measured;
vintage and EX-era rates are rough and flagged low-confidence). The Pokémon
Company does not publish official rates. Thin/distorted prices are clamped in
the EV math at 1.6× the lowest listing and flagged. Subset slots (Trainer /
Galarian Gallery, Shiny Vault, Classic Collection, Radiant Collection) are
modeled as their own tiers. Most packs are negative EV at market prices —
that's the honest answer, and the site says so.

## Layout

- `src/index.js` — Worker: page, `/api/packs.json`, `/api/status`,
  `/api/card?set=&id=` (hit card printings + price history, proxied from
  the tracker item endpoint), cron refresh. Payload is versioned; a shape
  change rebuilds in chunks while visitors keep the last complete payload.
- `src/logic.js` — pack identification + EV model (shared by Worker and tests),
  including "ways to find this pack" sealed products with estimated
  packs-per-product where the product type has a standard count.
- `src/facts.js` — curated, verified per-set pack facts (89 sets); sets
  without an entry get data-driven fallback facts in the page.
- `src/page.html` — the page; `src/page.js` is generated from it
  (gzip+base64 embed) for the Worker. Pack detail has prev/next arrows in
  ranking order, booster info, ways-to-find, and biggest hits that open
  per-card pages with price-history charts and their own prev/next arrows.
- `assets/boosterchart-banner.webp` — header/share banner; `src/banner.js` is its
  base64 embed (the Worker serves it at `/assets/boosterchart-banner-v1.webp`,
  and the GitHub snapshot push is UTF-8-only so the binary itself isn't pushed).
- `wrangler.toml` — Worker config (KV binding `CACHE`, cron, workers.dev).

## Redeploying

The KV namespace id in `wrangler.toml` must match the account's
`booster-pack-value-rankings-cache` namespace. After editing `src/page.html`,
regenerate `src/page.js` (gzip the HTML, base64 it as a string export), then deploy
the five `src/*.js` modules as one Worker script named
`booster-pack-value-rankings` with the `CACHE` KV binding and the `*/2`
cron schedule.
