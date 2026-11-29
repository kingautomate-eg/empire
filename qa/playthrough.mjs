// Empire QA playthrough bot — runs full 1->60 playthroughs over every branch choice.
// Usage: node qa/playthrough.mjs [chapter choice]   (no args = all 24 chapter/choice combos)
import { readFileSync, writeFileSync } from 'fs';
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
  // controllable fake clock
  let now = 1700000000000;
  class FakeDate extends Date {
    constructor(...a){ super(...(a.length ? a : [now])); }
    static now(){ return now; }
  }
  w.Date = FakeDate;
  w.__now = () => now;
  w.__advance = ms => { now += ms; };
  // rAF queue we drain manually (instant spin frames)
  w.__rafQ = [];
  // jsdom has no canvas — stub a no-op 2D context so the wheel draw path runs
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
  // boot the app + driver in one eval so the driver sees all top-level bindings
  w.eval(appSrc + '\n' + driverSrc);
  return dom;
}

async function runOne(choices){
  const dom = makeDom();
  try {
    return dom.window.__playthrough(choices);
  } finally {
    dom.window.close();
  }
}

const combos = [];
if(process.argv[2] != null){
  const c = +process.argv[2], k = +process.argv[3];
  combos.push(Array.from({length: 6}, (_, i) => i === c - 1 ? k : 0));
} else {
  for(let c = 0; c < 6; c++) for(let k = 0; k < 4; k++)
    combos.push(Array.from({length: 6}, (_, i) => i === c ? k : k % 4));
}

const results = [];
for(const choices of combos){
  const r = await runOne(choices);
  results.push(r);
  const tag = r.ok && !r.errors.length && !r.routeErrors.length ? 'PASS' : 'FAIL';
  console.log(`${tag} choices=${r.choices} days=${r.days} lvl=${r.level} rep=${r.rep} wealth=$${r.wealth} gems=${r.gems} assets=${r.assets} finale=${r.finaleOverlay || r.finaleShown}`);
  for(const e of r.errors) console.log('   ERR: ' + e);
  for(const e of r.routeErrors.slice(0, 5)) console.log('   ROUTE: ' + e);
}
const pass = results.filter(r => r.ok && !r.errors.length && !r.routeErrors.length).length;
console.log(`\n${pass}/${results.length} playthroughs clean, ${results.filter(r=>r.ok).length}/${results.length} reached 60`);
writeFileSync(root + 'qa/last-run.json', JSON.stringify(results, null, 2));
process.exit(pass === results.length ? 0 : 1);
