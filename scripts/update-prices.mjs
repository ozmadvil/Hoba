// Pulls Amazon price history for the products in data/watchlist.json from the Keepa API
// and writes data/products.json for the site. Runs daily in GitHub Actions.
// Needs the KEEPA_API_KEY secret. AMAZON_ASSOCIATE_TAG (repo variable) adds your affiliate tag to links.
import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.KEEPA_API_KEY;
const TAG = process.env.AMAZON_ASSOCIATE_TAG || "";
const DOMAINS = { com: 1, "co.uk": 2, de: 3, fr: 4, "co.jp": 5, ca: 6, it: 8, es: 9, in: 10, "com.mx": 11 };
const KEEPA_EPOCH_MIN = 21564000; // Keepa time = minutes since 2011-01-01

if (!KEY) { console.log("No KEEPA_API_KEY set yet, keeping the current data."); process.exit(0); }

const watch = JSON.parse(await readFile("data/watchlist.json", "utf8"));
const items = (watch.products || []).filter((p) => p.asin);
if (!items.length) { console.log("Watchlist is empty, nothing to update."); process.exit(0); }
const market = watch.marketplace || "com";
const domain = DOMAINS[market];
if (!domain) throw new Error("Unknown marketplace " + market);

const day = (ms) => new Date(ms).toISOString().slice(0, 10);

// Turn a Keepa price series [time, cents, time, cents, ...] into daily change points.
function toHistory(series) {
  if (!Array.isArray(series)) return [];
  const byDay = new Map();
  for (let i = 0; i + 1 < series.length; i += 2) {
    const cents = series[i + 1];
    if (cents < 0) continue; // -1 means out of stock
    byDay.set(day((series[i] + KEEPA_EPOCH_MIN) * 60000), Math.round(cents) / 100);
  }
  const out = [];
  for (const [d, v] of [...byDay.entries()].sort()) {
    if (!out.length || out[out.length - 1][1] !== v) out.push([d, v]);
  }
  return out;
}

const keepa = {};
for (let i = 0; i < items.length; i += 100) {
  const batch = items.slice(i, i + 100).map((p) => p.asin).join(",");
  const url = `https://api.keepa.com/product?key=${encodeURIComponent(KEY)}&domain=${domain}&asin=${batch}&history=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Keepa answered ${res.status}: ${await res.text()}`);
  const json = await res.json();
  for (const kp of json.products || []) keepa[kp.asin] = kp;
  console.log("Tokens left:", json.tokensLeft);
}

const today = day(Date.now());
const products = [];
items.forEach((item, idx) => {
  const kp = keepa[item.asin];
  if (!kp) { console.warn("No data for", item.asin); return; }
  // Amazon's own price first; fall back to the lowest new offer.
  let history = toHistory(kp.csv && kp.csv[0]);
  if (history.length < 2) history = toHistory(kp.csv && kp.csv[1]);
  if (!history.length) { console.warn("No price history for", item.asin); return; }
  if (history[history.length - 1][0] !== today) history.push([today, history[history.length - 1][1]]);
  const img = (kp.imagesCSV || "").split(",")[0];
  products.push({
    id: idx + 1,
    asin: item.asin,
    name: item.name || kp.title || item.asin,
    dept: item.dept || "electronics",
    icon: null,
    image: img ? `https://m.media-amazon.com/images/I/${img}` : null,
    url: `https://www.amazon.${market}/dp/${item.asin}` + (TAG ? `?tag=${encodeURIComponent(TAG)}` : ""),
    featured: !!item.featured,
    history,
  });
});

if (!products.length) { console.log("Nothing usable came back, keeping the current data."); process.exit(0); }
await writeFile("data/products.json",
  JSON.stringify({ source: "keepa", currency: "USD", updated: new Date().toISOString(), products }, null, 1) + "\n");
console.log("Wrote", products.length, "products.");
