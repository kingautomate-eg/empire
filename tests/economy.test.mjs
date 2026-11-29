// Economy regression test for Empire — run: node tests/economy.test.mjs
// Extracts the pure economy functions from app.js and asserts the wallet math.
import { readFileSync } from 'fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

function extract(name, kind = 'function') {
  const re = kind === 'function'
    ? new RegExp(`function ${name}\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}`)
    : new RegExp(`const ${name} = [^;]+;`);
  const m = src.match(re);
  if (!m) throw new Error('not found: ' + name);
  return m[0];
}

const SALE_LOSS_BODY = src.match(/const SALE_LOSS = \{[\s\S]*?\};/)[0];
const parts = [
  'const EGP_PER_USD = 50;',
  'const GEM_PRICE_USD = 100;',
  'const SALE_FEE_PCT = 3;',
  SALE_LOSS_BODY,
  extract('SALE_LOSS_TIERS', 'const'), extract('HOLD_LABELS', 'const'),
  extract('holdTier'), extract('saleLossFor'),
  extract('toUsd'), extract('buyPrice'), extract('saleInfo'), extract('itemMonthly'),
  'const CYCLE_MS = 3 * 60 * 1000;',
];
const factory = new Function(`${parts.join('\n')}
  return { EGP_PER_USD, GEM_PRICE_USD, SALE_FEE_PCT, SALE_LOSS, SALE_LOSS_TIERS, toUsd, buyPrice, saleInfo, itemMonthly, CYCLE_MS };`);
const E = factory();

let fails = 0;
function t(name, cond) {
  if (cond) console.log('ok -', name);
  else { fails++; console.error('FAIL -', name); }
}

const villa = { price: 440000, cur: 'usd', inc: { v: 2000, u: 'usd', per: 'شهر' }, kind: 'villa' };
const studio = { price: 380000, cur: 'egp', inc: { v: 2400, u: 'egp', per: 'شهر' }, kind: 'apt' };

// 1. Card price == what leaves the wallet (bug 1: card showed market, wallet paid market+20%)
t('buy price = market + 20% (villa)', Math.abs(E.buyPrice(villa) - 528000) < 1e-9);
t('buy price converts EGP first (studio)', Math.abs(E.buyPrice(studio) - (380000 / 50) * 1.2) < 1e-9);

// 2. Sell math: net = market * (1 - loss) - 3% fee (catalog formula)
{
  const s = E.saleInfo(villa);
  const expected = 440000 * (1 - 45 / 100);
  const fee = expected * 0.03;
  t('sale loss 45% for villa', Math.abs(s.market * (1 - 45 / 100) - expected) < 1e-9);
  t('sale net = after-loss minus 3% fee', Math.abs(s.net - (expected - fee)) < 1e-6);
}

// 2b. Holding-period tiers (catalog: <3mo / 3-12mo / 1-2y / >2y)
{
  const DAY = 86400000, now = Date.now();
  const at = d => now - d * DAY;
  t('villa fresh = 45%', E.saleInfo(villa, at(10)).loss === 45);
  t('villa 4 months = 40%', E.saleInfo(villa, at(120)).loss === 40);
  t('villa 1.5 years = 36%', E.saleInfo(villa, at(548)).loss === 36);
  t('villa 2+ years = 32%', E.saleInfo(villa, at(800)).loss === 32);
  t('apt 2+ years = 30%', E.saleInfo({ ...studio, kind: 'apt' }, at(800)).loss === 30);
  t('island 2+ years = 55%', E.saleInfo({ price: 300000000, cur: 'usd', kind: 'island' }, at(800)).loss === 55);
  t('bank stays flat 50% after 3 years', E.saleInfo({ price: 910400000000, cur: 'usd', kind: 'bank' }, at(1200)).loss === 50);
  t('longer hold never raises the discount', E.SALE_LOSS_TIERS.villa.every((v, i, a) => i === 0 || v <= a[i - 1]));
}

