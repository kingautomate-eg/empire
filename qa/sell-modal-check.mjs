// Logic check: sell modal shows the holding-period tier from the approved catalog.
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

const root = new URL('..', import.meta.url).pathname;
const appSrc = readFileSync(root + 'app.js', 'utf8');

const dom = new JSDOM(readFileSync(root + 'index.html', 'utf8'), { url: 'https://empire.local/?skip', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
const now = 1700000000000;
class FakeDate extends Date { constructor(...a){ super(...(a.length ? a : [now])); } static now(){ return now; } }
w.Date = FakeDate;
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => (k === 'canvas' ? null : (k === 'measureText' ? () => ({ width: 0 }) : () => ({ addColorStop() {} }))), set: () => true });
w.requestAnimationFrame = cb => { cb(1); return 1; };

const testCode = [
  'const out = [];',
  "const grab = () => (document.getElementById('modal-card') || {}).textContent || '';",
  'S.wealthUsd = 5e9; S.rep = 100;',
  'S.owned["h5"] = { at: Date.now() - 800 * 86400000 };',
  'S.owned["b1"] = { at: Date.now() - 800 * 86400000 };',
  'render();',
  'openSell("h5");',
  'let t = grab();',
  'out.push(["villa owned 2y+ -> 32% discount", t.includes("32%")]);',
  'out.push(["villa holding label", t.indexOf("ملكية أكتر من سنتين") >= 0]);',
  'out.push(["villa tier schedule row shown", t.includes("45%") && t.includes("40%") && t.includes("36%") && t.includes("32%")]);',
  'closeModal();',
  'openSell("b1");',
  't = grab();',
  'out.push(["bank (no catalog tier) stays 50%", t.includes("-50%")]);',
  'out.push(["bank shows no schedule row", t.indexOf("بينزل مع طول") < 0]);',
  'closeModal();',
  'openDetails("h5");',
  't = (document.querySelector(".sheet-body") || {}).textContent || "";',
  'out.push(["detail sheet shows owned holding label", t.indexOf("ملكية أكتر من سنتين") >= 0]);',
  'closeModal();',
  'return out;',
].join('\n');

const results = w.eval('(function(){\n' + appSrc + '\n' + testCode + '\n})()');
let fails = 0;
for (const [name, ok] of results) {
  console.log((ok ? 'ok - ' : 'FAIL - ') + name);
  if (!ok) fails++;
}
console.log(fails ? `\n${fails} FAILED` : '\nall sell-modal checks passed');
process.exit(fails ? 1 : 0);
