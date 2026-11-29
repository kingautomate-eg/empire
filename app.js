/* EMPIRE — playable slice 1: intro, home, empire, shop, roulette.
   State is client-side for the beta slice; the server becomes source of truth later. */
'use strict';

/* ================= Data ================= */
const EGP_PER_USD = 50;
const GEM_PRICE_USD = 100; // 1 جوهرة = 100 $
const SPIN_COST_GEMS = 1000;

const ICONS = {
  house: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5v8a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 19.5z"/></svg>',
  villa: '<svg viewBox="0 0 24 24"><path d="M2.5 12 8 7l4 3.4L16.5 7l5 5v7.5h-19z"/><path d="M9 21v-4h6v4"/></svg>',
  palace: '<svg viewBox="0 0 24 24"><path d="M4 21V9l3 2.2L12 5l5 6.2L20 9v12z M4 21h16 M10 21v-4h4v4"/></svg>',
  island: '<svg viewBox="0 0 24 24"><path d="M12 3v9M12 5c3-1.5 5 .5 8-1M12 8c-3-1.5-5 .5-8-1"/><path d="M4 20c2-2.5 5-3.5 8-3.5s6 1 8 3.5"/></svg>',
  factory: '<svg viewBox="0 0 24 24"><path d="M3 21V10l6 4v-4l6 4V8l6-3v16z"/><path d="M7 21v-3M12 21v-3M17 21v-3"/></svg>',
  bike: '<svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="3.4"/><circle cx="18" cy="17" r="3.4"/><path d="M6 17 9 10h5l4 7M9 10 8 7h3"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M4 16v-3l2-5h12l2 5v3"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M2 16h3.5M11 16h3.5M18.5 16H22"/></svg>',
  plane: '<svg viewBox="0 0 24 24"><path d="M2.5 12.5 21 5l-6.5 8L21 15.5l-13-1-2.5 4-1.5-1.5L6 13.5z"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path d="M7 3h10l4 6-9 12L3 9z M3 9h18M12 21 8.5 9l2-6M12 21 15.5 9l-2-6"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>',
  club: '<svg viewBox="0 0 24 24"><path d="M6 3.5h12V9a6 6 0 0 1-12 0z M6 4.5H3.5A2.5 2.5 0 0 0 6.2 9M18 4.5h2.5A2.5 2.5 0 0 1 17.8 9M12 15v3M9 21h6"/></svg>',
  yacht: '<svg viewBox="0 0 24 24"><path d="M3 16h18l-2.5 4.5h-13z M12 16V5l7 8M12 5 6 11"/></svg>',
};

