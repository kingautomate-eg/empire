import {boot} from './botlib.mjs';
const w=boot({wealthUsd:123446,rep:100});let fail=0;
function ok(name,code){const result=w.__ev(code);console.log((result?'ok - ':'FAIL - ')+name);if(!result)fail++;}
ok('card uses net worth and stays unlocked after purchase and loss',`(()=>{const a=cardTier().n;const id='h1';engBuy(id,false);const b=cardTier().n;S.wealthUsd=0;S.owned={};return a===2&&b===2&&cardTier().n===2;})()`);
ok('weekly toast strips literal tags',`(()=>{toastQ.length=0;toastBusy=false;toast('جيت #<bdi>1</bdi>');return !document.querySelector('.toast:last-child').textContent.includes('<');})()`);
ok('cards sheet explicit close',`(()=>{openCardsView();const b=document.querySelector('#cards-close');return !!b&&b.textContent.includes('قفل');})()`);
ok('odds honest and unchanged',`(()=>{closeModal();openOdds();return !document.querySelector('#modal-card').textContent.includes('السيرفر')&&Math.abs(ROULETTE.reduce((a,c)=>a+c.pct,0)-100)<0.00001;})()`);
ok('daily and factor copy',`viewDailyReward().includes('استلم') && factorLabel('سمعة')==='الالتزام اليومي'`);
w.close();process.exit(fail?1:0);
