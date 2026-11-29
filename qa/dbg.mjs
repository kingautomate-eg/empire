import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
const root = '/downloads/empire-game/';
const appSrc = readFileSync(root + 'app.js', 'utf8');
const dom = new JSDOM(readFileSync(root + 'index.html', 'utf8'), { url: 'https://empire.local/?skip', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
let now = 1700000000000;
class FakeDate extends Date { constructor(...a){ super(...(a.length?a:[now])); } static now(){ return now; } }
w.Date = FakeDate;
w.eval(appSrc + `
S.rep = 16;
openBranchChoice(7);
document.querySelector('[data-br="1"]').click();
go('map');
const out = [];
document.querySelectorAll('.map-node').forEach(n => { if(n.className.baseVal.includes('cur')) out.push(n.dataset.node + ' path=' + (n.dataset.path ?? '-') + ' cls=' + n.className.baseVal); });
console.log(JSON.stringify(out, null, 1));
console.log('level', level(), 'choices', JSON.stringify(S.mapChoices));
`);
w.close();
process.exit(0);