// price: market value. buy = market * 1.2. currency: 'egp' | 'usd'
const SHOP = {
  houses: { label: 'المنازل', items: [
    { id:'h1',  name:'استوديو 40 م',        spec:'وسط البلد · 1 أوضة + حمام',      icon:'house',  kind:'apt',    price:380000,    cur:'egp', inc:{v:2400,   u:'egp', per:'شهر', t:'إيجار'},   lvl:2,  rep:1 },
    { id:'h2',  name:'شقة غرفتين 95 م',      spec:'المعادي · 2 أوضة + صالة',        icon:'house',  kind:'apt',    price:950000,    cur:'egp', inc:{v:6000,   u:'egp', per:'شهر', t:'إيجار'},   lvl:4,  rep:2 },
    { id:'h3',  name:'بنتهاوس 140 م',        spec:'التجمع الخامس · روف + مسبح',     icon:'house',  kind:'apt',    price:3200000,   cur:'egp', inc:{v:18000,  u:'egp', per:'شهر', t:'إيجار'},   lvl:7,  rep:4 },
    { id:'h4',  name:'دوبلكس كومباوند 220 م',spec:'الشيخ زايد · 3 أوض + جاردن',     icon:'house',  kind:'apt',    price:7500000,   cur:'egp', inc:{v:40000,  u:'egp', per:'شهر', t:'إيجار'},   lvl:10, rep:7 },
    { id:'h5',  name:'فيلا مستقلة 450 م',    spec:'مسبح + جاردن · 5 أوض',           icon:'villa',  kind:'villa',  price:440000,    cur:'usd', inc:{v:2000,   u:'usd', per:'شهر', t:'إيجار'},   lvl:12, rep:10 },
    { id:'h6',  name:'فيلا فاخرة 800 م',     spec:'الشيخ زايد · 7 أوض + ملحق',      icon:'villa',  kind:'villa',  price:1400000,   cur:'usd', inc:{v:6000,   u:'usd', per:'شهر', t:'إيجار'},   lvl:17, rep:16 },
    { id:'h7',  name:'قصر 5 أدوار',          spec:'12 غرفة · نافورة + جراج 6',      icon:'palace', kind:'palace', price:9000000,   cur:'usd', inc:{v:35000,  u:'usd', per:'شهر', t:'إيجار'},   lvl:26, rep:28 },
    { id:'h8',  name:'قصر ملكي على النيل',   spec:'20 غرفة · رصيف خاص',             icon:'palace', kind:'palace', price:45000000,  cur:'usd', inc:{v:150000, u:'usd', per:'شهر', t:'إيجار'},   lvl:33, rep:42 },
    { id:'h9',  name:'جزيرة خاصة 2 كم²',     spec:'فيلا + مرسى + مسبح',             icon:'island', kind:'island', price:300000000, cur:'usd', inc:{v:1200000,u:'usd', per:'شهر', t:'دخل منتجع'},lvl:44, rep:60 },
    { id:'h10', name:'جزيرة الوحش 12 كم²',   spec:'أرخبيل + منتجع كامل',            icon:'island', kind:'island', price:2400000000,cur:'usd', inc:{v:9000000,u:'usd', per:'شهر', t:'دخل منتجع'},lvl:53, rep:90 },
  ]},
  factories: { label: 'المصانع', items: [
    { id:'f1',  name:'ورشة تعبئة وتغليف',  spec:'6 خطوط · 40 عامل',        icon:'factory', kind:'fsmall', price:1800000,   cur:'egp', inc:{v:420000,  u:'egp', per:'سنة', t:'صافي'}, lvl:4,  rep:2 },
    { id:'f2',  name:'مصنع طوب وبلوك',     spec:'فرن + 3 مكابس',           icon:'factory', kind:'fsmall', price:4500000,   cur:'egp', inc:{v:900000,  u:'egp', per:'سنة', t:'صافي'}, lvl:6,  rep:3 },
    { id:'f3',  name:'مصنع ملابس جاهزة',   spec:'4 خطوط · تصدير',          icon:'factory', kind:'fsmall', price:12000000,  cur:'egp', inc:{v:2400000, u:'egp', per:'سنة', t:'صافي'}, lvl:10, rep:5 },
    { id:'f4',  name:'مصنع أثاث خشبي',     spec:'ورشة 4,000 م²',           icon:'factory', kind:'fsmall', price:28000000,  cur:'egp', inc:{v:5000000, u:'egp', per:'سنة', t:'صافي'}, lvl:12, rep:6 },
    { id:'f5',  name:'مصنع مكرونة وعصائر', spec:'3 خطوط إنتاج',            icon:'factory', kind:'fsmall', price:1700000,   cur:'usd', inc:{v:272000,  u:'usd', per:'سنة', t:'صافي'}, lvl:19, rep:9 },
    { id:'f6',  name:'مصنع أسمنت',         spec:'فرن دوار + 2 طاحونة',     icon:'factory', kind:'fbig',   price:6000000,   cur:'usd', inc:{v:900000,  u:'usd', per:'سنة', t:'صافي'}, lvl:24, rep:12 },
    { id:'f7',  name:'مصنع أدوية GMP',     spec:'خط أقراص + خط شراب',      icon:'factory', kind:'fbig',   price:35000000,  cur:'usd', inc:{v:4200000, u:'usd', per:'سنة', t:'صافي'}, lvl:32, rep:20 },
    { id:'f8',  name:'مصنع تجميع هواتف',   spec:'خط SMT · 2,000 جهاز/يوم', icon:'factory', kind:'fbig',   price:120000000, cur:'usd', inc:{v:12000000,u:'usd', per:'سنة', t:'صافي'}, lvl:38, rep:30 },
    { id:'f9',  name:'مصنع شاشات وإلكترونيات', spec:'لوحات OLED · تصدير',  icon:'factory', kind:'fbig',   price:200000000, cur:'usd', inc:{v:18000000,u:'usd', per:'سنة', t:'صافي'}, lvl:41, rep:34 },
    { id:'f10', name:'مصنع ألواح شمسية',   spec:'خط 500 ميجاوات/سنة',      icon:'factory', kind:'fbig',   price:400000000, cur:'usd', inc:{v:36000000,u:'usd', per:'سنة', t:'صافي'}, lvl:45, rep:40 },
    { id:'f11', name:'مصنع تجميع سيارات',  spec:'خط 60 ألف عربية/سنة',     icon:'factory', kind:'fbig',   price:900000000, cur:'usd', inc:{v:72000000,u:'usd', per:'سنة', t:'صافي'}, lvl:49, rep:55 },
    { id:'f12', name:'حوض بناء سفن',       spec:'حوض جاف + 3 أوناش',       icon:'factory', kind:'fbig',   price:1500000000,cur:'usd', inc:{v:105000000,u:'usd',per:'سنة', t:'صافي'}, lvl:50, rep:65 },
  ]},
  vehicles: { label: 'المركبات', items: [
    { id:'v1',  name:'موتوسيكل 125cc',      spec:'موتوسيكلات · 3 لتر/100',   icon:'bike',  kind:'bike',  price:38000,    cur:'egp', inc:null, lvl:2,  rep:1 },
    { id:'v2',  name:'توكتوك 4 راكب',       spec:'3 عجل · شغل توصيل',       icon:'bike',  kind:'bike',  price:85000,    cur:'egp', inc:{v:6000, u:'egp', per:'شهر', t:'دخل'}, lvl:3, rep:1 },
    { id:'v3',  name:'موتوسيكل رياضي 600cc',spec:'موتوسيكلات · 0-100 في 3.5 ث', icon:'bike', kind:'bike', price:320000,   cur:'egp', inc:null, lvl:4,  rep:3 },
    { id:'v4',  name:'سيدان موديل قديم',    spec:'عربيات · 1998 · مستعملة', icon:'car',   kind:'car',   price:420000,   cur:'egp', inc:null, lvl:5,  rep:1 },
    { id:'v5',  name:'سيدان عائلي 2025',    spec:'عربيات · 1.6 لتر',        icon:'car',   kind:'car',   price:1750000,  cur:'egp', inc:null, lvl:7,  rep:3 },
    { id:'v6',  name:'سيدان تنفيذي فئة E',  spec:'عربيات · فول أوبشن',      icon:'car',   kind:'car',   price:136000,   cur:'usd', inc:null, lvl:9,  rep:8 },
    { id:'v7',  name:'كوبيه رياضي 911',     spec:'عربيات · 6 سلندر',        icon:'car',   kind:'car',   price:180000,   cur:'usd', inc:null, lvl:11, rep:12 },
    { id:'v8',  name:'ليموزين فاخرة',       spec:'عربيات · سائق + بروتوكول', icon:'car',  kind:'car',   price:550000,   cur:'usd', inc:null, lvl:15, rep:22 },
    { id:'v9',  name:'سوبر كار',            spec:'عربيات · 1,000 حصان',     icon:'car',   kind:'car',   price:600000,   cur:'usd', inc:null, lvl:15, rep:26 },
    { id:'v10', name:'سيسنا 172',           spec:'طائرات · 4 مقاعد · تدريب', icon:'plane', kind:'plane', price:620000,   cur:'usd', inc:null, lvl:15, rep:14 },
    { id:'v11', name:'هليكوبتر R44',        spec:'طائرات · 4 مقاعد · مروحية',icon:'plane', kind:'plane', price:780000,   cur:'usd', inc:null, lvl:16, rep:20 },
    { id:'v12', name:'توربوبروب King Air 350', spec:'طائرات · 9 مقاعد',     icon:'plane', kind:'plane', price:8000000,  cur:'usd', inc:null, lvl:26, rep:34 },
    { id:'v13', name:'جت Gulfstream G700',  spec:'طائرات · مدى 13,900 كم',  icon:'plane', kind:'plane', price:80000000, cur:'usd', inc:null, lvl:36, rep:55 },
    { id:'v14', name:'بوينغ BBJ 787',       spec:'طائرات · 40 مقعد VIP',    icon:'plane', kind:'plane', price:400000000,cur:'usd', inc:null, lvl:45, rep:80 },
  ]},
};

