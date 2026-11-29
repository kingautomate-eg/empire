import { boot } from '/tmp/empire-repo/qa/botlib.mjs';
const w = boot({ wealthUsd: 5e10, gems: 5000 });
const p = process.argv[2];
console.log(w.__ev(`(function(p){ const t=arNorm(p); return JSON.stringify({t, am:parseAmounts(p), items:matchItems(t).items&&matchItems(t).items.map(i=>i.name), st:matchStocks(t).map(s=>s.sym)}); })(${JSON.stringify(p)})`));
process.exit(0);
