import { boot } from '/tmp/empire-repo/qa/botlib.mjs';
const w = boot({ wealthUsd: 1e9 });
const cases = [['نص مليار',5e8],['ربع مليار',2.5e8],['مليار ونص',1.5e9],['تلت مليون',1e6/3],['5bn',5e9],['5 bn',5e9],['5 million',5e6],['2.5k',2500],['3 billion',3e9],['5 مليار ج',5e9/50],['10 مليون جنيه',2e5],['مليون ونص',1.5e6],['500 الف',5e5],['2m',2e6]];
let bad=0;
for(const [t,e] of cases){ const r = w.__ev(`JSON.stringify(parseAmounts(${JSON.stringify(t)}))`); const a=JSON.parse(r); const v=a[0]&&a[0].usd; const ok=a.length===1&&Math.abs(v-e)<1; if(!ok){bad++;console.log('BAD',t,r)} }
console.log(bad?bad+' bad':'amounts ok'); process.exit(bad?1:0);
