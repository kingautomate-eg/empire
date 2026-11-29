import { boot } from '/tmp/empire-repo/qa/botlib.mjs';
const w = boot({ wealthUsd: 5e7, gems: 5000 });
for(const p of process.argv.slice(2)){
  const r = w.__ev(`(function(p){ botPending=null; const r = botHandle(p); return JSON.stringify({reply:r.reply, plan: botPending && botPending.steps.map(s=>s.title+' | '+s.rows.map(x=>x.join(':')).join(', ')), chips:r.chips, run:r.run, decide:r.decide}); })(${JSON.stringify(p)})`);
  console.log('>>', p, '\n', r);
}
process.exit(0);
