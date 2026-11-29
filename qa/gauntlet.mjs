// 25 varied playthroughs: random branch choices + seeded strategy variation
// (partner buys, charity, daily rewards, market decisions, varied stock trades).
// Usage: node qa/gauntlet.mjs   — every run must reach level 60 with zero errors.
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

const root = new URL('..', import.meta.url).pathname;
const appSrc = readFileSync(root + 'app.js', 'utf8');
const driverSrc = readFileSync(root + 'qa/driver.js', 'utf8');

function makeDom(){
  const dom = new JSDOM(readFileSync(root + 'index.html', 'utf8'), {
    url: 'https://empire.local/?skip',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  let now = 1700000000000;
  class FakeDate extends Date {
    constructor(...a){ super(...(a.length ? a : [now])); }
    static now(){ return now; }
  }
  w.Date = FakeDate;
  w.__now = () => now;
  w.__advance = ms => { now += ms; };
  w.__rafQ = [];
  const ctxStub = new Proxy({}, { get: (t, k) => {
    if(k === 'canvas') return null;
    if(k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern')
      return () => ({ addColorStop(){} });
    if(k === 'measureText') return () => ({ width: 0 });
    if(k === 'getImageData') return () => ({ data: [] });
    return typeof k === 'string' ? function(){} : undefined;
  }, set: () => true });
  w.HTMLCanvasElement.prototype.getContext = function(){ return ctxStub; };
  w.requestAnimationFrame = cb => { w.__rafQ.push(cb); return w.__rafQ.length; };
  w.eval(appSrc + '\n' + driverSrc);
  return dom;
}

let seed = 20261129;
const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

const N = 25;
const results = [];
for(let i = 0; i < N; i++){
  const choices = Array.from({length: 6}, () => Math.floor(rand() * 4));
  const runSeed = 1000 + i * 77;
  const dom = makeDom();
  let res;
  try { res = dom.window.__playthrough(choices, { seed: runSeed }); }
  finally { dom.window.close(); }
  results.push(res);
  const tag = res.ok && !res.errors.length && !res.routeErrors.length ? 'PASS' : 'FAIL';
  console.log(`${tag} run=${i + 1} seed=${runSeed} choices=${res.choices} days=${res.days} lvl=${res.level} wealth=$${res.wealth} assets=${res.assets} finale=${res.finaleShown}`);
  if(tag === 'FAIL'){
    if(res.errors.length) console.log('  errors:', res.errors.slice(0, 5));
    if(res.routeErrors.length) console.log('  routeErrors:', res.routeErrors.slice(0, 5));
  }
}
const bad = results.filter(r => !r.ok || r.errors.length || r.routeErrors.length);
console.log(bad.length === 0 ? `\n${N}/${N} varied playthroughs clean, all reached 60` : `\n${bad.length}/${N} FAILED`);
process.exit(bad.length ? 1 : 0);
