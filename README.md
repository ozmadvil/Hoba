# Hoba

A static deals and price-history site, published with GitHub Pages from `main`.

- `index.html` home page (trending, price drops, record lows, categories, brands)
- `deals.html` deals by type or department (`?section=` / `?dept=`)
- `product.html?id=N` product page with price-history chart (1m / 3m / 6m / year)
- `departments.html`, `wishlist.html` (wishlist is saved in the browser)

## Data

`data/products.json` holds every product and its price history as change points
(`[["2026-12-01", 49.99], ...]`). Price drops and record lows are worked out from that history in `app.js`.
While `source` is `"sample"`, the site shows sample banners and tags.

## Real Amazon prices

1. Add products to `data/watchlist.json` (ASIN, department, featured).
2. Add the repo secret `KEEPA_API_KEY` (Settings → Secrets and variables → Actions).
3. Optional: add the repo variable `AMAZON_ASSOCIATE_TAG` for affiliate links.

The `Update Amazon prices` workflow then runs every day, or on demand from the Actions tab.

Check the analysis: `node scripts/test-analysis.mjs`

## Images

Product and department photos in `assets/img/` come from Unsplash and are used under the
Unsplash License (free to use, no attribution required). Some show the maker's own brand on the
product itself; swap them for your own product images when real data is connected.
