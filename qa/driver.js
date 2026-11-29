// QA playthrough driver — appended to app.js inside the page eval scope.
// Exposes window.__playthrough(choices) -> result object. choices: [c1..c6] branch index per chapter.
(function(){
  const DAY = 86400000;
  function allItems(){
    const out = [];
    for(const sec of Object.values(SHOP)) for(const it of sec.items) out.push(it);
    return out;
  }
  function drainRaf(){
    let guard = 0;
    while(window.__rafQ.length && guard++ < 20){
      const cb = window.__rafQ.shift();
      cb(Number.MAX_SAFE_INTEGER / 2);
    }
  }
  function closeOverlays(){
    document.querySelectorAll('.win-overlay button, .modal .dark-btn#m-cancel').forEach(b => { try{ b.click(); }catch(e){} });
    document.querySelectorAll('.win-overlay').forEach(o => o.remove());
  }
  window.__playthrough = function(choices, opts){
    opts = opts || {};
    const res = { choices: choices.join(','), ok: false, days: 0, errors: [], trace: [], routeErrors: [] };
    const t0 = window.__now();
    let day = 0, lastRep = -1, stale = 0;
    const routes = ['home','empire','shop','roulette','champs','map','tasks'];
    try {
      while(level() < 60 && day < 90){
        day++;
        window.__advance(DAY + 3600000);
        tickIncome();
        // collect income via the real home button
        go('home');
        const col = document.querySelector('#btn-collect');
        if(col && S.incomePoolUsd >= 1) col.click();
        // t2: one roulette spin through the real flow
        if(S.gems >= SPIN_COST_GEMS){
          try { spin(); drainRaf(); closeOverlays(); } catch(e){ res.errors.push('spin day '+day+': '+e.message); }
        }
        // t3: convert 100 gems through the real modal
        if(S.gems >= 100){
          try { openConvert(); const b = document.querySelector('.cv[data-g="100"]'); if(b) b.click(); else res.errors.push('no convert btn day '+day); }
          catch(e){ res.errors.push('convert day '+day+': '+e.message); }
        }
        // t5: one rigged UFC win through the real resolve path
        try {
          const f = FIGHTS[0];
          champsSel.fightId = f.id; champsSel.side = 'a'; champsSel.amount = BET_MIN;
          S.lastBetAt = 0;
          placeBet(f);
          window.__advance(FIGHT_MS + 1000);
          const origRandom = Math.random;
          window.Math.random = () => 0; // a always wins when random < pa
          resolveFight(f.id);
          window.Math.random = origRandom;
          closeOverlays();
        } catch(e){ res.errors.push('ufc day '+day+': '+e.message); }
        // buy everything affordable (cheapest first), respecting the level gate
        let bought = true, guard = 0;
        while(bought && guard++ < 300){
          bought = false;
          const cand = allItems()
            .filter(it => !S.owned[it.id] && it.price != null && (it.lvl || 1) <= level() && buyPrice(it) <= S.wealthUsd)
            .sort((a, b) => buyPrice(a) - buyPrice(b))[0];
          if(cand){
            try {
              openBuy(cand.id);
              const cf = document.querySelector('#m-confirm');
              if(!cf){ res.errors.push('no confirm btn for '+cand.id); break; }
              cf.click();
              if(!S.owned[cand.id]){ res.errors.push('buy did not complete: '+cand.id); break; }
              bought = true;
            } catch(e){ res.errors.push('buy '+cand.id+' day '+day+': '+e.message); break; }
          }
        }
        // stocks: buy day 1, partial sell day 2 through the real functions
        try {
          if(day === 1){ const w0 = S.wealthUsd; if(buyStock('AAPL', 2) && Math.abs((w0 - S.wealthUsd) - 2 * stockPx('AAPL')) > 0.01) res.errors.push('stock buy wallet mismatch'); }
          if(day === 2){ if(!sellStock('AAPL', 1) || !S.stocks.AAPL || S.stocks.AAPL.qty !== 1) res.errors.push('stock position wrong after partial sell'); }
        } catch(e){ res.errors.push('stocks day '+day+': '+e.message); }
        // branch decisions: pick this playthrough's choice at every open fork
        for(let c = 0; c < 6; c++){
          const d = c * 10 + 7;
          if(level() >= d && S.mapChoices[d] == null){
            try {
              openBranchChoice(d);
              const btn = document.querySelector('[data-br="' + choices[c] + '"]');
              if(!btn){ res.errors.push('no branch btn ch'+(c+1)); continue; }
              btn.click();
              if(S.mapChoices[d] !== choices[c]) res.errors.push('choice not saved ch'+(c+1));
              else res.trace.push('ch'+(c+1)+' -> branch '+choices[c]+' ('+CHAPTERS[c].branches[choices[c]].name+')');
              // after choosing, exactly one node must be "current" on the map
              go('map');
              const hereCount = document.querySelectorAll('.mn-here').length;
              if(hereCount !== 1) res.errors.push('map shows '+hereCount+' «أنت هنا» tags after ch'+(c+1)+' choice (expected 1)');
              const curChosen = document.querySelectorAll('.map-node.cur[data-path]').length;
              if(curChosen > 1) res.errors.push('map shows '+curChosen+' current branch/outcome nodes after ch'+(c+1)+' choice (expected <=1)');
            } catch(e){ res.errors.push('branch ch'+(c+1)+' day '+day+': '+e.message); }
          }
        }
        // claim every completed task
        taskDayReset();
        taskList().forEach(t => {
          if(!S.taskClaimed[t.id] && t.prog >= t.goal){
            try { claimTask(t.id); } catch(e){ res.errors.push('claim '+t.id+' day '+day+': '+e.message); }
          }
        });
        checkLevelUp();
        // route sweep every 5 days: every screen must render
        if(day % 5 === 0){
          for(const r of routes){
            try { go(r); } catch(e){ res.routeErrors.push(r+' day '+day+' lvl '+level()+': '+e.message); }
          }
        }
        if(S.wealthUsd < 0) res.errors.push('NEGATIVE WALLET day '+day+': '+S.wealthUsd);
        if(S.rep === lastRep){ stale++; if(stale >= 5){ res.errors.push('STUCK: rep flat for 5 days at day '+day+' (rep '+S.rep+', level '+level()+')'); break; } }
        else { stale = 0; lastRep = S.rep; }
      }
    } catch(e){ res.errors.push('FATAL day '+day+': '+(e && e.stack || e)); }
    res.days = day;
    res.level = level();
    res.rep = S.rep;
    res.wealth = Math.round(S.wealthUsd);
    res.gems = Math.round(S.gems);
    res.assets = Object.keys(S.owned).length;
    res.ok = level() >= 60;
    // finale must show once at 60
    res.finaleShown = S.finaleShown === true;
    res.finaleOverlay = !!document.querySelector('.finale-overlay');
    if(res.ok && !res.finaleOverlay && !res.finaleShown) res.errors.push('reached 60 with NO finale');
    // final full route sweep at end state
    for(const r of routes){
      try { go(r); } catch(e){ res.routeErrors.push('final '+r+': '+e.message); }
    }
    try { go('map'); } catch(e){}
    return res;
  };
})();