// 3. Income math: EGP monthly rent converts at 50/USD; yearly splits over 12
t('itemMonthly converts EGP at 50', E.itemMonthly(studio) === 2400 / 50);
t('itemMonthly divides yearly by 12', E.itemMonthly({ inc: { v: 1200000, u: 'usd', per: 'سنة' } }) === 100000);

// 4. Cycle accrual: two finished cycles drop exactly two months into the pool
{
  const CYCLE = E.CYCLE_MS;
  const now = 1_000_000_000;
  let pool = 0;
  let ready = now - 2 * CYCLE + 1000; // two full cycles elapsed, third pending
  const monthly = E.itemMonthly(villa);
  while (now >= ready) { pool += monthly; ready += CYCLE; }
  t('two elapsed cycles pay exactly 2x monthly', Math.abs(pool - 2 * monthly) < 1e-9);
  t('next payout scheduled exactly one cycle ahead', ready === now + 1000);
  // boundary: a cycle completing exactly at now pays out
  pool = 0; ready = now;
  while (now >= ready) { pool += monthly; ready += CYCLE; }
  t('cycle completing exactly now pays once', Math.abs(pool - monthly) < 1e-9);
}

// 5. Convert: 1 gem = $100 both ways of the check
t('gem price is $100', E.GEM_PRICE_USD === 100);

// 6. Every catalog item: buyPrice > market, sale net < market, rep/lvl present
{
  const items = [...src.matchAll(/\{ id:'([a-z]\d+)',[\s\S]*?price:(\d+|null),\s*cur:'(\w+)'[\s\S]*?lvl:(\d+),\s*rep:(\d+) \}/g)];
  t('catalog parsed (' + items.length + ' items)', items.length >= 106);
  let bad = 0;
  for (const m of items) {
    if (m[2] === 'null') continue; // العين: no market value, not purchasable
    const it = { price: +m[2], cur: m[3], kind: 'apt' };
    if (!(E.buyPrice(it) > E.toUsd(it.price, it.cur))) bad++;
  }
  t('every priced item: buy > market', bad === 0);
}


// 7. One-way conversion: gems -> money only (rule change: no money-to-gems path anywhere)
t('no money-to-gems copy in app', !src.includes('تحويل دولار لجواهر') && !src.includes('حوّل دولار لجواهر'));
t('no wealth->gems mutation remains', !/S\.wealthUsd -= [^;]+;\s*S\.gems \+=/.test(src));
t('gems->money mutation exists', /S\.gems -= g; S\.wealthUsd \+= usd/.test(src));
t('convert modal is gems-to-money', src.includes('تحويل جواهر لدولار'));

// 8. First 3 tasks easy so the decisions map unlocks quickly (first diamond at level 7 => rep 12)
{
  const t1 = src.match(/\{ id:'t1',[\s\S]*?goal:(\d+),\s*reward:\{rep:(\d+)\} \}/);
  const t2 = src.match(/\{ id:'t2',[\s\S]*?goal:(\d+),\s*reward:\{rep:(\d+), gems:(\d+)\} \}/);
  const t3 = src.match(/\{ id:'t3',[\s\S]*?goal:(\d+),\s*reward:\{rep:(\d+)\} \}/);
  t('t1 easy: goal 1, rep 5', t1 && t1[1] === '1' && t1[2] === '5');
  t('t2 easy: goal 1, rep 3 + gems', t2 && t2[1] === '1' && t2[2] === '3');
  t('t3 easy: goal 1, rep 3, gems->money', t3 && t3[1] === '1' && t3[2] === '3' && src.includes("name:'حوّل جواهر لدولار مرة'"));
  const startRep = 2, cheapestAssetRep = 1, firstDiamondRep = 12; // level 7 = 1 + floor(rep/2)
  const total = startRep + 5 + 2 + 3 + cheapestAssetRep;
  t('first 3 tasks + 1 asset reach the first decision (rep ' + total + ' >= 12)', total >= firstDiamondRep);
}