// sale loss by kind, fresh ownership (<3 months). {min,max} shown; applied at mid.
const SALE_LOSS = {
  apt:40, villa:45, palace:50, island:70,
  fsmall:45, fbig:55, bike:40, car:50, plane:60,
};
const SALE_FEE_PCT = 3;

/* Roulette: 9 categories, weights sum 100. Prize in usd and/or gems. */
const ROULETTE = [
  { n:1, name:'مكافآت صغيرة',  sub:'$250K · $500K · 2K GEMS · 5K GEMS', pct:40.0, pocket:'red',  prize:()=>pick([{usd:250000},{usd:500000},{gems:2000},{gems:5000}]) },
  { n:2, name:'سيارات عادية',  sub:'CAR',   pct:22.0, pocket:'red',  prize:()=>({usd:250000}) },
  { n:3, name:'أندية صغيرة',   sub:'CLUB',  pct:14.0, pocket:'black',prize:()=>({usd:500000}) },
  { n:4, name:'سيارات فارهة',  sub:'SUPERCAR', pct:10.0, pocket:'red', prize:()=>({usd:1000000}) },
  { n:5, name:'بيوت وشقق',     sub:'VILLA', pct:7.0,  pocket:'black',prize:()=>({usd:2500000}) },
  { n:6, name:'أندية كبرى',    sub:'CLUB',  pct:4.0,  pocket:'black',prize:()=>({usd:8000000}) },
  { n:7, name:'يخوت وطائرات',  sub:'YACHT · JET', pct:2.0, pocket:'black', prize:()=>({usd:25000000}) },
  { n:8, name:'قصور',          sub:'PALACE',pct:0.9,  pocket:'black',prize:()=>({usd:100000000}) },
  { n:9, name:'جزيرة خاصة',    sub:'ISLAND · 10K GEMS', pct:0.1, pocket:'gold', prize:()=>({usd:500000000, gems:10000, jackpot:true}) },
];
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }

/* ================= State ================= */
const SAVE_KEY = 'empire-save-v1';
const defaultState = () => ({
  started:false,
  wealthUsd:25000,
  gems:2000,
  rep:2,
  owned:{},          // id -> {at: timestamp}
  incomePoolUsd:0,   // uncollected income
  lastTick:Date.now(),
  spins:[],          // {cat, text, at}
  spinsToday:0,
});
let S = load();
function load(){
  try{ const raw = localStorage.getItem(SAVE_KEY); if(raw){ return Object.assign(defaultState(), JSON.parse(raw)); } }catch(e){}
  return defaultState();
}
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }

function level(){ return Math.min(60, 1 + Math.floor(S.rep / 2)); }
function toUsd(v, cur){ return cur === 'egp' ? v / EGP_PER_USD : v; }
function buyPrice(it){ return toUsd(it.price, it.cur) * 1.2; }
function saleInfo(it){
  const market = toUsd(it.price, it.cur);
  const loss = SALE_LOSS[it.kind] || 45;
  const fee = market * (1 - loss/100) * SALE_FEE_PCT/100;
  const net = market * (1 - loss/100) - fee;
  return { market, loss, fee, net };
}
function monthlyIncomeUsd(){
  let m = 0;
  for(const sec of Object.values(SHOP)) for(const it of sec.items){
    if(S.owned[it.id] && it.inc) m += toUsd(it.inc.v, it.inc.u) / (it.inc.per === 'سنة' ? 12 : 1);
  }
  return m;
}
function tickIncome(){
  const now = Date.now();
  const mins = (now - (S.lastTick || now)) / 60000;
  if(mins > 0){ S.incomePoolUsd += monthlyIncomeUsd() * (mins / (30*24*60)); S.lastTick = now; save(); }
}

