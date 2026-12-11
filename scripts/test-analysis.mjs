// Quick check that price drops and record lows are found in data/products.json.
// Run: node scripts/test-analysis.mjs
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const ctx = { window: {}, document: { addEventListener() {} }, localStorage: { getItem() { return null; } } };
vm.createContext(ctx);
vm.runInContext(await readFile(new URL("../data.js", import.meta.url), "utf8"), ctx);
vm.runInContext(await readFile(new URL("../app.js", import.meta.url), "utf8"), ctx);
const data = JSON.parse(await readFile(new URL("../data/products.json", import.meta.url), "utf8"));
let drops = 0, lows = 0, featured = 0;
for (const p of data.products) {
  const a = ctx.window.HOBA_ANALYSE(p);
  if (!a) throw new Error("No analysis for " + p.name);
  if (a.lowest > a.current || a.highest < a.current) throw new Error("Bad range for " + p.name);
  if (a.isDrop) drops++;
  if (a.isLowest) lows++;
  if (p.featured) featured++;
}
console.log({ products: data.products.length, featured, drops, lows });
if (!drops || !lows || !featured) { console.error("A home page section would be empty"); process.exit(1); }
