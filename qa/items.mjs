import { boot } from '/tmp/empire-repo/qa/botlib.mjs';
const w = boot({});
const r = w.__ev(`JSON.stringify(Object.entries(SHOP).flatMap(([k,sec])=>sec.items.filter(i=>i.price!=null).map(i=>[k,i.id,Math.round(buyPrice(i)),Math.round(itemMonthly(i)),i.rep])).sort((a,b)=>a[2]-b[2]))`);
for(const x of JSON.parse(r)) console.log(x.join(' | ') + ' | pb=' + (x[3]? (x[2]/x[3]).toFixed(0):'-'));
process.exit(0);