/* ================= Helpers ================= */
const $ = s => document.querySelector(s);
function fmt(n, dp){
  if(n == null) return '0';
  const neg = n < 0; n = Math.abs(n);
  let s;
  if(n >= 1e9) s = trim(n/1e9, dp ?? 2) + 'B';
  else if(n >= 1e6) s = trim(n/1e6, dp ?? 2) + 'M';
  else if(n >= 1000) s = Math.round(n).toLocaleString('en-US');
  else s = trim(n, dp ?? 0);
  return (neg?'-':'') + s;
}
function trim(v, dp){ return v.toFixed(dp).replace(/\.?0+$/,''); }
function money(usd){ return '<bdi>$ ' + fmt(usd) + '</bdi>'; }
function priceLine(it){
  const v = '<bdi>' + Math.round(it.price).toLocaleString('en-US') + '</bdi>';
  if(it.cur === 'egp'){
    return v + ' <span class="cur">ج.م</span>';
  }
  return '<span class="cur">$</span> ' + v;
}
function eqLine(it){
  if(it.cur === 'egp') return '<div class="product-eq">≈ ' + money(toUsd(it.price,it.cur)) + ' · سعر 50</div>';
  return '<div class="product-eq">≈ <bdi>' + Math.round(it.price*EGP_PER_USD).toLocaleString('en-US') + '</bdi> ج.م</div>';
}
function incLine(it){
  if(!it.inc) return '<div class="product-income">بدون دخل · مركبة</div>';
  const v = '<bdi>' + fmt(it.inc.v) + '</bdi> ' + (it.inc.u==='egp'?'ج.م':'$') + '/' + it.inc.per;
  return '<div class="product-income">' + it.inc.t + ' ' + v + '</div>';
}
function toast(msg, err){
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(), 2600);
}
function cardName(lvl){
  if(lvl >= 50) return 'كارت 6 - بلاتينيوم';
  if(lvl >= 40) return 'كارت 5 - بلاك';
  if(lvl >= 30) return 'كارت 4 - جولد';
  if(lvl >= 20) return 'كارت 3 - سيلفر';
  if(lvl >= 10) return 'كارت 2 - كلاسيك';
  return 'كارت 1 - برونز';
}

/* ================= HUD ================= */
function renderHud(){
  const lvl = level();
  $('#hud-level').textContent = lvl;
  $('#hud-level-2').textContent = lvl + ' من 60';
  $('#hud-wealth').textContent = '$ ' + fmt(S.wealthUsd);
  $('#hud-card').textContent = cardName(lvl);
  const nextRep = lvl * 2; // rep needed for next level
  $('#hud-next').textContent = 'المستوى التالي: سمعة ' + nextRep;
  $('#hud-progress').style.width = Math.min(100, (S.rep / nextRep) * 100) + '%';
}

/* ================= Router ================= */
const ROUTES = ['home','empire','map','shop','tasks','champs','settings','roulette'];
let current = 'home';
function go(route){
  if(!ROUTES.includes(route)) route = 'home';
  current = route;
  location.hash = '#/' + route;
  render();
}
window.addEventListener('hashchange', () => {
  const r = location.hash.replace('#/','') || 'home';
  if(ROUTES.includes(r) && r !== current){ current = r; render(); }
});

document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => go(b.dataset.route)));

/* ================= Screens ================= */
function render(){
  tickIncome();
  renderHud();
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.route === current));
  const el = $('#screen');
  el.scrollTop = 0;
  if(current === 'home') el.innerHTML = viewHome();
  else if(current === 'empire') el.innerHTML = viewEmpire();
  else if(current === 'shop') el.innerHTML = viewShop();
  else if(current === 'roulette') el.innerHTML = viewRoulette();
  else el.innerHTML = viewSoon(current);
  bind(current);
}

function viewSoon(r){
  const names = { map:'الخريطة', tasks:'المهام', champs:'البطولات', settings:'الإعدادات' };
  return '<div class="soon"><div class="big">🏗️</div><b>' + (names[r]||'') + '</b>الشاشة دي في الشريحة الجاية من البناء.<br>المتجر ولفة الحظ والرئيسية شغالين دلوقتي.</div>';
}

/* ---- Home ---- */
function viewHome(){
  const inc = monthlyIncomeUsd();
  return `
  <div class="gems-strip">
    <div class="gems-info">
      <div class="gem-ico"></div>
      <div>
        <div class="gems-count"><bdi>${fmt(S.gems)}</bdi></div>
        <div class="gems-label">جوهرة · تعادل ${money(S.gems*GEM_PRICE_USD)}</div>
      </div>
    </div>
    <div class="gems-btns">
      <button class="chip-btn" id="btn-convert" type="button">تحويل</button>
      <button class="chip-btn ghost" id="btn-go-roulette" type="button">لفّة الحظ</button>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">الرئيسية</div>
        <div class="panel-sub">من الشارع إلى الإمبراطورية · قراراتك هي اللي بترفعك</div>
      </div>
    </div>
    <div class="grid3">
      <div class="stat-box"><div class="v">${money(S.wealthUsd)}</div><div class="l">كاش</div></div>
      <div class="stat-box"><div class="v">${money(inc)}</div><div class="l">دخل / شهر</div></div>
      <div class="stat-box"><div class="v"><bdi>${S.rep}</bdi></div><div class="l">سمعة</div></div>
    </div>
    <div style="margin-top:10px">
      <button class="gold-btn" id="btn-collect" type="button" ${S.incomePoolUsd < 1 ? 'disabled' : ''}>
        تحصيل الدخل · ${money(S.incomePoolUsd)}
      </button>
    </div>
  </div>

  <div class="entry-cards">
    <button class="entry-card" data-go="shop" type="button"><b>المتجر</b><span>منازل · مصانع · مركبات — الأرخص للأغلى</span></button>
    <button class="entry-card" data-go="roulette" type="button"><b>لفّة الحظ <span class="tag-luck">حظ</span></b><span>1,000 جوهرة اللفة · جدول احتمالات معلن</span></button>
    <button class="entry-card" data-go="empire" type="button"><b>إمبراطوريتي</b><span>أصولك وتوزيعها وعائدها</span></button>
    <button class="entry-card" data-go="champs" type="button"><b>نزالات UFC <span class="tag-luck">حظ</span></b><span>رهانات بالإحصائيات — في الشريحة الجاية</span></button>
  </div>`;
}

