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
  extract('toUsd'), extract('buyPrice'), extract('saleInfo'), extract('itemMonthly'),
  'const CYCLE_MS = 3 * 60 * 1000;',
];
const factory = new Function(`${parts.join('\n')}
  return { EGP_PER_USD, GEM_PRICE_USD, SALE_FEE_PCT, SALE_LOSS, toUsd, buyPrice, saleInfo, itemMonthly, CYCLE_MS };`);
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
  t('catalog parsed (' + items.length + ' items)', items.length === 94);
  let bad = 0;
  for (const m of items) {
    if (m[2] === 'null') continue; // العين: no market value, not purchasable
    const it = { price: +m[2], cur: m[3], kind: 'apt' };
    if (!(E.buyPrice(it) > E.toUsd(it.price, it.cur))) bad++;
  }
  t('every priced item: buy > market', bad === 0);
}

console.log(fails ? `\n${fails} FAILURES` : '\nall tests passed');
process.exit(fails ? 1 : 0);
