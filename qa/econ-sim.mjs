import { boot } from '/tmp/empire-repo/qa/botlib.mjs';
const strat = process.argv[2] || 'payback';
const w = boot({});
if(process.argv[3]) w.__ev('LEVEL_REWARD_PCT = '+process.argv[3]);
if(process.argv[4]) w.__ev('REP_CURVE = '+process.argv[4]);
w.__ev(`globalThis.__sim = function(strat){
  const out = []; let minutes = 0, day = 0;
  const items = []; for(const sec of Object.values(SHOP)) for(const it of sec.items) if(it.price != null) items.push(it);
  const totalRep = items.reduce((a,i)=>a+i.rep,0);
  for(let step = 0; step < 20000 && level() < 60; step++){
    window.__advance(CYCLE_MS); minutes += 1; tickIncome();
    if(minutes % 1440 < 1){ const d = dailyState(); if(d.last !== new Date().toDateString()) claimDaily(); }
    if(S.incomePoolUsd >= 1){ S.wealthUsd += S.incomePoolUsd; S.incomePoolUsd = 0; }
    checkLevelUp(); { const gg = Math.floor(S.gems/100)*100; if(gg >= 100) engConvert(gg); }
    // buy loop
    for(let k = 0; k < 20; k++){
      let best = null, bs = -1;
      for(const it of items){ if(S.owned[it.id]) continue; const c = buyPrice(it); if(c > S.wealthUsd) continue;
        const mon = itemMonthly(it) * incMultFor(it);
        const sc = strat === 'rep' ? it.rep / c : (strat === 'payback' ? (mon / c) + 1e-9 * it.rep : (mon + it.rep * 1e3) / c);
        if(sc > bs){ bs = sc; best = it; } }
      if(!best) break; engBuy(best.id, false);
    }
    checkLevelUp();
    if(step % 60 === 0) out.push([minutes, level(), Math.round(S.rep), Math.round(S.wealthUsd), Object.keys(S.owned).length, Math.round(monthlyIncomeUsd())]);
  }
  out.push(['END', minutes, level(), S.rep, Math.round(S.wealthUsd), Object.keys(S.owned).length, totalRep]);
  return JSON.stringify(out);
}`);
const r = JSON.parse(w.__ev(`__sim(${JSON.stringify(strat)})`));
for(const row of r.filter((_,i)=>i%3===0||String(r[i][0])==='END')) console.log(row.join(' | '));
process.exit(0);