/* ---- Empire ---- */
function viewEmpire(){
  const ownedItems = [];
  for(const sec of Object.values(SHOP)) for(const it of sec.items)
    if(S.owned[it.id]) ownedItems.push({ it, sec: sec.label });
  const totalVal = ownedItems.reduce((a,o)=>a + toUsd(o.it.price,o.it.cur), 0);
  const inc = monthlyIncomeUsd();
  const bySec = {};
  for(const o of ownedItems) bySec[o.sec] = (bySec[o.sec]||0) + toUsd(o.it.price,o.it.cur);
  const maxSec = Math.max(1, ...Object.values(bySec));
  let sectors = '';
  for(const [label, v] of Object.entries(bySec)){
    sectors += `<div class="sector"><div class="sector-head"><span>${label}</span><b>${money(v)}</b></div>
      <div class="sector-bar"><i style="width:${Math.max(3, v/maxSec*100)}%"></i></div></div>`;
  }
  const best = ownedItems.slice().sort((a,b)=>toUsd(b.it.price,b.it.cur)-toUsd(a.it.price,a.it.cur))[0];
  return `
  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">إمبراطوريتي</div>
        <div class="panel-sub"><bdi>${ownedItems.length}</bdi> أصل مملوك · بيانات اللعبة</div>
      </div>
      <div style="text-align:start">
        <div style="font-size:10px;color:var(--text-muted)">قيمة الإمبراطورية</div>
        <div style="font-size:20px;font-weight:700;color:#fff">${money(totalVal + S.wealthUsd)}</div>
      </div>
    </div>
    <div class="grid3">
      <div class="stat-box"><div class="v"><bdi>${ownedItems.length}</bdi></div><div class="l">الأصول</div></div>
      <div class="stat-box"><div class="v">${money(inc)}</div><div class="l">دخل / شهر</div></div>
      <div class="stat-box"><div class="v"><bdi>${S.rep}</bdi></div><div class="l">سمعة</div></div>
    </div>
    ${ownedItems.length === 0 ? '<div class="soon" style="margin-top:24px"><b>لسه مفيش أصول</b>ابدأ من المتجر — أرخص أصل هو خطوتك الأولى من الشارع.</div>' : sectors}
    ${best ? `<div class="best-project"><span>أغلى أصل</span><b>${best.it.name} · ${money(toUsd(best.it.price,best.it.cur))}</b></div>` : ''}
  </div>`;
}

/* ---- Shop ---- */
let shopCat = 'houses';
function viewShop(){
  const sec = SHOP[shopCat];
  const tabs = Object.entries(SHOP).map(([k,v]) =>
    `<button class="shop-tab ${k===shopCat?'active':''}" data-cat="${k}" type="button">${v.label}</button>`).join('');
  const cards = sec.items.map(it => {
    const owned = !!S.owned[it.id];
    const locked = level() < it.lvl;
    const buy = buyPrice(it);
    const afford = S.wealthUsd >= buy;
    return `
    <div class="product">
      <div class="product-art" style="background:${artBg(it.kind)}">
        ${ICONS[it.icon]}
        ${owned ? '<span class="owned-chip">مِلكك</span>' : (locked ? `<span class="lvl-chip">مستوى <bdi>${it.lvl}</bdi></span>` : '')}
      </div>
      <div class="product-body">
        <div class="product-name">${it.name}</div>
        <div class="product-spec">${it.spec}</div>
        <div class="product-price">${priceLine(it)}</div>
        ${eqLine(it)}
        ${incLine(it)}
        <div class="product-income">سمعة <bdi>+${it.rep}</bdi></div>
        <div class="product-btns">
          <button class="p-sell ${owned?'owned':''}" data-sell="${it.id}" type="button" ${owned?'':'disabled'}>بيع</button>
          <button class="p-buy" data-buy="${it.id}" type="button" ${(!owned && !locked && afford)?'':'disabled'}>${owned?'مِلكك':'شراء'}</button>
        </div>
      </div>
    </div>`;
  }).join('');
  return `
  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">المتجر <span style="font-size:12px;color:var(--gold-dim)">/ SHOP</span></div>
        <div class="panel-sub">أصول مملوكة وأصول متاحة للشراء · الأسعار بالدولار، والجنيه على 50 للدولار</div>
      </div>
      <div style="text-align:start">
        <div class="balance-line">رصيدك</div>
        <b>${money(S.wealthUsd)}</b>
      </div>
    </div>
    <div class="shop-tabs">${tabs}</div>
    <div class="shop-list">${cards}</div>
  </div>`;
}
function artBg(kind){
  const m = {
    apt:'linear-gradient(150deg,#2a2113,#0d1017)', villa:'linear-gradient(150deg,#1d2716,#0d1017)',
    palace:'linear-gradient(150deg,#2b1a2e,#0d1017)', island:'linear-gradient(150deg,#0f2b2e,#0d1017)',
    fsmall:'linear-gradient(150deg,#26201a,#0d1017)', fbig:'linear-gradient(150deg,#1a2430,#0d1017)',
    bike:'linear-gradient(150deg,#241d20,#0d1017)', car:'linear-gradient(150deg,#152430,#0d1017)',
    plane:'linear-gradient(150deg,#101d2e,#0d1017)',
  };
  return m[kind] || 'linear-gradient(150deg,#1a2029,#0d1017)';
}

function findItem(id){
  for(const sec of Object.values(SHOP)) for(const it of sec.items) if(it.id === id) return it;
  return null;
}

