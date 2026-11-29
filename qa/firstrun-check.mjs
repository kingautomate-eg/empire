// Fresh storage, press intro: must render home without hanging; level 60 on load shows finale.
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
const root = new URL('..', import.meta.url).pathname;
const app = readFileSync(root + 'app.js', 'utf8');
function boot(pre){
  const dom = new JSDOM(readFileSync(root + 'index.html', 'utf8'), { url: 'https://empire.local/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t,k)=> (k==='canvas'?null:(k==='measureText'?()=>({width:0}):()=>({addColorStop(){}}))), set: ()=>true });
  if(pre) w.localStorage.setItem(pre[0], pre[1]);
  w.eval(app);
  return w;
}
let fails = 0; const ok = (n,c)=>{ console.log((c?'ok - ':'FAIL - ')+n); if(!c) fails++; };
let w = boot();
const t0 = Date.now();
w.document.getElementById('intro-enter').click();
ok('intro press returns fast (<1s)', Date.now()-t0 < 1000);
ok('home rendered', w.document.getElementById('screen').innerHTML.length > 200);
ok('hud shows $ net worth', /^\$ /.test(w.document.getElementById('hud-wealth').textContent));
w.close();
// level 60 on load
const key = app.match(/const SAVE_KEY\s*=\s*'([^']+)'/)[1];
const state = JSON.stringify({ started:true, rep:200, mapChoices:{7:0,17:0,27:0,37:0,47:0,57:0}, lastLevel:1 });
w = boot([key, state]);
ok('finale shown on load at level 60', !!w.document.querySelector('.finale-overlay'));
ok('header says max level', w.document.getElementById('hud-next').textContent.includes('أقصى'));
console.log(fails ? fails+' FAILED' : 'all first-run checks passed');
process.exit(fails?1:0);