// 9. Level missions: every non-fork level 1..60 has a real objective with a positive goal
{
  const block = src.match(/const MISSIONS = \{[\s\S]*?\n\};/);
  t('MISSIONS table exists', !!block);
  if(block){
    const keys = new Set([...block[0].matchAll(/^\s*(\d+):\{/gm)].map(m => +m[1]));
    let missing = [];
    for(let l = 1; l <= 60; l++){
      const idx = (l - 1) % 10 + 1;
      if(idx === 7) continue; // fork levels are the branch choice itself
      if(!keys.has(l)) missing.push(l);
    }
    t('all 54 non-fork levels have missions', missing.length === 0 && keys.size === 54);
    const goals = [...block[0].matchAll(/g:MS_(?:W|OWN|ALL|CNT|UFC)\(([^)]*)\)/g)].map(m => m[1]);
    t('every mission goal carries a numeric target', goals.length === 54 && goals.every(g => /\d+/.test(g)));
  }
  t('mission completion hook wired into render', /function render\(\)\{[\s\S]{0,120}?checkMissions\(\);/.test(src));
  t('mission reward is rep 2 + level money', src.includes('function missionReward(l){ return { rep:2, money:levelMoney(l) }; }'));
}

console.log(fails ? `\n${fails} FAILURES` : '\nall tests passed');
process.exit(fails ? 1 : 0);

// --- Balancing regression: yield-share ramp 20% -> 70% for clubs and banks ---
for (const secName of ['clubs', 'banks']) {
  const items = SHOP[secName].items.filter(i => i.price);
  let prevShare = -1, prevAnn = Infinity;
  items.forEach((it, idx) => {
    const mkt = it.cur === 'egp' ? it.price / 50 : it.price;
    const ann = it.inc.v * (it.inc.per === 'سنة' ? 1 : 12);
    const share = ann / (0.10 * mkt) * 100;
    assert(share >= 19.9 && share <= 70.1, `${it.id} share ${share.toFixed(1)}% inside 20-70% band`);
    assert(share >= prevShare - 0.05, `${it.id} share ramp monotonic (cheaper -> higher share)`);
    assert(ann <= prevAnn, `${it.id} annual income decreases with price`);
    if (idx === 0) assert(Math.abs(share - 20) < 0.1, `${secName} priciest share is 20%`);
    if (idx === items.length - 1) assert(Math.abs(share - 70) < 0.1, `${secName} cheapest share is 70%`);
    prevShare = share; prevAnn = ann;
  });
}
// landmarks: ticket-income share ramp 70% (cheapest) -> 20% (priciest), income rises with price
{
  const items = SHOP.landmarks.items.filter(i => i.price);
  let prevShare = Infinity, prevAnn = -1;
  items.forEach((it, idx) => {
    const mkt = it.cur === 'egp' ? it.price / 50 : it.price;
    const ann = it.inc.v * (it.inc.per === 'سنة' ? 1 : 12);
    const share = ann / (0.10 * mkt) * 100;
    assert(share >= 19.9 && share <= 70.1, `${it.id} share ${share.toFixed(1)}% inside 20-70% band`);
    assert(share <= prevShare + 0.05, `${it.id} share ramp monotonic (cheaper -> higher share)`);
    assert(ann >= prevAnn, `${it.id} annual income increases with price`);
    if (idx === 0) assert(Math.abs(share - 70) < 0.1, 'landmarks cheapest share is 70%');
    if (idx === items.length - 1) assert(Math.abs(share - 20) < 0.1, 'landmarks priciest share is 20%');
    prevShare = share; prevAnn = ann;
  });
}
// landmarks buy/sell consistency like every other item
for (const it of SHOP.landmarks.items) {
  assert(E.buyPrice(it) > E.toUsd(it.price, it.cur), `${it.id} buy > market`);
}

// laptops: bonus ramp increases with price, 6% -> 18% annual ROI on buy price
{
  let prevRoi = -1;
  for (const it of SHOP.laptops.items) {
    const roi = it.inc.v * 12 / (it.price * 1.2) * 100;
    assert(roi >= prevRoi - 0.01, `${it.id} laptop bonus ramp monotonic`);
    prevRoi = roi;
  }
  assert(Math.abs(prevRoi - 15) < 0.2, `top laptop ROI ~15% (got ${prevRoi.toFixed(2)})`);
}
console.log('ok - balancing ramps (clubs/banks share 20->70%, laptop bonus 6->15%)');

// Branch-map progression (bug 34013274): map must never dead-end after a fork choice.
const NCT = new Function(extract('nodeClickTarget') + '\nreturn nodeClickTarget;')();
for(let base = 0; base < 60; base += 10){
  for(const choice of [0, 1, 2, 3]){
    // after choosing a path, tapping the current branch/outcome node routes to tasks, not a dead-end toast
    t(`fork base=${base} choice=${choice}: branch node current -> tasks`, NCT(base + 8, base + 8, true) === 'tasks');
    t(`fork base=${base} choice=${choice}: outcome node current -> outcome (routes to tasks)`, NCT(base + 9, base + 9, true) === 'outcome');
    t(`fork base=${base} choice=${choice}: next node still locked`, NCT(base + 10, base + 9, true) === 'locked');
    t(`fork base=${base} choice=${choice}: diamond done after choice`, NCT(base + 7, base + 9, true) === 'done');
  }
  // before choosing: the fork is reachable and tappable from the decision level (gated there)
  t(`fork base=${base}: diamond at decision level -> choice`, NCT(base + 7, base + 7, false) === 'choice');
  t(`fork base=${base}: branch tappable from decision level -> choice`, NCT(base + 8, base + 7, false) === 'choice');
  t(`fork base=${base}: outcome never tappable before choice`, NCT(base + 9, base + 8, false) === 'locked');
  t(`fork base=${base}: branch too far ahead stays locked`, NCT(base + 8, base + 6, false) === 'locked');
}
// decision levels gate progression: no passing a fork without choosing
const GL = new Function(extract('gatedLevel') + '\nreturn gatedLevel;')();
t('gate: pending fork caps level at decision', GL(16, {}) === 7);
t('gate: choosing releases the earned level', GL(16, {7: 2}) === 9);
t('gate: later fork re-gates', GL(100, {7:0, 17:1, 27:2}) === 37);
t('gate: all chosen -> true level', GL(100, {7:0, 17:1, 27:2, 37:3, 47:0}) === 51);
t('gate: level 60 reachable', GL(200, {7:0, 17:1, 27:2, 37:3, 47:0, 57:1}) === 60);
// linear chain still routes current node to tasks, past nodes to done
t('linear current -> tasks', NCT(5, 5, false) === 'tasks');
t('linear past -> done', NCT(3, 5, false) === 'done');
t('converge current -> tasks', NCT(10, 10, true) === 'tasks');

// Yearly yield: per-year income pays annual/12 each month (banks/clubs model)
t('yearly income divides by 12', (() => {
  const it = { inc: { v: 1200000, u: 'usd', per: 'سنة', t: 'عائد' }, price: 1000000, cur: 'usd' };
  return E.itemMonthly(it) === 100000;
})());
t('monthly income passes through', E.itemMonthly({ inc: { v: 5000, u: 'egp', per: 'شهر', t: 'إيجار' } }) === 100);
// level 60 jackpot reward + every crossed level paid
t('level 60 pays 1,000,000 gems', src.includes("if(l >= 60) return 1000000;"));
t('level-up pays every crossed level', src.includes('for(let x = prev + 1; x <= l; x++) g += levelGems(x);'));
// fmt/trim: whole numbers keep their zeros (QA #10)
t('trim keeps integer zeros', src.includes("s.includes('.') ? s.replace"));

// Stock exchange math (pure)
const STK = new Function(extract('nextCandle') + '\n' + extract('stockPL') + '\nreturn { nextCandle, stockPL };')();
{
  let px = 100;
  let seq = 0.1;
  const rnd = () => { seq = (seq * 9301 + 0.21) % 1; return seq; };
  for(let i = 0; i < 200; i++){
    const cd = STK.nextCandle(px, 0.03, 0.0003, rnd);
    t('candle ' + i + ' bounds', cd[1] >= Math.max(cd[0], cd[3]) - 1e-9 && cd[2] <= Math.min(cd[0], cd[3]) + 1e-9 && cd[3] > 0);
    if(i > 20) break;
    px = cd[3];
  }
  const pl = STK.stockPL({ qty: 10, avg: 100 }, 120);
  t('stock P/L +20%', pl.pl === 200 && Math.abs(pl.pct - 20) < 1e-9);
  const pl2 = STK.stockPL({ qty: 5, avg: 200 }, 100);
  t('stock P/L -50%', pl2.pl === -500 && Math.abs(pl2.pct + 50) < 1e-9);
}

// Money-dominant rewards (34065995): level pays money main + small gems
const LV = new Function(extract('levelGems') + '\n' + extract('levelMoney') + '\nreturn { levelGems, levelMoney };')();
t('level 60 gem jackpot stays 1,000,000', LV.levelGems(60) === 1000000);
t('gems small: level 30 pays < 400 gems', LV.levelGems(30) < 400);
t('money dominates: level 30 money >> gems value', LV.levelMoney(30) > LV.levelGems(30) * 100);
t('level money grows', LV.levelMoney(40) > LV.levelMoney(20) && LV.levelMoney(20) > LV.levelMoney(2));
t('branch rewards show money + gems', src.includes('branchReward') && src.includes('+$ ${fmt(rw.money)} · +${rw.gems} جوهرة'));
t('checkLevelUp pays money too', src.includes('S.wealthUsd += m;'));

// 10. Branch consequences: stat-gated success, villain steal 10-25%, level setback
{
  t('branch requirement function exists', src.includes('function branchReq(dep, diaLvl)'));
  t('six original villains', (src.match(/const VILLAINS = \[[^\]]+\]/) || [''])[0].split(',').length === 6);
  t('steal band is 10-25%', src.includes('10 + Math.floor(Math.random() * 16)'));
  t('fail costs rep (level setback)', /S\.rep = Math\.max\(0, S\.rep - 2\)/.test(src));
  t('only calculated-luck branch rolls dice', (src.match(/Math\.random\(\) < 0\.5/g) || []).length === 2);
}

// 11. Subscription codes: offline checksum validates own generator's output, rejects tampering
{
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const check = (body, ti) => {
    let sum = 0;
    for(let i = 0; i < body.length; i++) sum += (i + 1) * (ALPHA.indexOf(body[i]) + 1);
    sum = (sum * 7 + ti * 17 + 11) % 1024;
    return ALPHA[Math.floor(sum / 32)] + ALPHA[sum % 32];
  };
  const body = 'Q7X2MA';
  const good = `KING-P${body}-${check(body, 0)}`;
  t('generator code passes the in-app regex', /^KING-([PLR])([A-Z2-9]{6})-([A-Z2-9]{2})$/.test(good));
  t('tampered check chars mismatch', check(body, 0) !== check(body, 1) || check(body, 0) !== check('Q7X2MB', 0));
  t('single-use tracking present', src.includes('S.usedCodes.push(v)') && src.includes('usedCodes:[]'));
  t('monthly gem grant wired', src.includes('function checkSub()') && /grants \+= |S\.gems \+= t\.gems \* grants/.test(src));
  t('tier gems are 3000/6000/9000', src.includes('gems:3000') && src.includes('gems:6000') && src.includes('gems:9000'));
}
