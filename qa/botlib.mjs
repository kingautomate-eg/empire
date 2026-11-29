// Shared jsdom boot for the chat-bot tests.
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
const root = new URL('..', import.meta.url).pathname;
export const appSrc = readFileSync(root + 'app.js', 'utf8');
export function boot(state){
  const dom = new JSDOM(readFileSync(root + 'index.html', 'utf8'), { url: 'https://empire.local/?skip', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  let now = 1700000000000;
  class FakeDate extends Date { constructor(...a){ super(...(a.length ? a : [now])); } static now(){ return now; } }
  w.Date = FakeDate; w.__advance = ms => { now += ms; };
  w.__rafQ = []; w.requestAnimationFrame = cb => { w.__rafQ.push(cb); return w.__rafQ.length; };
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => (k === 'canvas' ? null : (k === 'measureText' ? () => ({ width: 0 }) : () => ({ addColorStop(){} }))), set: () => true });
  if(state) w.localStorage.setItem('empire-save-v1', JSON.stringify(Object.assign({ started:true }, state)));
  w.eval(appSrc + '\nwindow.__ev = c => eval(c); CHAT_DELAY = false;');
  return w;
}
export const snap = w => w.__ev('JSON.stringify({w:S.wealthUsd,g:S.gems,r:S.rep,o:S.owned,s:S.stocks,l:level(),b:S.ufcBets,c:S.charityDone,d:S.daily,t:S.taskClaimed,cn:S.counters,mc:S.mapChoices,sub:S.sub,p:S.incomePoolUsd})');