/* ---- Buy / sell modals ---- */
function openBuy(id){
  const it = findItem(id); if(!it) return;
  const buy = buyPrice(it);
  const s = saleInfo(it);
  const payback = it.inc ? (buy / (toUsd(it.inc.v, it.inc.u) / (it.inc.per==='سنة'?12:1))).toFixed(1) : null;
  openModal(`
    <div class="modal-title">قرار الشراء — ${it.name}</div>
    <div class="modal-sub">${it.spec} · كل الأرقام قبل ما تدفع</div>
    <div class="decision-block">
      <div class="d-row"><span class="k">قيمة السوق</span><span class="v">${money(toUsd(it.price,it.cur))}</span></div>
      <div class="d-row"><span class="k">سعر الشراء (+20% هامش لعبة)</span><span class="v gold">${money(buy)}</span></div>
      ${it.inc ? `<div class="d-row"><span class="k">${it.inc.t}</span><span class="v"><bdi>${fmt(it.inc.v)}</bdi> ${it.inc.u==='egp'?'ج.م':'$'} / ${it.inc.per}</span></div>` : ''}
      ${payback ? `<div class="d-row"><span class="k">فترة الاسترداد</span><span class="v"><bdi>${payback}</bdi> شهر</span></div>` : ''}
      <div class="d-row"><span class="k">سمعة</span><span class="v">+<bdi>${it.rep}</bdi></span></div>
      <div class="d-row"><span class="k">خسارة البيع لو ندمت</span><span class="v red"><bdi>${s.loss}%</bdi> + رسوم <bdi>${SALE_FEE_PCT}%</bdi></span></div>
      <div class="d-row"><span class="k">رصيدك بعد الشراء</span><span class="v">${money(S.wealthUsd - buy)}</span></div>
    </div>
    <div class="modal-btns">
      <button class="dark-btn" id="m-cancel" type="button">إلغاء</button>
      <button class="gold-btn" id="m-confirm" type="button">تأكيد الشراء · ${money(buy)}</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  $('#m-confirm').onclick = () => {
    if(S.wealthUsd < buyPrice(it)){ toast('رصيدك مش كفاية', true); closeModal(); return; }
    S.wealthUsd -= buyPrice(it);
    S.rep += it.rep;
    S.owned[it.id] = { at: Date.now() };
    save(); closeModal(); render();
    toast('مبروك! ' + it.name + ' بقت ملكك');
  };
}
function openSell(id){
  const it = findItem(id); if(!it || !S.owned[id]) return;
  const s = saleInfo(it);
  openModal(`
    <div class="modal-title">تأكيد البيع — ${it.name}</div>
    <div class="modal-sub">البيع الإجباري بيخسّر. الأرقام قدامك قبل ما تأكد.</div>
    <div class="decision-block">
      <div class="d-row"><span class="k">قيمة السوق النهارده</span><span class="v">${money(s.market)}</span></div>
      <div class="d-row"><span class="k">خصم البيع (ملكية أقل من 3 شهور)</span><span class="v red">-<bdi>${s.loss}%</bdi></span></div>
      <div class="d-row"><span class="k">مصاريف نقل ملكية</span><span class="v red">-<bdi>${SALE_FEE_PCT}%</bdi></span></div>
      <div class="d-row"><span class="k">الصافي في إيدك</span><span class="v green">${money(s.net)}</span></div>
      <div class="d-row"><span class="k">السمعة هتنزل</span><span class="v red">-<bdi>${it.rep}</bdi></span></div>
    </div>
    <div class="modal-btns">
      <button class="dark-btn" id="m-cancel" type="button">إلغاء</button>
      <button class="gold-btn" id="m-confirm" type="button">تأكيد البيع · ${money(s.net)}</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  $('#m-confirm').onclick = () => {
    S.wealthUsd += s.net;
    S.rep = Math.max(0, S.rep - it.rep);
    delete S.owned[id];
    save(); closeModal(); render();
    toast('اتباعت. الصافي ' + fmt(s.net) + '$ في رصيدك');
  };
}
function openConvert(){
  const maxGems = Math.floor(S.wealthUsd / GEM_PRICE_USD);
  openModal(`
    <div class="modal-title">تحويل دولار لجواهر</div>
    <div class="modal-sub"><bdi>1</bdi> جوهرة = <bdi>$ 100</bdi> · رصيدك يكفي لـ <bdi>${fmt(maxGems)}</bdi> جوهرة</div>
    <div class="decision-block">
      <div class="d-row"><span class="k">جواهرك دلوقتي</span><span class="v gold"><bdi>${fmt(S.gems)}</bdi></span></div>
      <div class="d-row"><span class="k">لفّة الحظ بتكلف</span><span class="v"><bdi>${SPIN_COST_GEMS}</bdi> جوهرة</span></div>
    </div>
    <div class="grid2">
      <button class="dark-btn cv" data-g="1000" type="button" ${maxGems<1000?'disabled':''}>+1,000 جوهرة<br><small>$ 100K</small></button>
      <button class="dark-btn cv" data-g="5000" type="button" ${maxGems<5000?'disabled':''}>+5,000 جوهرة<br><small>$ 500K</small></button>
    </div>
    <div class="modal-btns" style="margin-top:10px">
      <button class="dark-btn" id="m-cancel" type="button">قفل</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  document.querySelectorAll('.cv').forEach(b => b.onclick = () => {
    const g = +b.dataset.g;
    const cost = g * GEM_PRICE_USD;
    if(S.wealthUsd < cost){ toast('رصيدك مش كفاية', true); return; }
    S.wealthUsd -= cost; S.gems += g;
    save(); closeModal(); render();
    toast('+' + fmt(g) + ' جوهرة');
  });
}

/* ---- Roulette ---- */
function viewRoulette(){
  const hist = S.spins.slice(0, 10).map(sp =>
    `<div class="history-item"><span>${sp.text}</span><span class="amt">${sp.amt}</span><span class="when">${sp.when}</span></div>`).join('');
  return `
  <div class="gems-strip">
    <div class="gems-info">
      <div class="gem-ico"></div>
      <div>
        <div class="gems-count"><bdi>${fmt(S.gems)}</bdi></div>
        <div class="gems-label">جوهرة</div>
      </div>
    </div>
    <div class="gems-btns">
      <button class="chip-btn" id="btn-convert" type="button">تحويل</button>
      <button class="chip-btn ghost" id="btn-odds" type="button">جدول الاحتمالات</button>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">لفّة الحظ <span class="tag-luck">حظ</span></div>
        <div class="panel-sub"><bdi>1,000</bdi> جوهرة اللفة · الكورة تختار جايزتك من كل المتجر</div>
      </div>
      <div class="luck-today">حظّك اليوم<br><b><bdi>${luckToday()}%</bdi></b></div>
    </div>
    <div class="wheel-wrap">
      <div class="wheel-needle"></div>
      <canvas id="wheel" width="840" height="840"></canvas>
    </div>
    <div class="rarity-row">
      <div class="rarity-box"><div class="p"><bdi>62%</bdi></div><div class="t">شائع</div></div>
      <div class="rarity-box"><div class="p"><bdi>30%</bdi></div><div class="t">نادر</div></div>
      <div class="rarity-box"><div class="p"><bdi>8%</bdi></div><div class="t">أسطوري</div></div>
    </div>
    <button class="gold-btn spin-btn" id="btn-spin" type="button" ${S.gems < SPIN_COST_GEMS ? 'disabled' : ''}>
      لِف الآن · <bdi>${SPIN_COST_GEMS.toLocaleString('en-US')}</bdi> جوهرة
    </button>
    <button class="dark-btn" id="btn-odds2" type="button" style="margin-top:8px">جدول الاحتمالات الكامل</button>
    <div class="panel-sub" style="text-align:center;margin-top:10px">الجوائز داخل اللعبة فقط · لا مال حقيقي · الاحتمال يتناسب عكسيًا مع سعر الجايزة</div>
    ${hist ? '<div class="history">' + hist + '</div>' : ''}
  </div>`;
}
function luckToday(){
  const d = new Date();
  return 55 + ((d.getDate() * 7 + S.spinsToday * 13) % 30);
}

/* wheel pockets: 37 pockets built from categories */
const POCKETS = (() => {
  // distribution across 37 pockets (approximate the odds on the wheel face)
  const plan = [ {c:1,n:15}, {c:2,n:8}, {c:3,n:5}, {c:4,n:4}, {c:5,n:2}, {c:6,n:1}, {c:7,n:1}, {c:8,n:1}, {c:9,n:1} ];
  // 15+8+5+4+2+1+1+1+1 = 38 -> trim one from cat1
  plan[0].n = 14;
  const arr = [];
  const labels = {1:['$250K','$500K','2K G','5K G'],2:['CAR'],3:['CLUB'],4:['SUPER'],5:['VILLA'],6:['CLUB+'],7:['YACHT'],8:['PALACE'],9:['ISLAND']};
  let k = 0;
  for(const p of plan) for(let i=0;i<p.n;i++){ arr.push({ cat:p.c, label: labels[p.c][i % labels[p.c].length] }); k++; }
  // interleave for a wheel look
  const out = []; const pool = arr.slice();
  // simple deterministic shuffle
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  while(pool.length){ out.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]); }
  return out;
})();

let wheelAngle = 0, spinning = false;
function drawWheel(angle){
  const cv = document.getElementById('wheel'); if(!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, R = W/2, cx = R, cy = R;
  ctx.clearRect(0,0,W,W);
  const n = POCKETS.length, arc = Math.PI*2/n;
  // outer rim
  ctx.beginPath(); ctx.arc(cx,cy,R-4,0,Math.PI*2);
  ctx.fillStyle = '#3d2f10'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,R-14,0,Math.PI*2);
  ctx.fillStyle = '#c8993c'; ctx.fill();
  const rOut = R-22, rIn = R*0.42;
  for(let i=0;i<n;i++){
    const a0 = angle + i*arc, a1 = a0 + arc;
    const p = POCKETS[i];
    ctx.beginPath();
    ctx.moveTo(cx + rIn*Math.cos(a0), cy + rIn*Math.sin(a0));
    ctx.arc(cx,cy,rOut,a0,a1);
    ctx.closePath();
    ctx.fillStyle = p.cat===9 ? '#d4af37' : (i%2===0 ? '#151a22' : '#7a1f1f');
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,194,115,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    // label
    ctx.save();
    ctx.translate(cx,cy); ctx.rotate(a0 + arc/2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = p.cat===9 ? '#3a2a05' : '#e8dcc0';
    ctx.font = '700 20px "Noto Kufi Arabic", sans-serif';
    ctx.save();
    ctx.translate((rIn+rOut)/2, 0); ctx.rotate(Math.PI/2);
    ctx.fillText(p.label, 0, 0, rOut-rIn-14);
    ctx.restore(); ctx.restore();
  }
  // hub
  const grd = ctx.createRadialGradient(cx,cy,10,cx,cy,rIn);
  grd.addColorStop(0,'#f3d894'); grd.addColorStop(1,'#8a6a25');
  ctx.beginPath(); ctx.arc(cx,cy,rIn,0,Math.PI*2); ctx.fillStyle = grd; ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,rIn*0.32,0,Math.PI*2); ctx.fillStyle = '#2b1e05'; ctx.fill();
  ctx.fillStyle = '#f3d894';
  ctx.font = '900 44px Cinzel, serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('E', cx, cy+2);
}

function weightedCat(){
  let r = Math.random()*100;
  for(const c of ROULETTE){ if((r -= c.pct) <= 0) return c; }
  return ROULETTE[0];
}

function spin(){
  if(spinning) return;
  if(S.gems < SPIN_COST_GEMS){ toast('جواهرك مش كفاية — حوّل من رصيدك', true); return; }
  spinning = true;
  S.gems -= SPIN_COST_GEMS; S.spinsToday++;
  const cat = weightedCat();
  const prize = cat.prize();
  save(); renderHud();
  const btn = $('#btn-spin'); if(btn){ btn.disabled = true; btn.textContent = 'بتلف...'; }

  // pick a target pocket of that category
  const idxs = POCKETS.map((p,i)=>p.cat===cat.n?i:-1).filter(i=>i>=0);
  const target = idxs[Math.floor(Math.random()*idxs.length)];
  const n = POCKETS.length, arc = Math.PI*2/n;
  // needle is at -90deg (top). Land pocket center at top.
  const targetAngle = -Math.PI/2 - (target + 0.5)*arc;
  const turns = 6 + Math.random()*2;
  const start = wheelAngle % (Math.PI*2);
  let end = targetAngle + Math.PI*2*turns;
  while(end < start + Math.PI*2*5) end += Math.PI*2;
  const dur = 5200, t0 = performance.now();
  function frame(t){
    const p = Math.min(1, (t - t0)/dur);
    const e = 1 - Math.pow(1-p, 3.2); // easeOut
    wheelAngle = start + (end - start)*e;
    drawWheel(wheelAngle);
    if(p < 1) requestAnimationFrame(frame);
    else finishSpin(cat, prize);
  }
  requestAnimationFrame(frame);
}

function finishSpin(cat, prize){
  spinning = false;
  let amt = [], text = cat.name;
  if(prize.usd){ S.wealthUsd += prize.usd; amt.push('$ ' + fmt(prize.usd)); }
  if(prize.gems){ S.gems += prize.gems; amt.push(fmt(prize.gems) + ' جوهرة'); }
  const now = new Date();
  S.spins.unshift({ text, amt: '+' + amt.join(' + '), when: now.getHours() + ':' + String(now.getMinutes()).padStart(2,'0') });
  S.spins = S.spins.slice(0, 20);
  save(); render();
  // win overlay
  const ov = document.createElement('div');
  ov.className = 'win-overlay';
  ov.innerHTML = `<div class="win-card">
    <div class="cat">${prize.jackpot ? '🏆 JACKPOT — الجيب الذهبي' : 'الكورة وقفت عند: ' + cat.name}</div>
    <div class="prize">${amt.join('<br>')}</div>
    <div class="newbal">ثروتك دلوقتي ${money(S.wealthUsd)} · جواهرك <bdi>${fmt(S.gems)}</bdi></div>
    <button class="gold-btn" type="button">خد الجايزة</button>
  </div>`;
  ov.querySelector('button').onclick = () => ov.remove();
  ov.addEventListener('click', e => { if(e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
}

function openOdds(){
  const rows = ROULETTE.map(c => `
    <div class="odds-row">
      <span class="odds-num ${c.n===9?'jackpot':''}"><bdi>${c.n}</bdi></span>
      <div class="odds-info">
        <div class="odds-name">${c.name}</div>
        <div class="odds-sub"><bdi>${c.sub}</bdi></div>
        <div class="odds-bar"><i style="width:${Math.max(2, c.pct)}%"></i></div>
      </div>
      <span class="odds-pct"><bdi>${c.pct}%</bdi></span>
    </div>`).join('');
  openModal(`
    <div class="modal-title">جدول الاحتمالات <span class="tag-luck">حظ</span></div>
    <div class="modal-sub"><bdi>9</bdi> فئات · مجموع الاحتمالات <bdi>100%</bdi> · السيرفر بيحدد النتيجة · نفس الجدول لكل لفة ولا يتغيّر بحسب الرصيد أو المستوى</div>
    ${rows}
    <div class="decision-block" style="margin-top:12px">
      <div class="d-row"><span class="k">الجيوب الحمراء</span><span class="v">أموال وجواهر</span></div>
      <div class="d-row"><span class="k">الجيوب السوداء</span><span class="v">أصول: سيارات، أندية، بيوت، قصور، جزيرة</span></div>
      <div class="d-row"><span class="k">الجيب الذهبي</span><span class="v gold">JACKPOT أعلى جايزة · <bdi>0.1%</bdi> فقط</span></div>
    </div>
    <div class="modal-btns"><button class="dark-btn" id="m-cancel" type="button">قفل</button></div>`);
  $('#m-cancel').onclick = closeModal;
}

/* ================= Modal / misc ================= */
function openModal(html){
  $('#modal-root').classList.remove('hidden');
  $('#modal-card').innerHTML = html;
}
function closeModal(){ $('#modal-root').classList.add('hidden'); }
document.querySelector('.modal-back').addEventListener('click', closeModal);

function bind(route){
  if(route === 'home'){
    const c = $('#btn-convert'); if(c) c.onclick = openConvert;
    const r = $('#btn-go-roulette'); if(r) r.onclick = () => go('roulette');
    const col = $('#btn-collect');
    if(col) col.onclick = () => {
      if(S.incomePoolUsd < 1) return;
      const v = S.incomePoolUsd; S.incomePoolUsd = 0; S.wealthUsd += v;
      save(); render(); toast('اتحصّل ' + fmt(v) + '$');
    };
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  }
  if(route === 'shop'){
    document.querySelectorAll('.shop-tab').forEach(b => b.onclick = () => { shopCat = b.dataset.cat; render(); });
    document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => openBuy(b.dataset.buy));
    document.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => openSell(b.dataset.sell));
  }
  if(route === 'roulette'){
    drawWheel(wheelAngle);
    const s = $('#btn-spin'); if(s) s.onclick = spin;
    const o = $('#btn-odds'); if(o) o.onclick = openOdds;
    const o2 = $('#btn-odds2'); if(o2) o2.onclick = openOdds;
    const c = $('#btn-convert'); if(c) c.onclick = openConvert;
  }
}

/* ================= Boot ================= */
$('#intro-enter').addEventListener('click', () => {
  S.started = true; save();
  const i = $('#intro');
  i.classList.add('entered');
  setTimeout(()=>{ i.remove(); }, 550);
  $('#app').classList.remove('hidden');
  const r = location.hash.replace('#/','');
  go(ROUTES.includes(r) ? r : 'home');
});
if(new URLSearchParams(location.search).has('skip')){ S.started = true; save(); }
if(S.started){
  $('#intro').remove();
  $('#app').classList.remove('hidden');
  const r = location.hash.replace('#/','');
  go(ROUTES.includes(r) ? r : 'home');
}
// passive income ticker
setInterval(() => { tickIncome(); if(current === 'home') render(); }, 30000);
