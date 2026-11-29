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
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
  laptop: '<svg viewBox="0 0 24 24"><rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/></svg>',
  bank: '<svg viewBox="0 0 24 24"><path d="M3 9.5 12 4l9 5.5M4 10v8M8 10v8M12 10v8M16 10v8M20 10v8M2.5 21h19"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path d="M7 3h10l4 6-9 12L3 9z M3 9h18M12 21 8.5 9l2-6M12 21 15.5 9l-2-6"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>',
  landmark: '<svg viewBox="0 0 24 24"><path d="M12 2.5 15.5 9h-2L14.5 19h-5L10.5 9h-2z"/><path d="M5 21.5h14M9 13.5h6"/></svg>',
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
    { id:'h11', name:'شاليه 120 م على البحر', spec:'الساحل الشمالي · فيو مباشر',    icon:'villa',  kind:'villa',  price:12000000,  cur:'egp', inc:{v:120000, u:'egp', per:'شهر', t:'إيجار موسمي'}, lvl:11, rep:8 },
    { id:'h5',  name:'فيلا مستقلة 450 م',    spec:'مسبح + جاردن · 5 أوض',           icon:'villa',  kind:'villa',  price:440000,    cur:'usd', inc:{v:2000,   u:'usd', per:'شهر', t:'إيجار'},   lvl:12, rep:10 },
    { id:'h6',  name:'فيلا فاخرة 800 م',     spec:'الشيخ زايد · 7 أوض + ملحق',      icon:'villa',  kind:'villa',  price:1400000,   cur:'usd', inc:{v:6000,   u:'usd', per:'شهر', t:'إيجار'},   lvl:17, rep:16 },
    { id:'h12', name:'فيلا جولف 1,100 م',    spec:'قطامية ديونز · فيو الجولف',      icon:'villa',  kind:'villa',  price:2500000,   cur:'usd', inc:{v:11000,  u:'usd', per:'شهر', t:'إيجار'},   lvl:21, rep:20 },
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
  phones: { label: 'الهواتف', items: [
    { id:'p1', name:'ردمي نوت 14',        spec:'شاشة 120Hz · بطارية يومين',   icon:'phone', kind:'phone', price:8500,   cur:'egp', inc:null, lvl:1, rep:1 },
    { id:'p2', name:'جالاكسي A16',        spec:'كاميرا 50MP · مقاومة مية',    icon:'phone', kind:'phone', price:14000,  cur:'egp', inc:null, lvl:1, rep:1 },
    { id:'p3', name:'هونر X9c',           spec:'جسم ضد الكسر · شحن سريع',     icon:'phone', kind:'phone', price:21000,  cur:'egp', inc:null, lvl:2, rep:1 },
    { id:'p4', name:'بيكسل 9a',           spec:'كاميرا AI · تحديثات 7 سنين',  icon:'phone', kind:'phone', price:27000,  cur:'egp', inc:null, lvl:2, rep:1 },
    { id:'p5', name:'شاومي 14T',          spec:'عدسات لايكا · 144Hz',         icon:'phone', kind:'phone', price:38000,  cur:'egp', inc:null, lvl:3, rep:1 },
    { id:'p10', name:'هواوي ميت 70',      spec:'كاميرا XMAGE · شاشة LTPO',    icon:'phone', kind:'phone', price:45000,  cur:'egp', inc:null, lvl:3, rep:2 },
    { id:'p6', name:'آيفون 16',           spec:'شريحة A18 · زر الكاميرا',     icon:'phone', kind:'phone', price:52000,  cur:'egp', inc:null, lvl:3, rep:2 },
    { id:'p11', name:'ون بلس 13',         spec:'Snapdragon Elite · شحن 100W', icon:'phone', kind:'phone', price:60000,  cur:'egp', inc:null, lvl:4, rep:2 },
    { id:'p7', name:'جالاكسي S25',        spec:'Snapdragon Elite · Galaxy AI', icon:'phone', kind:'phone', price:68000, cur:'egp', inc:null, lvl:4, rep:2 },
    { id:'p8', name:'آيفون 17 برو',       spec:'تيتانيوم · تبريد بخاري',      icon:'phone', kind:'phone', price:82000,  cur:'egp', inc:null, lvl:5, rep:2 },
    { id:'p9', name:'جالاكسي S26 ألترا',  spec:'زوم 100x · قلم S Pen',        icon:'phone', kind:'phone', price:95000,  cur:'egp', inc:null, lvl:5, rep:3 },
  ]},
  laptops: { label: 'اللابتوبات', items: [
    { id:'l1', name:'لينوفو IdeaPad Slim', spec:'Ryzen 5 · شغل خفيف',         icon:'laptop', kind:'laptop', price:450,  cur:'usd', inc:{v:2.5,  u:'usd', per:'شهر', t:'بونص دخل'}, lvl:2, rep:1 },
    { id:'l2', name:'إتش بي بافيليون 15',  spec:'Core i5 · شاشة IPS',         icon:'laptop', kind:'laptop', price:700,  cur:'usd', inc:{v:4.5,    u:'usd', per:'شهر', t:'بونص دخل'}, lvl:3, rep:1 },
    { id:'l3', name:'ديل انسبايرون 14',    spec:'Core Ultra · جسم معدن',      icon:'laptop', kind:'laptop', price:800,  cur:'usd', inc:{v:6,  u:'usd', per:'شهر', t:'بونص دخل'}, lvl:4, rep:1 },
    { id:'l4', name:'أسوس فيفوبوك برو',    spec:'OLED · RTX 4050',            icon:'laptop', kind:'laptop', price:1200, cur:'usd', inc:{v:10.5,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:5, rep:1 },
    { id:'l5', name:'ماك بوك اير M4',      spec:'بطارية 18 ساعة · صامت',      icon:'laptop', kind:'laptop', price:1300, cur:'usd', inc:{v:13,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:6, rep:2 },
    { id:'l6', name:'لينوفو ليجيون 5',     spec:'RTX 4070 · تبريد مزدوج',     icon:'laptop', kind:'laptop', price:1800, cur:'usd', inc:{v:20.5,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:7, rep:2 },
    { id:'l7', name:'ماك بوك برو 14 M4',   spec:'شاشة XDR · 24GB رام',        icon:'laptop', kind:'laptop', price:2100, cur:'usd', inc:{v:26.5,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:8, rep:2 },
    { id:'l8', name:'أسوس ROG Strix 18',   spec:'RTX 4080 · 240Hz',           icon:'laptop', kind:'laptop', price:3100, cur:'usd', inc:{v:42.5,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:9, rep:3 },
    { id:'l9', name:'وركستيشن ZBook Fury', spec:'RTX 5000 Ada · 128GB رام',   icon:'laptop', kind:'laptop', price:5000, cur:'usd', inc:{v:75,   u:'usd', per:'شهر', t:'بونص دخل'}, lvl:10, rep:3 },
  ]},
  clubs: { label: 'الأندية', items: [
    { id:'c1',  name:'ريال مدريد',        spec:'إسبانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:6600000000, cur:'usd', inc:{v:1320000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:45, rep:53 },
    { id:'c2',  name:'مانشستر سيتي',      spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:5400000000, cur:'usd', inc:{v:1134000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:42, rep:43 },
    { id:'c3',  name:'مانشستر يونايتد',   spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:5100000000, cur:'usd', inc:{v:1122000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:41, rep:41 },
    { id:'c4',  name:'برشلونة',           spec:'إسبانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:4900000000, cur:'usd', inc:{v:1127000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:40, rep:39 },
    { id:'c5',  name:'ليفربول',           spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:4700000000, cur:'usd', inc:{v:1128000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:39, rep:38 },
    { id:'c6',  name:'بايرن ميونخ',       spec:'ألمانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:4300000000, cur:'usd', inc:{v:1075000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:38, rep:34 },
    { id:'c7',  name:'باريس سان جيرمان',  spec:'فرنسا · قيمة ترانسفرماركت (مرجع)',   icon:'club', kind:'club', price:4100000000, cur:'usd', inc:{v:1066000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:37, rep:33 },
    { id:'c8',  name:'أرسنال',            spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:3900000000, cur:'usd', inc:{v:1053000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:36, rep:31 },
    { id:'c9',  name:'تشيلسي',            spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:3400000000, cur:'usd', inc:{v:1020000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:34, rep:27 },
    { id:'c10', name:'توتنهام',           spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:2900000000, cur:'usd', inc:{v:901636000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:32, rep:23 },
    { id:'c11', name:'يوفنتوس',           spec:'إيطاليا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:2400000000, cur:'usd', inc:{v:772364000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:30, rep:19 },
    { id:'c12', name:'إنتر ميلان',        spec:'إيطاليا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:2200000000, cur:'usd', inc:{v:732000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:29, rep:18 },
    { id:'c13', name:'إيه سي ميلان',      spec:'إيطاليا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:2000000000, cur:'usd', inc:{v:687273000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:28, rep:16 },
    { id:'c14', name:'بوروسيا دورتموند',  spec:'ألمانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1900000000, cur:'usd', inc:{v:673636000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:27, rep:15 },
    { id:'c15', name:'أتلتيكو مدريد',     spec:'إسبانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1800000000, cur:'usd', inc:{v:657818000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:26, rep:14 },
    { id:'c16', name:'نيوكاسل',           spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1500000000, cur:'usd', inc:{v:564545000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:24, rep:12 },
    { id:'c17', name:'أستون فيلا',        spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1200000000, cur:'usd', inc:{v:464727000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:22, rep:10 },
    { id:'c18', name:'وست هام',           spec:'إنجلترا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1100000000, cur:'usd', inc:{v:438000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:21, rep:9 },
    { id:'c19', name:'نابولي',            spec:'إيطاليا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:1000000000, cur:'usd', inc:{v:409091000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:20, rep:8 },
    { id:'c20', name:'روما',              spec:'إيطاليا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:950000000,  cur:'usd', inc:{v:399000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:19, rep:8 },
    { id:'c21', name:'لايبزيج',           spec:'ألمانيا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:900000000,  cur:'usd', inc:{v:432000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:18, rep:7 },
    { id:'c22', name:'بورتو',             spec:'البرتغال · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:700000000, cur:'usd', inc:{v:351400000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:16, rep:6 },
    { id:'c23', name:'بنفيكا',            spec:'البرتغال · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:650000000, cur:'usd', inc:{v:340600000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:15, rep:5 },
    { id:'c24', name:'أياكس',             spec:'هولندا · قيمة ترانسفرماركت (مرجع)',  icon:'club', kind:'club', price:600000000,  cur:'usd', inc:{v:327600000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:14, rep:5 },
    { id:'c25', name:'سيلتك',             spec:'اسكتلندا · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:500000000, cur:'usd', inc:{v:284000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:13, rep:4 },
    { id:'c26', name:'الهلال',            spec:'السعودية · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:450000000, cur:'usd', inc:{v:265500000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:12, rep:4 },
    { id:'c27', name:'النصر',             spec:'السعودية · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:400000000, cur:'usd', inc:{v:244800000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:11, rep:3 },
    { id:'c28', name:'الاتحاد',           spec:'السعودية · قيمة ترانسفرماركت (مرجع)', icon:'club', kind:'club', price:350000000, cur:'usd', inc:{v:221900000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:10, rep:3 },
    { id:'c29', name:'الزمالك',           spec:'مصر · قيمة ترانسفرماركت (مرجع)',     icon:'club', kind:'club', price:300000000,  cur:'usd', inc:{v:196800000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:9,  rep:2 },
    { id:'c30', name:'الأهلي',            spec:'مصر · قيمة ترانسفرماركت (مرجع)',     icon:'club', kind:'club', price:280000000,  cur:'usd', inc:{v:189840000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:8,  rep:2 },
    { id:'c31', name:'بيراميدز',          spec:'مصر · قيمة ترانسفرماركت (مرجع)',     icon:'club', kind:'club', price:200000000,  cur:'usd', inc:{v:140000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:7,  rep:2 },
    { id:'c32', name:'العين',             spec:'الإمارات · القيمة غير متاحة على ترانسفرماركت', icon:'club', kind:'club', price:null, cur:'usd', inc:null, lvl:99, rep:0 },
  ]},
  banks: { label: 'البنوك', items: [
    { id:'b1', name:'جي بي مورجان',        spec:'أمريكا · أرباح 2025: $ 57B (مرجع)',  icon:'bank', kind:'bank', price:910400000000, cur:'usd', inc:{v:182080000000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:55, rep:90 },
    { id:'b2', name:'بنك أوف أمريكا',      spec:'أمريكا · قيمة سوقية (مرجع)',          icon:'bank', kind:'bank', price:380000000000, cur:'usd', inc:{v:87942857000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:50, rep:60 },
    { id:'b3', name:'ICBC الصين',          spec:'الصين · قيمة سوقية (مرجع)',           icon:'bank', kind:'bank', price:330000000000, cur:'usd', inc:{v:86742857000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:48, rep:55 },
    { id:'b4', name:'إتش إس بي سي',        spec:'بريطانيا · قيمة سوقية (مرجع)',        icon:'bank', kind:'bank', price:240000000000, cur:'usd', inc:{v:70628571000, u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:45, rep:45 },
    { id:'b5', name:'بنك قطر الوطني QNB',  spec:'قطر · قيمة سوقية (مرجع)',             icon:'bank', kind:'bank', price:45000000000,  cur:'usd', inc:{v:14657143000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:36, rep:25 },
    { id:'b6', name:'البنك الأهلي المصري', spec:'مصر · قيمة سوقية (مرجع)',             icon:'bank', kind:'bank', price:18000000000,  cur:'usd', inc:{v:6428571000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:30, rep:15 },
    { id:'b7', name:'بنك مصر',             spec:'مصر · قيمة سوقية (مرجع)',             icon:'bank', kind:'bank', price:12000000000,  cur:'usd', inc:{v:4662857000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:27, rep:12 },
    { id:'b8', name:'البنك التجاري الدولي CIB', spec:'مصر · قيمة سوقية (مرجع)',        icon:'bank', kind:'bank', price:9000000000,   cur:'usd', inc:{v:3780000000,  u:'usd', per:'سنة', t:'عائدك السنوي'}, lvl:24, rep:10 },
  ]},
  landmarks: { label: 'المعالم العالمية', items: [
    { id:'w1',  name:'تمثال المسيح الفادي', spec:'ريو دي جانيرو · تمثال 38 م',   icon:'landmark', kind:'landmark', price:30000000,  cur:'usd', inc:{v:12000000,  u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:15, rep:8 },
    { id:'w2',  name:'برج بيزا المائل',    spec:'إيطاليا · برج 56 م',           icon:'landmark', kind:'landmark', price:80000000,  cur:'usd', inc:{v:29455000,  u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:18, rep:10 },
    { id:'w3',  name:'أوبرا سيدني',        spec:'أستراليا · مسرح على المرسى',   icon:'landmark', kind:'landmark', price:120000000, cur:'usd', inc:{v:40364000,  u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:21, rep:12 },
    { id:'w4',  name:'عين لندن',           spec:'لندن · عجلة 135 م',            icon:'landmark', kind:'landmark', price:150000000, cur:'usd', inc:{v:45682000,  u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:24, rep:14 },
    { id:'w5',  name:'ساعة بيج بن',        spec:'لندن · برج الساعة',            icon:'landmark', kind:'landmark', price:250000000, cur:'usd', inc:{v:68182000,  u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:27, rep:16 },
    { id:'w6',  name:'تاج محل',            spec:'الهند · رخام أبيض',            icon:'landmark', kind:'landmark', price:350000000, cur:'usd', inc:{v:84318000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:30, rep:18 },
    { id:'w7',  name:'الكولوسيوم',         spec:'روما · مدرج إمبراطوري',        icon:'landmark', kind:'landmark', price:450000000, cur:'usd', inc:{v:94091000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:33, rep:22 },
    { id:'w8',  name:'تمثال الحرية',       spec:'نيويورك · 93 م',               icon:'landmark', kind:'landmark', price:600000000, cur:'usd', inc:{v:106364000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:37, rep:26 },
    { id:'w9',  name:'سور الصين العظيم',   spec:'الصين · 21 ألف كم',            icon:'landmark', kind:'landmark', price:900000000, cur:'usd', inc:{v:130909000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:41, rep:30 },
    { id:'w10', name:'برج إيفل',           spec:'باريس · 330 م',                icon:'landmark', kind:'landmark', price:1200000000,cur:'usd', inc:{v:136364000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:45, rep:35 },
    { id:'w11', name:'أهرامات الجيزة',     spec:'مصر · 4,500 سنة',              icon:'landmark', kind:'landmark', price:2500000000,cur:'usd', inc:{v:204545000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:50, rep:45 },
    { id:'w12', name:'برج خليفة',          spec:'دبي · 828 م',                  icon:'landmark', kind:'landmark', price:4000000000,cur:'usd', inc:{v:200000000, u:'usd', per:'شهر', t:'دخل تذاكر'}, lvl:55, rep:60 },
  ]},
};

// Sale loss. The approved catalog (shop-catalog: "خسارة البيع حسب نوع الأصل ومدة الملكية")
// tiers the discount by holding period: <3 months, 3–12 months, 1–2 years, >2 years.
// Kinds the catalog does not tier (phones, laptops, clubs, banks, landmarks) keep one rate.
const SALE_LOSS = { phone:40, laptop:45, club:55, bank:50, landmark:50 };
const SALE_LOSS_TIERS = {
  apt:[40,35,32,30], villa:[45,40,36,32], palace:[50,44,39,35], island:[70,64,59,55],
  fsmall:[45,42,39,36], fbig:[55,50,45,40], bike:[40,36,33,30], car:[50,44,39,35], plane:[60,55,50,45],
};
const SALE_FEE_PCT = 3;
const HOLD_LABELS = ['أقل من 3 شهور','من 3 لـ12 شهر','من سنة لسنتين','أكتر من سنتين'];
function holdTier(ownedAt){
  if(!ownedAt) return 0;
  const days = (Date.now() - ownedAt) / 86400000;
  if(days < 90) return 0;
  if(days < 365) return 1;
  if(days < 730) return 2;
  return 3;
}
function saleLossFor(it, ownedAt){
  const tiers = SALE_LOSS_TIERS[it.kind];
  return tiers ? tiers[holdTier(ownedAt)] : (SALE_LOSS[it.kind] || 45);
}

/* Roulette: 9 categories, weights sum 100. Prize in usd and/or gems. */
const ROULETTE = [
  { n:1, name:'مكافآت صغيرة',  sub:'$10K · $25K · 150 GEMS · 400 GEMS', pct:40.0, pocket:'red',  prize:()=>pick([{usd:10000},{usd:25000},{gems:150},{gems:400}]) },
  { n:2, name:'سيارات عادية',  sub:'CAR',   pct:22.0, pocket:'red',  prize:()=>({usd:60000}) },
  { n:3, name:'أندية صغيرة',   sub:'CLUB',  pct:14.0, pocket:'black',prize:()=>({usd:120000}) },
  { n:4, name:'سيارات فارهة',  sub:'SUPERCAR', pct:10.0, pocket:'red', prize:()=>({usd:250000}) },
  { n:5, name:'بيوت وشقق',     sub:'VILLA', pct:7.0,  pocket:'black',prize:()=>({usd:400000}) },
  { n:6, name:'أندية كبرى',    sub:'CLUB',  pct:4.0,  pocket:'black',prize:()=>({usd:800000}) },
  { n:7, name:'يخوت وطائرات',  sub:'YACHT · JET', pct:2.0, pocket:'black', prize:()=>({usd:1500000}) },
  { n:8, name:'قصور',          sub:'PALACE',pct:0.9,  pocket:'black',prize:()=>({usd:2000000}) },
  { n:9, name:'جزيرة خاصة',    sub:'ISLAND · 10K GEMS', pct:0.1, pocket:'gold', prize:()=>({usd:12000000, gems:10000, jackpot:true}) },
];
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }

/* ================= State ================= */
const SAVE_KEY = 'empire-save-v1';
const defaultState = () => ({
  started:false,
  wealthUsd:25000,
  gems:2000,
  rep:0,
  owned:{},          // id -> {at: timestamp}
  incomePoolUsd:0,   // uncollected income
  lastTick:Date.now(),
  cycles:{},         // itemId -> readyAt (collection timer per asset)
  spins:[],          // {cat, text, at}
  spinsToday:0,
  ufcBets:{},       // fightId -> {side:'a'|'b', amount, at, status:'live'|'won'|'lost', payout?, net?}
  lastBetAt:0,
  counters:{collects:0, converts:0, spins:0, taskClaims:0, stockTrades:0},
  missionsDone:{},     // level -> true (مهمة المستوى اتصرفت)
  daily:null,          // {streak, last} — هدية الدخول اليومية
  ach:{},              // achievementId -> timestamp
  charityDone:{},      // projectId -> timestamp
  charityDay:'', charityCount:0,
  market:null,         // {day, decided, shown, hedge, invest} — حدث السوق اليومي
  week:null,           // {id, wealth0} — منافسة الأسبوع
  taskDay:'', taskClaimed:{},
  usedCodes:[],
  kingPass:false,   // legacy -> migrated to sub
  sub:null,          // {tier:'pass'|'plus'|'royal', at}
  mapChoices:{},     // branchLevel -> pathIdx 0..3
  stocks:{},         // sym -> {qty, avg}
  stockMkt:{},       // sym -> {px, candles:[[o,h,l,c]...], t}
  lastLevel:0,
  notif:{bets:true, tasks:true, shop:false},
  accCode:'',
  log:[],            // {t:'buy'|'sell'|'bet-win'|'bet-loss', name, amt, at}
});
let S = load();
if(!S.accCode){ S.accCode = 'EMP-' + Math.floor(100000 + Math.random()*900000); save(); }
if(S.kingPass && !S.sub){ S.sub = { tier:'pass', at:Date.now() }; }
if(!S.lastLevel){ S.lastLevel = level(); }
S.counters = Object.assign({collects:0, converts:0, spins:0, taskClaims:0, stockTrades:0}, S.counters || {});
if(!S.missionsDone) S.missionsDone = {};
function load(){
  try{ const raw = localStorage.getItem(SAVE_KEY); if(raw){ return Object.assign(defaultState(), JSON.parse(raw)); } }catch(e){}
  return defaultState();
}
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }

function level(){ return gatedLevel(S.rep, S.mapChoices); }
function gatedLevel(rep, choices){
  let l = Math.min(60, 1 + Math.floor(rep / 2));
  for(let d = 7; d <= 57 && d < l; d += 10){
    if(choices[d] == null){ l = d; break; }
  }
  return l;
}
function levelGems(l){ if(l >= 60) return 1000000; return 50 + 10 * (l - 1); }
function levelMoney(l){ return Math.round(2500 * Math.pow(1.2, l-1) / 50) * 50; }
function checkLevelUp(){
  const prev = S.lastLevel || 1;
  const l = level();
  if(l > prev){
    let g = 0, m = 0;
    for(let x = prev + 1; x <= l; x++){ g += levelGems(x); m += levelMoney(x); }
    S.gems += g; S.wealthUsd += m; S.lastLevel = l; save();
    toast((l > prev + 1 ? 'مستوى ' + l + '! (+' + (l - prev) + ' مستويات) ' : 'مستوى ' + l + '! ')
      + 'جائزتك: +$ ' + fmt(m) + ' و +' + fmt(g) + ' جوهرة');
    // وصلت لقرار مصيري؟ الاختيار بيفتح لوحده — الطريق مش بيكمّل من غيره
    for(let d = 7; d <= 57; d += 10){
      if(prev < d && l >= d && S.mapChoices[d] == null){ openBranchChoice(d); break; }
    }
  } else S.lastLevel = Math.max(prev, l);
  if(l >= 60 && !S.finaleShown){ S.finaleShown = true; save(); showFinale(); }
}
/* Finale — نهاية اللعبة عند المستوى 60 */
function showFinale(){
  const assets = Object.keys(S.owned).length;
  const choices = Object.keys(S.mapChoices).length;
  const rank = myRank();
  const ov = document.createElement('div');
  ov.className = 'finale-overlay';
  ov.innerHTML = `
    <div class="finale-card">
      <div class="finale-crown">👑</div>
      <div class="finale-title">مبروك يا إمبراطور</div>
      <div class="finale-sub">وصلت للمستوى 60 وبنيت إمبراطوريتك من أول جنيه لحد العرش. دي نهاية الرحلة — وبداية أسطورتك.</div>
      <div class="finale-stats">
        <div><b>${money(netWorthUsd())}</b><span>صافي ثروتك</span></div>
        <div><b><bdi>${assets}</bdi></b><span>أصل تملّكه</span></div>
        <div><b><bdi>${choices}</bdi> / 6</b><span>قرارات مصيرية</span></div>
        <div><b>#<bdi>${rank}</bdi></b><span>ترتيبك</span></div>
      </div>
      <div class="finale-note">AI concept · بيانات تجريبية</div>
      <button class="gold-btn" id="finale-close" type="button">كمّل إدارة إمبراطوريتك</button>
    </div>`;
  document.body.appendChild(ov);
  ov.querySelector('#finale-close').onclick = () => ov.remove();
}
function toUsd(v, cur){ return cur === 'egp' ? v / EGP_PER_USD : v; }
/* صافي الثروة = نقد + قيمة السوق للأصول المملوكة + قيمة الأسهم (بحصة الشريك) — الاستثمار مش بيقلل التقدم */
function netWorthUsd(){
  let v = S.wealthUsd;
  for(const sec of Object.values(SHOP)) for(const it of sec.items){
    const o = S.owned[it.id];
    if(o && it.price != null) v += toUsd(it.price, it.cur) * (o.share || 1);
  }
  for(const sym of Object.keys(S.stocks || {})){
    const pos = S.stocks[sym];
    if(pos && pos.qty > 0 && typeof stockPx === 'function') v += pos.qty * stockPx(sym);
  }
  return v;
}
function buyPrice(it){ if(it.price == null) return null; return toUsd(it.price, it.cur) * 1.2; }
function saleInfo(it, ownedAt){
  if(it.price == null) return { market:0, loss:0, fee:0, net:0, tier:0 };
  const market = toUsd(it.price, it.cur);
  const tier = SALE_LOSS_TIERS[it.kind] ? holdTier(ownedAt) : 0;
  const loss = saleLossFor(it, ownedAt);
  const fee = market * (1 - loss/100) * SALE_FEE_PCT/100;
  const net = market * (1 - loss/100) - fee;
  return { market, loss, fee, net, tier };
}
function monthlyIncomeUsd(){
  let m = 0;
  for(const sec of Object.values(SHOP)) for(const it of sec.items){
    if(S.owned[it.id]) m += itemMonthly(it);
  }
  return m;
}
/* Collection timer: every income asset runs a visible cycle; when the cycle
   ends its income drops into the collectable pool and the cycle restarts.
   CYCLE_MS is a beta pacing constant (one cycle pays one in-game month). */
const CYCLE_MS = 3 * 60 * 1000;
function itemMonthly(it){ return it.inc ? toUsd(it.inc.v, it.inc.u) / (it.inc.per === 'سنة' ? 12 : 1) : 0; }
function incMultFor(it){
  let m = marketMult('allInc');
  if(['apt','villa','palace','island'].includes(it.kind)) m *= marketMult('houseInc');
  if(['fsmall','fbig'].includes(it.kind)) m *= marketMult('factInc');
  return m;
}
function tickIncome(){
  const now = Date.now();
  if(!S.cycles) S.cycles = {};
  let changed = false;
  for(const sec of Object.values(SHOP)) for(const it of sec.items){
    if(!S.owned[it.id] || !it.inc) continue;
    let ready = S.cycles[it.id];
    if(!ready){ S.cycles[it.id] = now + CYCLE_MS; changed = true; continue; }
    while(now >= ready){ S.incomePoolUsd += itemMonthly(it) * incMultFor(it) * (S.owned[it.id].share || 1); ready += CYCLE_MS; changed = true; }
    S.cycles[it.id] = ready;
  }
  S.lastTick = now;
  if(changed) save();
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
function trim(v, dp){ const s = v.toFixed(dp); return s.includes('.') ? s.replace(/\.?0+$/,'') : s; }
function money(usd){ return '<bdi>$ ' + fmt(usd) + '</bdi>'; }
function priceLine(it){
  if(it.price == null) return '<span class="cur">—</span>';
  const buy = it.price * 1.2; // card shows what actually leaves the wallet (market + 20%)
  const v = '<bdi>' + Math.round(buy).toLocaleString('en-US') + '</bdi>';
  const market = '<div class="product-mkt">قيمة السوق <bdi>' + Math.round(it.price).toLocaleString('en-US') + '</bdi> ' + (it.cur === 'egp' ? 'ج.م' : '$') + ' + 20%</div>';
  if(it.cur === 'egp'){
    return v + ' <span class="cur">ج.م</span>' + market;
  }
  return '<span class="cur">$</span> ' + v + market;
}
function eqLine(it){
  if(it.price == null) return '';
  const buy = it.price * 1.2;
  if(it.cur === 'egp') return '<div class="product-eq">≈ ' + money(toUsd(buy,it.cur)) + ' · سعر 50</div>';
  return '<div class="product-eq">≈ <bdi>' + Math.round(buy*EGP_PER_USD).toLocaleString('en-US') + '</bdi> ج.م</div>';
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
/* البطاقات تتبدل بحدود الثروة بالجنيه (قرار شهاب 34202069): كارت1 حتى 2M، كارت2 حتى 50M، كارت3 حتى 500M، كارت4 حتى 5B، كارت5 حتى 50B، كارت6 فوق 50B */
const CARD_TIERS = [
  { n:1, name:'كارت 1 - برونز',     en:'BRONZE',   maxEgp:2e6,      art:'img/cards/card1.webp' },
  { n:2, name:'كارت 2 - كلاسيك',    en:'CLASSIC',  maxEgp:50e6,     art:'img/cards/card2.webp' },
  { n:3, name:'كارت 3 - سيلفر',     en:'SILVER',   maxEgp:500e6,    art:'img/cards/card3.webp' },
  { n:4, name:'كارت 4 - جولد',      en:'GOLD',     maxEgp:5e9,      art:'img/cards/card4.webp' },
  { n:5, name:'كارت 5 - بلاك',      en:'BLACK',    maxEgp:50e9,     art:'img/cards/card5.webp' },
  { n:6, name:'كارت 6 - بلاتينيوم', en:'PLATINUM', maxEgp:Infinity, art:'img/cards/card6.webp' },
];
function wealthEgp(){ return S.wealthUsd * EGP_PER_USD; }
function fmtEgpShort(v){
  if(v >= 1e9) return trim(v/1e9, 1) + ' مليار ج.م';
  if(v >= 1e6) return trim(v/1e6, 1) + ' مليون ج.م';
  return fmt(Math.round(v)) + ' ج.م';
}
function cardTier(){ const egp = wealthEgp(); for(const c of CARD_TIERS) if(egp < c.maxEgp) return c; return CARD_TIERS[CARD_TIERS.length-1]; }
/* بطل القصة: شكله بيتطور كل 10 مستويات (6 إطلالات زي الكروت) — رسم أصلي فقط */
function heroTier(lvl){ return Math.min(6, 1 + Math.floor((lvl - 1) / 10)); }
function heroArt(lvl){ return 'img/hero/hero' + heroTier(lvl) + '.webp'; }
function cardName(){ return cardTier().name; }
function viewCards(){
  const egp = wealthEgp(), cur = cardTier();
  let floor = 0;
  const rows = CARD_TIERS.map(c => {
    const owned = egp >= floor, isCur = c.n === cur.n;
    const myFloor = floor; floor = c.maxEgp;
    return `<div class="card-tier ${isCur?'cur':''} ${owned?'':'locked'}">
      <img src="${c.art}" alt="${c.name} — AI concept" loading="eager" width="118" height="74">
      <div class="card-tier-info">
        <div class="card-tier-name">${c.name}${isCur?' <span class="tier-chip">كارتك الحالي</span>':''}</div>
        <div class="card-tier-req">${owned ? 'متاح' : 'يتفتح من ثروة <bdi>'+fmtEgpShort(myFloor)+'</bdi>'}</div>
      </div>
    </div>`;
  }).join('');
  return `<div class="panel"><div class="panel-head"><div>
    <div class="panel-title">بطاقاتي <span style="font-size:12px;color:var(--gold-dim)">/ MY CARDS</span></div>
    <div class="panel-sub">الكارت بيتطور مع ثروتك بالجنيه — كل فئة بتفتح بشكلها الخاص · AI concept</div>
  </div></div><div class="card-tiers">${rows}</div></div>`;
}

/* ================= UFC (البطولات) ================= */
/* أسماء مقاتلين حقيقية كنص فقط + رسوم أصلية — بلا صور أو ملامح حقيقية (فحص قانوني قبل الإطلاق: أندية، بنوك، مقاتلين) */
const FIGHTS = [
  { id:'f1', cls:'الوزن المتوسط', rounds:5, when:'اليوم · 22:30', img:'fight1.webp',
    a:{ name:'دريكوس دو بليسي', country:'ZA', rec:'22-2-0', nick:'ستيلنبوكس', style:'ضربات',    odds:2.30, stats:{s:80,d:74,su:72,f:78} },
    b:{ name:'حمزة شيمايف',    country:'SE', rec:'13-0-0', nick:'بورز',    style:'مصارعة',   odds:1.65, stats:{s:84,d:82,su:88,f:80} } },
  { id:'f2', cls:'الوزن الثقيل', rounds:5, when:'اليوم · 21:00', img:'fight2.webp',
    a:{ name:'سيريل غان',      country:'FR', rec:'12-2-0', nick:'بون غامين', style:'مواي تاي', odds:2.15, stats:{s:82,d:76,su:70,f:80} },
    b:{ name:'توم أسبينال',    country:'GB', rec:'15-3-0', nick:'الإنجليزي', style:'متكامل',   odds:1.70, stats:{s:85,d:80,su:76,f:83} } },
  { id:'f3', cls:'الوزن الثقيل', rounds:5, when:'غدًا · 23:15', img:'fight3.webp',
    a:{ name:'ستيبي ميوتشيتش', country:'US', rec:'20-4-0', nick:'الإطفائي', style:'ملاكمة',   odds:2.45, stats:{s:78,d:80,su:76,f:76} },
    b:{ name:'جون جونز',       country:'US', rec:'27-1-0', nick:'بونز',    style:'متكامل',   odds:1.55, stats:{s:86,d:85,su:84,f:82} } },
  { id:'f4', cls:'وزن الريشة', rounds:5, when:'غدًا · 20:00', img:'fight4.webp',
    a:{ name:'ألكسندر فولكانوفسكي', country:'AU', rec:'26-4-0', nick:'العظيم', style:'ضغط متواصل', odds:2.35, stats:{s:81,d:83,su:78,f:79} },
    b:{ name:'إيليا توبوريا',  country:'ES', rec:'16-0-0', nick:'الماتادور', style:'ملاكمة', odds:1.60, stats:{s:88,d:80,su:74,f:85} } },
];
const BET_MIN = 100000, BET_CAP = 1000000, BET_STEP = 100000;
const COOLDOWN_MS = 30000, FIGHT_MS = 18000;
let champsSel = { tab:'fights', fightId:null, side:null, amount:BET_MIN };
let ufcTicker = null;

const favSide = f => f.a.odds < f.b.odds ? 'a' : 'b';
const fightById = id => FIGHTS.find(f => f.id === id);

function resolveFight(fid){
  const bet = S.ufcBets[fid];
  if(!bet || bet.status !== 'live') return;
  const f = fightById(fid);
  const pa = (1/f.a.odds) / (1/f.a.odds + 1/f.b.odds);
  const winner = Math.random() < pa ? 'a' : 'b';
  if(winner === bet.side){
    const odds = f[bet.side].odds;
    bet.payout = Math.round(bet.amount * odds);
    bet.net = bet.payout - bet.amount;
    S.wealthUsd += bet.payout;
    bet.status = 'won';
  } else {
    bet.status = 'lost';
  }
  S.log.unshift({ t:bet.status === 'won' ? 'bet-win' : 'bet-loss', name:f[bet.side].name, amt:bet.status === 'won' ? bet.payout : bet.amount, at:Date.now() }); S.log = S.log.slice(0,30);
  save();
  if(current === 'champs'){ render(); showFightResult(f, bet); }
  else toast(bet.status === 'won' ? ('مقاتلك كسب! +' + fmt(bet.net) + '$') : 'مقاتلك خسر النزال', bet.status !== 'won');
}

function scheduleLiveFights(){
  for(const f of FIGHTS){
    const bet = S.ufcBets[f.id];
    if(bet && bet.status === 'live'){
      const left = FIGHT_MS - (Date.now() - bet.at);
      if(left <= 0) resolveFight(f.id);
      else setTimeout(() => resolveFight(f.id), left);
    }
  }
}

function showFightResult(f, bet){
  const mine = f[bet.side];
  const ov = document.createElement('div');
  ov.className = 'win-overlay';
  if(bet.status === 'won'){
    ov.innerHTML = `<div class="win-card">
      <div class="cat">🏆 ${mine.name} كسب النزال</div>
      <div class="prize">$ ${fmt(bet.payout)}</div>
      <div class="newbal">صافي الربح +$ ${fmt(bet.net)} · ثروتك دلوقتي ${money(S.wealthUsd)}</div>
      <button class="gold-btn" type="button">تمام</button>
    </div>`;
  } else {
    ov.innerHTML = `<div class="win-card">
      <div class="cat">${mine.name} خسر النزال</div>
      <div class="prize" style="color:#e88">-$ ${fmt(bet.amount)}</div>
      <div class="newbal">ثروتك دلوقتي ${money(S.wealthUsd)}</div>
      <button class="gold-btn" type="button">تمام</button>
    </div>`;
  }
  ov.querySelector('button').onclick = () => ov.remove();
  ov.addEventListener('click', e => { if(e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
}

function posterHtml(f, big){
  return `<div class="poster-wrap${big ? ' big' : ''}"><div class="poster-names"><span>${f.a.name}</span><i>VS</i><span>${f.b.name}</span></div><img class="fight-poster${big ? ' big' : ''}" src="${f.img}" alt="${f.a.name} ضد ${f.b.name} — AI concept" loading="lazy"></div>`;
}
function cooldownLeft(){ return Math.max(0, COOLDOWN_MS - (Date.now() - (S.lastBetAt||0))); }

function statBar(label, v){
  return `<div class="stat-row"><span class="stat-l">${label}</span><div class="stat-bar"><i style="width:${v}%"></i></div><bdi class="stat-v">${v}</bdi></div>`;
}
function fighterStats(p){
  return `<div class="fighter-stats">
    ${statBar('ضربات', p.stats.s)}
    ${statBar('دفاع', p.stats.d)}
    ${statBar('إخضاع', p.stats.su)}
    ${statBar('لياقة', p.stats.f)}
    <div class="fighter-style">الأسلوب: ${p.style} · السجل <bdi>${p.rec}</bdi></div>
  </div>`;
}

function viewChamps(){
  const tabs = `<div class="champs-tabs">
    <button class="champs-tab ${champsSel.tab==='fights'?'on':''}" data-ctab="fights" type="button">النزالات</button>
    <button class="champs-tab ${champsSel.tab==='board'?'on':''}" data-ctab="board" type="button">المتصدرين</button>
  </div>`;
  if(champsSel.tab === 'board') return tabs + viewLeaderboard();
  if(champsSel.fightId) return tabs + viewFightDetail(fightById(champsSel.fightId));
  const cards = FIGHTS.map(f => {
    const fav = favSide(f);
    const bet = S.ufcBets[f.id];
    const chip = bet ? `<div class="live-chip ${bet.status}">${bet.status==='live'?'النزال جارٍ':bet.status==='won'?'كسبت':'خسرت'}</div>` : '';
    return `<div class="fight-card" data-fight="${f.id}">
      <div class="fight-tag"><span>${f.cls} · ${f.rounds} جولات</span><span class="fight-when">${f.when}</span></div>
      ${posterHtml(f, false)}
      ${chip}
      <div class="odds-row2">
        <div class="odds-box ${fav==='a'?'fav':''}"><bdi>${f.a.odds.toFixed(2)}</bdi>${fav==='a'?'<span class="fav-tag">المفضّل</span>':''}</div>
        <div class="odds-box ${fav==='b'?'fav':''}"><bdi>${f.b.odds.toFixed(2)}</bdi>${fav==='b'?'<span class="fav-tag">المفضّل</span>':''}</div>
      </div>
    </div>`;
  }).join('');
  return tabs + `
  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">نزالات UFC <span class="tag-luck">حظ</span></div>
        <div class="panel-sub">إحصائيات معلنة تعطيك أفضلية · لكن الفوز غير مضمون أبدًا — رهان حظ</div>
      </div>
      <div class="luck-today">رصيدك<br><b>${money(S.wealthUsd)}</b></div>
    </div>
    <div class="fight-grid">${cards}</div>
    <div class="ufc-footer">أقل رهان <bdi>$ 100,000</bdi> · سقف الرهان <bdi>$ 1,000,000</bdi> للنزال · الفوز = الرهان × الأودز</div>
  </div>`;
}

function viewFightDetail(f){
  const fav = favSide(f);
  const bet = S.ufcBets[f.id];
  const sel = champsSel;
  const sidePanel = (key) => {
    const p = f[key];
    return `<button class="fo-side ${sel.side===key?'sel':''}" data-side="${key}" type="button" ${bet?'disabled':''}>
      <div class="fo-name">${p.name}</div>
      <div class="fo-nick">«${p.nick}» · ${p.country} · <bdi>${p.rec}</bdi></div>
      <div class="fo-odds"><bdi>${p.odds.toFixed(2)}</bdi>${fav===key?'<span class="fav-tag">المفضّل</span>':''}</div>
    </button>`;
  };
  let betBlock = '';
  if(bet){
    if(bet.status === 'live'){
      const elapsed = Math.min(1, (Date.now()-bet.at)/FIGHT_MS);
      betBlock = `<div class="bet-box">
        <div class="bet-locked">رهانك مقفل: ${f[bet.side].name} · <bdi>$ ${fmt(bet.amount)}</bdi> · لا يمكن التعديل أو الإلغاء</div>
        <div class="rounds-label">النزال جارٍ · <bdi id="round-n">الجولة ${Math.min(f.rounds, 1+Math.floor(elapsed*f.rounds))}</bdi> من <bdi>${f.rounds}</bdi></div>
        <div class="rounds-bar"><i id="rounds-fill" style="width:${elapsed*100}%"></i></div>
      </div>`;
    } else {
      betBlock = `<div class="bet-box">
        <div class="bet-locked">${bet.status==='won' ? `كسبت: عائد <bdi>$ ${fmt(bet.payout)}</bdi> · صافي <bdi>+$ ${fmt(bet.net)}</bdi>` : `خسرت: <bdi>-$ ${fmt(bet.amount)}</bdi>`}</div>
      </div>`;
    }
  } else {
    const odds = sel.side ? f[sel.side].odds : null;
    const payout = odds ? Math.round(sel.amount * odds) : 0;
    betBlock = `<div class="bet-box">
      <div class="bet-row">
        <button class="step-btn" id="bet-minus" type="button">−</button>
        <div class="bet-amount"><bdi>$ ${sel.amount.toLocaleString('en-US')}</bdi></div>
        <button class="step-btn" id="bet-plus" type="button">+</button>
      </div>
      <div class="quick-row">
        ${[100000,250000,500000,1000000].map(v=>`<button class="qbtn ${sel.amount===v?'sel':''}" data-q="${v}" type="button"><bdi>${v>=1e6?'1 مليون':(v/1000)+' ألف'}</bdi></button>`).join('')}
      </div>
      <div class="payout-lines">
        ${sel.side ? `<div>العائد المحتمل: <b><bdi>$ ${payout.toLocaleString('en-US')}</bdi></b> (الرهان × <bdi>${odds.toFixed(2)}</bdi>) · صافي <bdi>+$ ${fmt(payout - sel.amount)}</bdi></div>`
                   : '<div>اختار المقاتل اللي تراهن عليه</div>'}
        <div class="bet-min-max">أقل رهان <bdi>$ 100K</bdi> · السقف <bdi>$ 1M</bdi> · رهان واحد للنزال</div>
      </div>
      <button class="gold-btn" id="btn-bet" type="button" ${!sel.side || sel.amount > S.wealthUsd ? 'disabled' : ''}>
        ${sel.amount > S.wealthUsd ? 'رصيدك مش كفاية' : 'تأكيد الرهان · $ ' + sel.amount.toLocaleString('en-US')}
      </button>
    </div>`;
  }
  return `
  <div class="panel">
    <button class="back-btn" id="btn-back-champs" type="button">‹ رجوع للنزالات</button>
    <div class="panel-head">
      <div>
        <div class="panel-title">${f.a.name} × ${f.b.name} <span class="tag-luck">حظ</span></div>
        <div class="panel-sub">${f.cls} · ${f.rounds} جولات · ${f.when}</div>
      </div>
    </div>
    ${posterHtml(f, true)}
    <div class="fo-panels">${sidePanel('b')}${sidePanel('a')}</div>
    <div class="panel-sub" style="text-align:center;margin:8px 0">إحصائيات معلنة تعطيك أفضلية · لكنها لا تضمن الفوز أبدًا</div>
    <div class="fo-stats">${fighterStats(f.a)}${fighterStats(f.b)}</div>
    ${betBlock}
  </div>`;
}

function placeBet(f){
  const sel = champsSel;
  if(!sel.side) return;
  if(cooldownLeft() > 0){ toast('استنى شوية قبل الرهان الجاي', true); return; }
  if(S.ufcBets[f.id]){ toast('رهان واحد بس لكل نزال', true); return; }
  if(sel.amount < BET_MIN || sel.amount > BET_CAP){ toast('المبلغ برة الحدود المسموحة', true); return; }
  if(sel.amount > S.wealthUsd){ toast('رصيدك مش كفاية', true); return; }
  S.wealthUsd -= sel.amount;
  S.lastBetAt = Date.now();
  S.ufcBets[f.id] = { side:sel.side, amount:sel.amount, at:Date.now(), status:'live' };
  save();
  setTimeout(() => resolveFight(f.id), FIGHT_MS);
  render();
}

/* ================= Map (الخريطة) ================= */
let mapSel = null;
function mapSectors(){
  return Object.entries(SHOP).map(([key, sec]) => {
    const lvls = sec.items.map(i => i.lvl);
    return { key, label: sec.label, min: Math.min(...lvls), max: Math.max(...lvls), count: sec.items.length };
  });
}
/* ================= Level Map (الخريطة) ================= */
/* Chapters: 6 x 10 levels. Per chapter: 6 linear missions, diamond decision (قرار مصيري),
   4 branch paths, 4 outcomes, converge node. Branch metadata follows the rules doc:
   every path shows its risk and what it depends on; the information path pays best. */
const CHAPTERS = [
  { name:'البداية', missions:['أول شقة','أول عربية','شغلانة جانبية','سمعة المنطقة','أول محل','شبكة معارف'],
    converge:'رأس المال الأول',
    branches:[
      { name:'قرض سريع',     risk:'عالية',  dep:'رأس مال', reward:'+150 جوهرة', gems:150 },
      { name:'شراكة صغيرة',  risk:'وسط',    dep:'سمعة',    reward:'+100 جوهرة', gems:100 },
      { name:'توفير صبور',   risk:'منخفضة', dep:'رأس مال', reward:'+50 جوهرة',  gems:50 },
      { name:'معلومات السوق', risk:'وسط',   dep:'معلومات', reward:'+200 جوهرة', gems:200 } ],
    outcomes:['سداد مبكر','شريك موثوق','مدخرات آمنة','صفقة مدروسة'] },
  { name:'الصعود', missions:['أول شركة','توظيف فريق','عقود توريد','مكتب جديد','توسعة المخزن','حملة إعلانات'],
    converge:'فرع تاني',
    branches:[
      { name:'اقتحام سوق جديد', risk:'عالية',  dep:'تسليح',   reward:'+150 جوهرة', gems:150 },
      { name:'تحالف تجاري',     risk:'منخفضة', dep:'سمعة',    reward:'+50 جوهرة',  gems:50 },
      { name:'شراء منافس',      risk:'وسط',    dep:'رأس مال', reward:'+100 جوهرة', gems:100 },
      { name:'دراسة المنافسين', risk:'وسط',    dep:'معلومات', reward:'+200 جوهرة', gems:200 } ],
    outcomes:['حصة سوقية','عقود كبرى','احتكار صغير','تفوق استراتيجي'] },
  { name:'التوسع', missions:['صفقة العقارات','أسطول النقل','سلسلة محلات','عقد حكومي','ميناء صغير','علامة تجارية'],
    converge:'بناء أول فندق',
    branches:[
      { name:'قرض بنكي ضخم',  risk:'عالية',  dep:'رأس مال', reward:'+150 جوهرة', gems:150 },
      { name:'شراكة دولية',   risk:'وسط',    dep:'سمعة',    reward:'+100 جوهرة', gems:100 },
      { name:'توسع حذر',      risk:'منخفضة', dep:'رأس مال', reward:'+50 جوهرة',  gems:50 },
      { name:'شبكة معلومات',  risk:'وسط',    dep:'معلومات', reward:'+200 جوهرة', gems:200 } ],
    outcomes:['ديون متراكمة','أسواق جديدة','نمو ثابت','ضربة استخباراتية'] },
  { name:'الصراع الكبير', missions:['أول يخت','صفقة اليخوت','توسيع الأسطول','بناء الفنادق','حماية الإمبراطورية','عقد استراتيجي'],
    converge:'السيطرة على الحي',
    branches:[
      { name:'صفقة سرية',   risk:'وسط',    dep:'معلومات', reward:'+200 جوهرة', gems:200 },
      { name:'تحالف الحي',  risk:'منخفضة', dep:'سمعة',    reward:'+50 جوهرة',  gems:50 },
      { name:'رشوة الحراس', risk:'وسط',    dep:'رأس مال', reward:'+100 جوهرة', gems:100 },
      { name:'اقتحام المخزن', risk:'عالية', dep:'تسليح',   reward:'+150 جوهرة', gems:150 } ],
    outcomes:['ابتزاز بالمعلومات','مشاركة الغنيمة','شراء الولاءات','مواجهة الزعيم'] },
  { name:'الهيمنة', missions:['عاصمة جديدة','صفقة دولية','بنك خاص','جزيرة خاصة','نادي المليارديرات','إمبراطورية إعلامية'],
    converge:'قمة المدينة',
    branches:[
      { name:'صفقة القرن',    risk:'وسط',    dep:'معلومات', reward:'+200 جوهرة', gems:200 },
      { name:'تحالف العائلات', risk:'منخفضة', dep:'سمعة',    reward:'+50 جوهرة',  gems:50 },
      { name:'شراء الذمم',    risk:'وسط',    dep:'رأس مال', reward:'+100 جوهرة', gems:100 },
      { name:'حرب اقتصادية',  risk:'عالية',  dep:'تسليح',   reward:'+150 جوهرة', gems:150 } ],
    outcomes:['تاج الصفقات','ولاء العائلات','جيش المحامين','سحق المنافسين'] },
  { name:'العرش', missions:['قمة العالم','إمبراطورية عالمية','مجلس الأعمال','أسطول الطائرات','جزر الإمبراطور','الإرث'],
    converge:'المدينة الذهبية',
    branches:[
      { name:'وصية العرش',    risk:'وسط',    dep:'معلومات', reward:'+200 جوهرة', gems:200 },
      { name:'مجلس الإدارة',  risk:'منخفضة', dep:'سمعة',    reward:'+50 جوهرة',  gems:50 },
      { name:'صندوق سيادي',   risk:'وسط',    dep:'رأس مال', reward:'+100 جوهرة', gems:100 },
      { name:'المقامرة الكبرى', risk:'عالية', dep:'حظ محسوب', reward:'+150 جوهرة', gems:150 } ],
    outcomes:['أسطورة حية','سلالة حاكمة','أغنى رجل','كل شيء أو لا شيء'] },
];
const CH_XS = [55, 145, 255, 345];
function chapterOf(l){ return Math.min(5, Math.floor((l - 1) / 10)); }
// أين يقود الضغط على نود في خريطة التفرع: locked | choice | tasks | outcome | done
function nodeClickTarget(lvl, cur, choiceMade){
  const idx = (lvl - 1) % 10 + 1;
  if(idx === 7) return lvl > cur ? 'locked' : (choiceMade ? 'done' : 'choice');
  if(idx === 8) return choiceMade ? (lvl > cur ? 'locked' : (lvl === cur ? 'tasks' : 'done')) : (lvl > cur + 1 ? 'locked' : 'choice');
  if(idx === 9) return choiceMade ? (lvl > cur ? 'locked' : (lvl === cur ? 'outcome' : 'done')) : 'locked';
  if(lvl > cur) return 'locked';
  return lvl === cur ? 'tasks' : 'done';
}

/* ================= Level missions (مهام المستويات الحقيقية) ================= */
/* كل مستوى غير مصيري ليه مهمة حقيقية بهدف قابل للتحقق من حالة اللعب.
   إتمام المهمة بيدي +2 سمعة (مستوى كامل) + فلوس المستوى — التقدم بقى بالإنجاز مش بالوقت.
   الأهداف بتتراجع رجعي: لو عديت مستويات بسرعة، المهام المكتملة فعلًا بتتصرف لوحدها. */
const MS_W   = (usd)       => ({ have:()=>Math.floor(netWorthUsd()), need:usd, money:true });
const MS_OWN = (kinds, n)  => ({ have:()=>Object.keys(S.owned).filter(id => { const it = findItem(id); return it && kinds.includes(it.kind); }).length, need:n });
const MS_ALL = (n)         => ({ have:()=>Object.keys(S.owned).length, need:n });
const MS_CNT = (key, n)    => ({ have:()=>S.counters[key] || 0, need:n });
const MS_UFC = (n)         => ({ have:()=>Object.values(S.ufcBets).filter(b => b.status === 'won').length, need:n });
const HOUSES = ['apt','villa','palace','island'], VEHICLES = ['bike','car','plane'], FACTORIES = ['fsmall','fbig'], FIN = ['bank','club'];
/* لكل مستوى: t = وصف الهدف، view = فين تتحقق، cta = زرار الذهاب */
const MISSIONS = {
  1:{ g:MS_W(9200),                    t:'اجمع ثروة <bdi>$9,200</bdi> — سعر أول استوديو',            view:'empire',   cta:'شوف ثروتك' },
  2:{ g:MS_OWN(VEHICLES,1),            t:'امتلك أول مركبة (موتوسيكل أو عربية)',                        view:'shop',     cta:'اشتري من المتجر' },
  3:{ g:MS_CNT('collects',1),          t:'حصّل دخل من أصولك مرة واحدة',                                view:'empire',   cta:'حصّل دخلك' },
  4:{ g:MS_CNT('taskClaims',2),        t:'اصرف مكافأة مهمتين من المهام اليومية',                       view:'tasks',    cta:'المهام اليومية' },
  5:{ g:MS_OWN(FACTORIES,1),           t:'امتلك أول مشروع (ورشة أو مصنع)',                             view:'shop',     cta:'اشتري مشروع' },
  6:{ g:MS_ALL(3),                     t:'امتلك 3 أصول',                                               view:'shop',     cta:'وسّع أصولك' },
  8:{ g:MS_CNT('spins',1),             t:'لف الروليت مرة واحدة',                                        view:'roulette', cta:'العب الروليت' },
  9:{ g:MS_W(100000),                  t:'وصّل ثروتك لـ <bdi>$100</bdi> ألف',                          view:'empire' },
  10:{ g:MS_W(250000),                 t:'وصّل ثروتك لـ <bdi>$250</bdi> ألف — رأس المال الأول',        view:'empire' },
  11:{ g:MS_OWN(FACTORIES,2),          t:'امتلك مشروعين (ورشة أو مصنع)',                               view:'shop' },
  12:{ g:MS_ALL(6),                    t:'امتلك 6 أصول',                                               view:'shop' },
  13:{ g:MS_CNT('collects',5),         t:'حصّل دخل أصولك 5 مرات',                                      view:'empire' },
  14:{ g:MS_OWN(['apt'],2),            t:'امتلك شقتين',                                                view:'shop' },
  15:{ g:MS_OWN(FACTORIES,3),          t:'امتلك 3 مشاريع',                                             view:'shop' },
  16:{ g:MS_W(1000000),                t:'وصّل ثروتك لمليون دولار',                                    view:'empire' },
  18:{ g:MS_CNT('converts',3),         t:'حوّل جواهر لفلوس 3 مرات',                                    view:'empire' },
  19:{ g:MS_ALL(10),                   t:'امتلك 10 أصول',                                              view:'shop' },
  20:{ g:MS_OWN(FACTORIES,4),          t:'امتلك 4 مشاريع — فرعك التاني',                               view:'shop' },
  21:{ g:MS_OWN(HOUSES,3),             t:'امتلك 3 عقارات',                                             view:'shop' },
  22:{ g:MS_OWN(VEHICLES,4),           t:'امتلك 4 مركبات',                                             view:'shop' },
  23:{ g:MS_ALL(12),                   t:'امتلك 12 أصل',                                               view:'shop' },
  24:{ g:MS_W(5000000),                t:'وصّل ثروتك لـ <bdi>$5</bdi> مليون',                          view:'empire' },
  25:{ g:MS_OWN(VEHICLES,6),           t:'امتلك 6 مركبات',                                             view:'shop' },
  26:{ g:MS_ALL(15),                   t:'امتلك 15 أصل',                                               view:'shop' },
  28:{ g:MS_CNT('stockTrades',3),      t:'اتاجر في الأسهم 3 مرات (شراء أو بيع)',                       view:'shop',     cta:'افتح الأسهم' },
  29:{ g:MS_W(12000000),               t:'وصّل ثروتك لـ <bdi>$12</bdi> مليون',                         view:'empire' },
  30:{ g:MS_OWN(HOUSES,5),             t:'امتلك 5 عقارات',                                             view:'shop' },
  31:{ g:MS_OWN(VEHICLES,7),           t:'امتلك 7 مركبات',                                             view:'shop' },
  32:{ g:MS_OWN(VEHICLES,8),           t:'امتلك 8 مركبات',                                             view:'shop' },
  33:{ g:MS_OWN(['plane'],1),          t:'امتلك أول طائرة خاصة',                                       view:'shop' },
  34:{ g:MS_OWN(HOUSES,7),             t:'امتلك 7 عقارات',                                             view:'shop' },
  35:{ g:MS_W(50000000),               t:'وصّل ثروتك لـ <bdi>$50</bdi> مليون',                         view:'empire' },
  36:{ g:MS_UFC(2),                    t:'اكسب رهانين في UFC',                                         view:'champs',   cta:'افتح الأبطال' },
  38:{ g:MS_ALL(20),                   t:'امتلك 20 أصل',                                               view:'shop' },
  39:{ g:MS_W(80000000),               t:'وصّل ثروتك لـ <bdi>$80</bdi> مليون',                         view:'empire' },
  40:{ g:MS_OWN(['club'],1),           t:'امتلك نادي',                                                 view:'shop' },
  41:{ g:MS_OWN(['palace'],1),         t:'امتلك قصر',                                                  view:'shop' },
  42:{ g:MS_CNT('stockTrades',8),      t:'اتاجر في الأسهم 8 مرات',                                     view:'shop',     cta:'افتح الأسهم' },
  43:{ g:MS_OWN(['bank'],1),           t:'امتلك بنك',                                                  view:'shop' },
  44:{ g:MS_OWN(['island'],1),         t:'امتلك جزيرة خاصة',                                           view:'shop' },
  45:{ g:MS_OWN(['club'],2),           t:'امتلك ناديين',                                               view:'shop' },
  46:{ g:MS_W(300000000),              t:'وصّل ثروتك لـ <bdi>$300</bdi> مليون',                        view:'empire' },
  48:{ g:MS_ALL(28),                   t:'امتلك 28 أصل',                                               view:'shop' },
  49:{ g:MS_W(600000000),              t:'وصّل ثروتك لـ <bdi>$600</bdi> مليون',                        view:'empire' },
  50:{ g:MS_OWN(FIN,3),                t:'امتلك 3 من البنوك والأندية',                                 view:'shop' },
  51:{ g:MS_OWN(['plane'],2),          t:'امتلك طائرتين',                                              view:'shop' },
  52:{ g:MS_ALL(35),                   t:'امتلك 35 أصل',                                               view:'shop' },
  53:{ g:MS_OWN(FIN,4),                t:'امتلك 4 من البنوك والأندية',                                 view:'shop' },
  54:{ g:MS_OWN(['plane'],3),          t:'امتلك 3 طائرات',                                             view:'shop' },
  55:{ g:MS_OWN(['island'],2),         t:'امتلك جزيرتين',                                              view:'shop' },
  56:{ g:MS_W(5000000000),             t:'وصّل ثروتك لـ <bdi>$5</bdi> مليار',                          view:'empire' },
  58:{ g:MS_ALL(45),                   t:'امتلك 45 أصل',                                               view:'shop' },
  59:{ g:MS_W(20000000000),            t:'وصّل ثروتك لـ <bdi>$20</bdi> مليار',                         view:'empire' },
  60:{ g:MS_W(60000000000),            t:'وصّل ثروتك لـ <bdi>$60</bdi> مليار — المدينة الذهبية',       view:'empire' },
};
function missionFor(l){
  const idx = (l - 1) % 10 + 1;
  if(idx === 7 || l < 1 || l > 60) return null; // المستويات المصيرية = القرار نفسه
  const m = MISSIONS[l];
  if(!m) return null;
  const c = chapterOf(l), i2 = (l - 1) % 10;
  let name;
  if(idx === 10) name = CHAPTERS[c].converge;
  else if(idx === 9){ const ch = S.mapChoices[c * 10 + 7]; name = (ch != null ? CHAPTERS[c].outcomes[ch] : null) || CHAPTERS[c].converge; }
  else if(idx === 8) name = 'طريقك المختار';
  else name = CHAPTERS[c].missions[i2] || ('مهمة المستوى ' + l);
  return Object.assign({ lvl:l, name }, m);
}
function missionReward(l){ return { rep:2, money:levelMoney(l) }; }
/* أول مهمة لسه متصرفتش عند مستواك أو قبله */
function nextMission(){
  const cur = level();
  for(let l = 1; l <= cur; l++){
    if(!S.missionsDone[l] && missionFor(l)) return missionFor(l);
  }
  return null;
}
function checkMissions(){
  let claimed = 0;
  for(let l = 1; l <= level(); l++){
    if(S.missionsDone[l]) continue;
    const m = missionFor(l);
    if(!m) continue;
    if(m.g.have() >= m.g.need){
      S.missionsDone[l] = true;
      const rw = missionReward(l);
      S.rep += rw.rep; S.wealthUsd += rw.money;
      claimed++;
      toast('مهمة مكتملة: ' + m.name + ' — +$ ' + fmt(rw.money) + ' و +' + rw.rep + ' سمعة');
    }
  }
  if(claimed){ save(); checkLevelUp(); }
  return claimed;
}
function missionProgress(m){
  const have = m.g.have(), need = m.g.need;
  const pct = Math.max(0, Math.min(100, Math.round(have / need * 100)));
  const txt = m.g.money ? ('$ ' + fmt(Math.min(have, need)) + ' / $ ' + fmt(need)) : (Math.min(have, need) + ' / ' + need);
  return { pct, txt, done: have >= need };
}
function openMission(l){
  const m = missionFor(l || (nextMission() ? nextMission().lvl : level()));
  if(!m){
    const cur = level();
    const f = chapterOf(cur) * 10 + 7;
    if(cur >= f && f <= 57 && S.mapChoices[f] == null){ openBranchChoice(f); return; }
    const nxt = missionFor(cur + 1);
    if(nxt){ toast('مهمتك الجاية: ' + nxt.name + ' — ' + 'وصّل للمستوى ' + (cur + 1)); return; }
    toast('كل مهامك متصرفة ✓'); return;
  }
  const p = missionProgress(m);
  const rw = missionReward(m.lvl);
  const doneAlready = !!S.missionsDone[m.lvl];
  openModal(`
    <div class="modal-title">المهمة — المستوى <bdi>${m.lvl}</bdi></div>
    <div class="modal-sub"><b style="color:#f3d894">${m.name}</b><br>${m.t}</div>
    <div class="wealth-progress" style="margin:10px 0 4px"><div class="wealth-progress-fill" style="width:${p.pct}%"></div></div>
    <div class="modal-sub" style="text-align:center"><bdi>${p.txt}</bdi> ${p.done ? '✅' : ''}</div>
    <div class="modal-sub gold-dim" style="text-align:center">المكافأة: +$ ${fmt(rw.money)} · +${rw.rep} سمعة</div>
    <div class="modal-btns">
      ${p.done && !doneAlready ? '<button class="gold-btn" id="ms-claim" type="button">اصرف المكافأة</button>' : ''}
      ${m.view ? '<button class="dark-btn" id="ms-go" type="button">' + (m.cta || 'روح للشاشة') + '</button>' : ''}
      <button class="dark-btn" id="ms-close" type="button">قفل</button>
    </div>`);
  $('#ms-close').onclick = closeModal;
  const mg = $('#ms-go'); if(mg) mg.onclick = () => { closeModal(); go(m.view); };
  const mc = $('#ms-claim'); if(mc) mc.onclick = () => { closeModal(); checkMissions(); render(); };
}
function nodeState(l, cur){
  if(l < cur) return 'done';
  if(l === cur) return 'cur';
  return 'locked';
}
function mapNode(lvl, x, y, name, opts){
  opts = opts || {};
  const cur = level();
  let st = nodeState(lvl, cur);
  if(opts.dim && (st === 'cur' || st === 'done')) st = 'locked'; // المسارات غير المختارة لا تكون حالية أبدًا
  const r = st === 'cur' ? 23 : 16;
  const inner = st === 'done' ? '<text class="mn-txt" x="'+x+'" y="'+(y+5)+'" text-anchor="middle">✓</text>'
    : '<text class="mn-txt" x="'+x+'" y="'+(y+5)+'" text-anchor="middle"><tspan>'+lvl+'</tspan></text>';
  const curTag = st === 'cur' ? '<text class="mn-here" x="'+x+'" y="'+(y-32)+'" text-anchor="middle">أنت هنا</text>' : '';
  const dimCls = opts.dim ? ' dim' : '';
  let label;
  if(opts.labelBelow){
    label = '<text class="mn-name below" x="'+x+'" y="'+(y+r+16)+'" text-anchor="middle">'+name+'</text>';
  } else if(opts.side === 'left'){
    // Arabic RTL: anchor start = visual right edge, so text extends left away from node
    label = '<text class="mn-name" x="'+(x-r-9)+'" y="'+(y+4)+'" text-anchor="start">'+name+'</text>';
  } else {
    label = '<text class="mn-name" x="'+(x+r+9)+'" y="'+(y+4)+'" text-anchor="end">'+name+'</text>';
  }
  return '<g class="map-node '+st+dimCls+'" data-node="'+lvl+'"'+(opts.path!=null?' data-path="'+opts.path+'"':'')+(st==='cur'?' data-cur="1"':'')+'>'
    + '<circle class="mn-ring" cx="'+x+'" cy="'+y+'" r="'+r+'"/>' + inner + curTag + label + '</g>';
}
function mapDiamond(lvl, x, y, cur){
  const st = nodeState(lvl, cur);
  const s = 24;
  const pts = x+','+(y-s)+' '+(x+s)+','+y+' '+x+','+(y+s)+' '+(x-s)+','+y;
  const mark = st === 'done' ? '✓' : '؟';
  const curTag = st === 'cur' ? '<text class="mn-here" x="'+x+'" y="'+(y-s-10)+'" text-anchor="middle">أنت هنا</text>' : '';
  return '<g class="map-node diamond '+st+'" data-node="'+lvl+'"'+(st==='cur'?' data-cur="1"':'')+'>'
    + '<polygon class="mn-diamond" points="'+pts+'"/>'
    + '<text class="mn-txt" x="'+x+'" y="'+(y+6)+'" text-anchor="middle">'+mark+'</text>' + curTag
    + '<text class="mn-name" x="'+(x+s+9)+'" y="'+(y+4)+'" text-anchor="end">قرار مصيري</text></g>';
}
function viewMap(){
  const cur = level();
  const W = 400, TOP = 46, ROW = 90, DIA = 306, LIN0 = 376, LIN_STEP = 56;
  const H = LIN0 + 5 * LIN_STEP + 46;
  let out = '';
  for(let c = CHAPTERS.length - 1; c >= 0; c--){
    const ch = CHAPTERS[c], base = c * 10;
    const diaLvl = base + 7, brLvl = base + 8, outLvl = base + 9, convLvl = base + 10;
    const choice = S.mapChoices[diaLvl];
    let s = '';
    // converge (top center)
    s += mapNode(convLvl, 200, TOP, ch.converge);
    // outcome row
    CH_XS.forEach((x, i) => {
      const dim = choice != null && choice !== i;
      s += mapNode(outLvl, x, TOP + ROW, ch.outcomes[i], { labelBelow:true, dim:dim, path:i });
      s += '<path class="mn-link" d="M '+x+' '+(TOP + ROW - 16)+' Q '+x+' '+(TOP + 40)+' 200 '+(TOP + 16)+'"/>';
    });
    // branch row + links diamond<->branches, branches<->outcomes
    CH_XS.forEach((x, i) => {
      const dim = choice != null && choice !== i;
      s += mapNode(brLvl, x, TOP + ROW * 2, ch.branches[i].name, { labelBelow:true, dim:dim, path:i });
      s += '<line class="mn-link" x1="'+x+'" y1="'+(TOP + ROW + 16)+'" x2="'+x+'" y2="'+(TOP + ROW * 2 - 16)+'"/>';
      s += '<path class="mn-link" d="M 200 '+(DIA - 24)+' Q '+((200 + x) / 2)+' '+((DIA + TOP + ROW * 2) / 2)+' '+x+' '+(TOP + ROW * 2 + 16)+'"/>';
    });
    // diamond
    s += mapDiamond(diaLvl, 200, DIA, cur);
    // linear chain base+6 .. base+1 (top to bottom)
    for(let i = 6; i >= 1; i--){
      const y = LIN0 + (6 - i) * LIN_STEP;
      s += mapNode(base + i, 200, y, ch.missions[i - 1], { side: i % 2 ? 'left' : 'right' });
      if(i < 6) s += '<line class="mn-link" x1="200" y1="'+(y - LIN_STEP + 16)+'" x2="200" y2="'+(y - 16)+'"/>';
      else s += '<line class="mn-link" x1="200" y1="'+(DIA + 24)+'" x2="200" y2="'+(y - 16)+'"/>';
    }
    out += '<div class="map-chapter"><div class="chapter-banner">الفصل '+(c + 1)+': '+ch.name+' <span>· المسار يتفرّع باختياراتك</span></div>'
      + '<svg class="map-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMin meet">' + s + '</svg></div>';
  }
  // current mission bar
  const c = chapterOf(cur), ch = CHAPTERS[c], base = c * 10, idx = cur - base;
  let mission;
  if(idx <= 6) mission = ch.missions[idx - 1];
  else if(idx === 7) mission = 'قرار مصيري';
  else if(idx === 8) mission = S.mapChoices[base + 7] != null ? ch.branches[S.mapChoices[base + 7]].name : 'اختر طريقك';
  else if(idx === 9) mission = S.mapChoices[base + 7] != null ? ch.outcomes[S.mapChoices[base + 7]] + ' — كمّل مهام عشان تتقدم' : 'نتيجة اختيارك';
  else mission = ch.converge;
  const nextDia = base + 7;
  const hint = cur < nextDia ? 'أتممها لتفتح «قرار مصيري» عند المستوى ' + nextDia : (idx === 7 ? 'اختار طريقك — كل طريق له مخاطرة وعائد معلن' : 'كمّل على طريقك للمستوى الجاي');
  const nm = nextMission();
  const nmProg = nm ? missionProgress(nm) : null;
  const mmExtra = nm ? `<span>${nm.t} · المكافأة: +$ ${fmt(missionReward(nm.lvl).money)} و +2 سمعة</span>` : '';
  const nmBar = nm ? `<div class="wealth-progress" style="margin-top:6px"><div class="wealth-progress-fill" style="width:${nmProg.pct}%"></div></div>` : '';
  return `
  <div class="panel map-panel">
    <div class="panel-head">
      <div><div class="panel-title">خريطة الإمبراطورية</div><div class="panel-sub">طريقك من البداية للعرش · 60 مستوى · قراراتك بتشكّل المسار</div></div>
      <div class="luck-today">مستواك<br><b><bdi>${cur}</bdi> / 60</b></div>
    </div>
    <div class="map-legend">
      <span><i class="lg-dot done"></i>مكتملة</span>
      <span><i class="lg-dot cur"></i>الحالية</span>
      <span><i class="lg-dia"></i>تتفرّع باختياراتك</span>
      <span><i class="lg-dot locked"></i>مقفلة</span>
    </div>
    <div class="map-scroll" id="map-scroll">${out}</div>
    <div class="map-mission">
      <div class="mm-txt"><b>المهمة الحالية: ${nm ? nm.name : mission}</b><span>${hint}</span>${mmExtra}${nmBar}</div>
      <button class="gold-btn sm" id="mm-go" type="button">عرض المهمة</button>
    </div>
  </div>`;
}
function branchReward(diaLvl, b){
  const mult = b.risk === 'عالية' ? 1.5 : b.risk === 'منخفضة' ? 0.6 : (b.dep === 'معلومات' ? 1.2 : 1);
  return { money: Math.round(levelMoney(diaLvl) * 5 * mult / 50) * 50, gems: b.gems };
}
/* تبعات القرار المصيري: كل طريق ليه شرط حقيقي من حالة لعبك (مهارة/قرارات، مش حظ).
   الشرط مش متوفر = الأشرار بيسرقوا 10-25% من ثروتك وترجع مستوى ورا (سمعة -2).
   «حظ محسوب» هو الوحيد اللي فيه قرعة 50% — ومعلن إنه حظ. */
const VILLAINS = ['فتوة البساتين','نمس العطارين','قرضاي المواني','زعيم الحارة','ثعلب الصفقات','شبح المجلس'];
function branchReq(dep, diaLvl){
  const ch = chapterOf(diaLvl) + 1;
  switch(dep){
    case 'رأس مال':   return { ok: S.wealthUsd >= levelMoney(diaLvl) * 30, txt: 'ثروة ≥ <bdi>$ ' + fmt(levelMoney(diaLvl) * 30) + '</bdi>' };
    case 'سمعة':      return { ok: (S.counters.taskClaims || 0) >= 4 * ch, txt: '<bdi>' + (4 * ch) + '</bdi> مكافآت يومية متصرفة' };
    case 'معلومات':   return { ok: (S.counters.stockTrades || 0) >= 2 * ch, txt: '<bdi>' + (2 * ch) + '</bdi> صفقات أسهم (بحث السوق)' };
    case 'تسليح':     return { ok: Object.keys(S.owned).length >= 4 * ch, txt: '<bdi>' + (4 * ch) + '</bdi> أصول مملوكة' };
    case 'حظ محسوب':  return { ok: null, txt: 'قرعة: فرصة 50% (حظ)' };
    default:          return { ok: true, txt: '' };
  }
}
function openBranchChoice(diaLvl){
  const c = chapterOf(diaLvl), ch = CHAPTERS[c];
  if(S.mapChoices[diaLvl] != null){ toast('اخترت طريقك هنا خلاص'); return; }
  const cards = ch.branches.map((b, i) => {
    const rw = branchReward(diaLvl, b);
    const req = branchReq(b.dep, diaLvl);
    const reqLine = req.ok === null
      ? '<span class="br-req">' + req.txt + '</span>'
      : '<span class="br-req ' + (req.ok ? 'ok' : 'no') + '">' + (req.ok ? '✓ جاهز: ' : '✗ ناقصك: ') + req.txt + '</span>';
    return `
    <button class="br-card" data-br="${i}" type="button">
      <b>${b.name}</b>
      <span>مخاطرة: <i class="risk-${b.risk === 'عالية' ? 'hi' : b.risk === 'وسط' ? 'mid' : 'low'}">${b.risk}</i> · يعتمد على: ${b.dep}</span>
      ${reqLine}
      <span class="br-reward">+$ ${fmt(rw.money)} · +${rw.gems} جوهرة</span>
    </button>`;
  }).join('');
  openModal(`
    <div class="modal-title">قرار مصيري — المستوى <bdi>${diaLvl}</bdi></div>
    <div class="modal-sub">كل طريق معلن مخاطرته وعائده وشرط نجاحه قبل ما تختار. لو دخلت طريق وشرطه ناقص، الأشرار هيستغلوك: سرقة 10-25% من ثروتك وترجع مستوى ورا. اختيارك نهائي للفصل ده.</div>
    <div class="br-grid">${cards}</div>
    <div class="modal-btns"><button class="dark-btn" id="m-cancel" type="button">فكّر شوية</button></div>`);
  $('#m-cancel').onclick = closeModal;
  document.querySelectorAll('[data-br]').forEach(b => b.onclick = () => {
    const i = +b.dataset.br;
    const br = ch.branches[i];
    const rw = branchReward(diaLvl, br);
    S.mapChoices[diaLvl] = i;
    const req = branchReq(br.dep, diaLvl);
    const ok = req.ok === null ? Math.random() < 0.5 : req.ok;
    if(ok){
      S.wealthUsd += rw.money;
      S.gems += rw.gems;
      save(); render();
      openModal(`
        <div class="modal-title">نجحت الصفقة ✓</div>
        <div class="modal-sub"><b style="color:#f3d894">${br.name}</b><br>كنت جاهز بـ${br.dep} فالصفقة عدّت لصالحك.</div>
        <div class="modal-sub" style="text-align:center;color:#9fe6a0">+$ ${fmt(rw.money)} · +${rw.gems} جوهرة</div>
        <div class="modal-btns"><button class="gold-btn" id="br-done" type="button">كمّل</button></div>`);
      $('#br-done').onclick = () => { closeModal(); render(); };
    } else {
      const pct = 10 + Math.floor(Math.random() * 16); // 10-25%
      const stolen = Math.round(S.wealthUsd * pct / 100 / 50) * 50;
      S.wealthUsd = Math.max(0, S.wealthUsd - stolen);
      S.rep = Math.max(0, S.rep - 2);
      save(); render();
      openModal(`
        <div class="modal-title">${VILLAINS[c]} ضربك ⚠️</div>
        <div class="modal-sub"><b style="color:#f3d894">${br.name}</b><br>دخلت الصفقة و${br.dep} ناقصك — ${VILLAINS[c]} استغلك وسرق <bdi>${pct}%</bdi> من ثروتك، ورجعت مستوى ورا.</div>
        <div class="modal-sub" style="text-align:center;color:#e88">-$ ${fmt(stolen)} · -2 سمعة</div>
        <div class="modal-sub gold-dim" style="text-align:center">المرة الجاية جهّز الشرط الأول: ${req.txt}</div>
        <div class="modal-btns"><button class="gold-btn" id="br-done" type="button">هتعوّض</button></div>`);
      $('#br-done').onclick = () => { closeModal(); render(); };
    }
  });
}

/* ================= Market events (أحداث السوق) ================= */
/* حدث يومي محدد بالتاريخ (نفس الحدث لكل اللاعبين في نفس اليوم): طفرة أو أزمة
   بتأثر على الأسهم و/أو دخل الأصول — وعليه قرار: استثمار/تحوّط أو استحمال. */
const MARKET_EVENTS = {
  boom_stocks:   { name:'طفرة أسهم',        icon:'📈', desc:'أخبار اقتصادية قوية — أسعار الأسهم طالعة 20% النهارده', mults:{ stock:1.2 }, kind:'boom' },
  crash_stocks:  { name:'انهيار أسهم',      icon:'📉', desc:'موجة بيع عامة — أسعار الأسهم نازلة 20% النهارده',      mults:{ stock:0.8 }, kind:'crisis' },
  boom_property: { name:'طفرة عقارات',      icon:'🏘️', desc:'طلب عالي على الإيجارات — دخل العقارات +25% النهارده',  mults:{ houseInc:1.25 }, kind:'boom' },
  boom_factory:  { name:'طفرة صناعة',       icon:'🏭', desc:'عقود تصدير جديدة — دخل المصانع +25% النهارده',          mults:{ factInc:1.25 }, kind:'boom' },
  crisis_market: { name:'أزمة شاملة',       icon:'🌪️', desc:'أزمة اقتصادية عامة — الأسهم -25% ودخل كل الأصول -10%', mults:{ stock:0.75, allInc:0.9 }, kind:'crisis' },
};
function marketEvent(){
  const today = new Date().toDateString();
  const keys = Object.keys(MARKET_EVENTS);
  const h = hashStr(today) % 8; // 3 من 8 أيام بدون حدث
  if(h >= keys.length) return null;
  return Object.assign({ id: keys[h], today }, MARKET_EVENTS[keys[h]]);
}
function marketState(){
  const today = new Date().toDateString();
  if(!S.market || S.market.day !== today) S.market = { day: today, decided: false, shown: false, hedge: false, invest: false };
  return S.market;
}
function marketMult(key){
  const ev = marketEvent();
  if(!ev) return 1;
  const ms = marketState();
  let m = ev.mults[key] || 1;
  if(m < 1 && ms.hedge) m = 1;              // التحوّط يلغي الخسارة
  if(m > 1 && ms.invest) m = 1 + (m - 1) * 2; // المضاعفة تكبّر المكسب
  return m;
}
function marketHedgeCost(){ return scaledCost(2, 0.02); } // hedge always cheaper than the loss it cancels
function marketInvestCost(){ return scaledCost(3, 0.10); }
function maybeShowMarketEvent(){
  const ev = marketEvent();
  if(!ev) return;
  const ms = marketState();
  if(ms.shown || current !== 'home') return;
  ms.shown = true; save();
  const hc = marketHedgeCost(), ic = marketInvestCost();
  openModal(`
    <div class="modal-title">${ev.icon} حدث السوق: ${ev.name}</div>
    <div class="modal-sub">${ev.desc}</div>
    ${ev.kind === 'crisis'
      ? `<div class="modal-sub gold-dim">قرارك: تحوّط يكلف <bdi>$ ${fmt(hc)}</bdi> ويلغي خسارة الحدث بالكامل — أو استحمل الخسارة زي ما هي.</div>`
      : `<div class="modal-sub gold-dim">قرارك: استثمر <bdi>$ ${fmt(ic)}</bdi> دلوقتي وتضاعف مكسب الحدث — أو اكتفي بالمكسب العادي.</div>`}
    <div class="modal-btns">
      ${ev.kind === 'crisis'
        ? `<button class="gold-btn" id="mk-hedge" type="button">تحوّط — <bdi>$ ${fmt(hc)}</bdi></button>
           <button class="dark-btn" id="mk-pass" type="button">استحمل</button>`
        : `<button class="gold-btn" id="mk-invest" type="button">ضاعفها — <bdi>$ ${fmt(ic)}</bdi></button>
           <button class="dark-btn" id="mk-pass" type="button">اكتفي</button>`}
    </div>`);
  const done = () => { ms.decided = true; save(); closeModal(); render(); };
  const mh = $('#mk-hedge'); if(mh) mh.onclick = () => { if(S.wealthUsd < hc){ toast('رصيدك مش كفاية للتحوّط', true); return; } S.wealthUsd -= hc; ms.hedge = true; toast('تحوّطت ✓ — خسارة الحدث اتلغت'); done(); };
  const mi = $('#mk-invest'); if(mi) mi.onclick = () => { if(S.wealthUsd < ic){ toast('رصيدك مش كفاية للاستثمار', true); return; } S.wealthUsd -= ic; ms.invest = true; toast('استثمرت في الحدث ✓ — المكسب اتضاعف'); done(); };
  const mp = $('#mk-pass'); if(mp) mp.onclick = done;
}
function marketBanner(){
  const ev = marketEvent();
  if(!ev) return '';
  const ms = marketState();
  const status = ms.hedge ? ' · متحوّط ✓' : ms.invest ? ' · مكسب مضاعف ✓' : '';
  return `<div class="market-banner ${ev.kind}">${ev.icon} ${ev.name}: ${ev.desc}${status}</div>`;
}

/* ================= Weekly leaderboard (متصدرين الأسبوع) ================= */
/* منافسة أسبوعية على أكبر نمو ثروة (مش إجمالي الثروة). الجوائز: 5000/3000/1000 جوهرة */
function weekId(){
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // بداية الأسبوع: الاتنين
  return d.toDateString();
}
function weekRng(seed){
  let a = hashStr(seed);
  return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function weeklyGains(id){
  return LB_PLAYERS.map(p => {
    const r = weekRng(id + p.name);
    return { name: p.name, gain: Math.round(p.wealth * (0.005 + r() * 0.075)) };
  });
}
function checkWeek(){
  const id = weekId();
  if(!S.week){ S.week = { id, wealth0: S.wealthUsd }; save(); return; }
  if(S.week.id === id) return;
  // settle last week
  const myGain = Math.max(0, S.wealthUsd - (S.week.wealth0 || 0));
  const all = weeklyGains(S.week.id).concat([{ name: 'أنت', gain: myGain, me: true }]).sort((a, b) => b.gain - a.gain);
  const rank = all.findIndex(x => x.me) + 1;
  const prizes = [5000, 3000, 1000];
  if(rank <= 3 && myGain > 0){
    S.gems += prizes[rank - 1];
    toast('انتهى الأسبوع: جيت #<bdi>' + rank + '</bdi> في نمو الثروة! جائزتك +' + fmt(prizes[rank - 1]) + ' جوهرة 🏆');
  } else {
    toast('انتهى الأسبوع: جيت #<bdi>' + rank + '</bdi> في نمو الثروة. أسبوع جديد بدأ — عوّض!');
  }
  S.week = { id, wealth0: S.wealthUsd };
  save();
}
function viewWeeklyBoard(){
  const id = weekId();
  const myGain = Math.max(0, S.wealthUsd - (S.week ? S.week.wealth0 || 0 : 0));
  const all = weeklyGains(id).concat([{ name: 'أنت', gain: myGain, me: true }]).sort((a, b) => b.gain - a.gain);
  const rows = all.map((p, i) => {
    const r = i + 1;
    const medal = r === 1 ? 'gold' : r === 2 ? 'silver' : r === 3 ? 'bronze' : '';
    return `<div class="lb-row ${p.me ? 'me' : ''}">
      <span class="lb-rank ${medal}">${medal ? '' : '<bdi>'+r+'</bdi>'}</span>
      <span class="lb-name">${p.name}${p.me ? ' 👑' : ''}</span>
      <span class="lb-wealth" style="color:#9fe6a0">+<bdi>$ ${fmt(p.gain)}</bdi></span>
    </div>`;
  }).join('');
  const now = new Date(); const end = new Date(now); end.setDate(end.getDate() + (7 - ((end.getDay() + 6) % 7))); end.setHours(0,0,0,0);
  const days = Math.ceil((end - now) / 86400000);
  return `<div class="set-card" style="margin-bottom:10px">
    <div class="set-title">🏆 متصدرين الأسبوع</div>
    <div class="set-sub">أكبر نمو ثروة من بداية الأسبوع · الجوائز: الأول 5,000 · التاني 3,000 · التالت 1,000 جوهرة · باقي <bdi>${days}</bdi> يوم</div>
    ${rows}
  </div>`;
}
const LB_PLAYERS = [
  { name:'عم رمضان',   wealth: 84200000 },
  { name:'كابتن مجدي', wealth: 61800000 },
  { name:'أسطورة_99',  wealth: 47500000 },
  { name:'ملك الصفقات', wealth: 33900000 },
  { name:'صائد الفرص', wealth: 22100000 },
  { name:'باشا الحي',  wealth: 15400000 },
  { name:'نمر العقارات', wealth: 9800000 },
  { name:'وحش البورصة', wealth: 5200000 },
  { name:'دون القاهرة', wealth: 2700000 },
  { name:'غزال التجارة', wealth: 1400000 },
];
function myRank(){
  const all = LB_PLAYERS.map(p => p.wealth).concat([S.wealthUsd]).sort((a,b) => b - a);
  return all.indexOf(S.wealthUsd) + 1;
}
function viewLeaderboard(){
  const weekly = viewWeeklyBoard();
  const rows = LB_PLAYERS.map((p, i) => {
    const r = i + 1;
    const medal = r === 1 ? 'gold' : r === 2 ? 'silver' : r === 3 ? 'bronze' : '';
    return `<div class="lb-row">
      <span class="lb-rank ${medal}">${medal ? '' : '<bdi>'+r+'</bdi>'}</span>
      <span class="lb-name">${p.name}</span>
      <span class="lb-wealth"><bdi>$ ${fmt(p.wealth)}</bdi></span>
    </div>`;
  }).join('');
  const mine = myRank();
  return `
  <div class="panel">
    <div class="panel-head">
      <div><div class="panel-title">المتصدرين</div><div class="panel-sub">أعلى ثروة في اللعبة · ترتيب تجريبي (بيانات عينة)</div></div>
    </div>
    ${weekly}
    ${rows}
    <div class="lb-row me">
      <span class="lb-rank">${mine <= 10 ? '' : '<bdi>'+mine+'</bdi>'}${mine===1?'':''}</span>
      <span class="lb-name">لاعب Empire <span class="you-chip">أنت</span></span>
      <span class="lb-wealth"><bdi>$ ${fmt(S.wealthUsd)}</bdi></span>
    </div>
    <div class="ufc-footer">ترتيبك الحالي: <bdi>#${mine}</bdi> · الترتيب بيتحدث مع كل معاملة</div>
  </div>`;
}

/* ================= Tasks (المهام) ================= */
function taskList(){
  const wins = Object.values(S.ufcBets).filter(b => b.status === 'won').length;
  return [
    { id:'t1', name:'امتلك أول أصل من المتجر',      prog:Math.min(1, Object.keys(S.owned).length), goal:1, reward:{rep:5} },
    { id:'t2', name:'لِف لفة الحظ مرة النهارده',    prog:S.spinsToday,                goal:1,       reward:{rep:3, gems:100} },
    { id:'t3', name:'حوّل جواهر لدولار مرة',        prog:S.counters.converts,         goal:1,       reward:{rep:3} },
    { id:'t4', name:'حصّل دخل أصولك مرة',           prog:S.counters.collects,         goal:1,       reward:{rep:1} },
    { id:'t5', name:'اكسب رهان UFC',                prog:wins,                        goal:1,       reward:{rep:2} },
    { id:'t6', name:'وصّل ثروتك مليون دولار',       prog:Math.min(1000000, S.wealthUsd), goal:1000000, reward:{rep:3}, money:true },
  ];
}
function taskDayReset(){
  const today = new Date().toDateString();
  if(S.taskDay !== today){ S.taskDay = today; S.taskClaimed = {}; S.spinsToday = 0; save(); }
}
function viewTasks(){
  taskDayReset();
  const rows = taskList().map(t => {
    const done = t.prog >= t.goal;
    const claimed = !!S.taskClaimed[t.id];
    const rw = (t.reward.rep ? '+' + t.reward.rep + ' سمعة' : '') + (t.reward.gems ? '+' + t.reward.gems + ' جوهرة' : '');
    const pv = t.money ? '$ ' + fmt(t.prog) : fmt(Math.min(t.prog, t.goal));
    const gv = t.money ? '$ ' + fmt(t.goal) : fmt(t.goal);
    return `<div class="task-row ${claimed?'claimed':''}">
      <div class="task-info">
        <div class="task-name">${t.name}</div>
        <div class="task-prog"><div class="stat-bar"><i style="width:${Math.min(100, t.prog/t.goal*100)}%"></i></div><span class="task-num"><bdi>${pv}</bdi> من <bdi>${gv}</bdi></span></div>
      </div>
      <div class="task-side">
        <div class="task-reward">${rw}</div>
        ${claimed ? '<span class="task-done">اتسلّمت ✓</span>'
          : done ? `<button class="gold-btn small" data-claim="${t.id}" type="button">استلام</button>`
          : '<span class="task-wait">لسه</span>'}
      </div>
    </div>`;
  }).join('');
  return `
  <div class="panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">المهام</div>
        <div class="panel-sub">مهام يومية · بتتجدد كل يوم · المكافآت سمعة وجواهر</div>
      </div>
    </div>
    ${viewDailyReward()}
    <div class="task-list">${rows}</div>
    ${viewAchievements()}
    ${viewCharity()}
  </div>`;
}

/* ================= Daily reward (هدية اليوم) ================= */
/* 100 جوهرة كل يوم متواصل، واليوم السابع من السلسلة = 1,000 جوهرة */
function dailyState(){
  if(!S.daily) S.daily = { streak:0, last:'' };
  return S.daily;
}
function dailyRewardToday(){ const st = dailyState().streak; return ((st + 1) % 7 === 0) ? 1000 : 100; }
function viewDailyReward(){
  const d = dailyState();
  const today = new Date().toDateString();
  const claimed = d.last === today;
  const next = dailyRewardToday();
  return `<div class="set-card" style="margin-bottom:10px">
    <div class="set-title">🎁 هدية اليوم</div>
    <div class="set-sub">ادخل كل يوم وخد هديتك: 100 جوهرة يوميًا، ولو كمّلت 7 أيام ورا بعض اليوم السابع بـ 1,000 جوهرة.</div>
    <div class="daily-row">
      <span>سلسلتك: <b><bdi>${d.streak}</bdi> يوم</b> ${d.streak > 0 && !claimed ? '⚠️ متدخلش النهارده = بتتصفر' : ''}</span>
      ${claimed
        ? '<span class="owned-chip">اتصرفت النهارده ✓</span>'
        : `<button class="gold-btn sm" id="daily-claim" type="button">اصرف +<bdi>${fmt(next)}</bdi> جوهرة</button>`}
    </div>
  </div>`;
}
function claimDaily(){
  const d = dailyState();
  const today = new Date().toDateString();
  if(d.last === today){ toast('صرفت هدية النهارده خلاص — ارجع بكرة', true); return; }
  const y = new Date(Date.now() - 86400000).toDateString();
  d.streak = (d.last === y) ? d.streak + 1 : 1;
  d.last = today;
  const reward = (d.streak % 7 === 0) ? 1000 : 100;
  S.gems += reward;
  save(); render();
  toast(reward === 1000
    ? 'أسبوع كامل! 🎉 هدية اليوم السابع: +1,000 جوهرة'
    : 'هدية اليوم: +100 جوهرة (سلسلة ' + d.streak + (7 - (d.streak % 7) === 1 ? ' — بكرة الـ 1,000!' : (d.streak === 1 ? ' يوم)' : d.streak <= 10 ? ' أيام)' : ' يوم)')));
}

/* ================= Achievements (الإنجازات) ================= */
const ACHIEVEMENTS = [
  { id:'a1',  icon:'🏠', name:'أول خطوة',      desc:'امتلك أول أصل',                 cond:() => Object.keys(S.owned).length >= 1 },
  { id:'a2',  icon:'🏗️', name:'تاجر',          desc:'امتلك 10 أصول',                 cond:() => Object.keys(S.owned).length >= 10 },
  { id:'a3',  icon:'🏙️', name:'إمبراطور عقارات', desc:'امتلك 30 أصل',                cond:() => Object.keys(S.owned).length >= 30 },
  { id:'a4',  icon:'💵', name:'أول مليون',     desc:'وصّل ثروتك مليون دولار',        cond:() => S.wealthUsd >= 1000000 },
  { id:'a5',  icon:'💰', name:'مئة مليون',     desc:'وصّل ثروتك 100 مليون',          cond:() => S.wealthUsd >= 100000000 },
  { id:'a6',  icon:'💎', name:'ملياردير',      desc:'وصّل ثروتك مليار دولار',        cond:() => S.wealthUsd >= 1000000000 },
  { id:'a7',  icon:'🥊', name:'أول نزال',      desc:'اكسب أول رهان UFC',             cond:() => Object.values(S.ufcBets).filter(b => b.status === 'won').length >= 1 },
  { id:'a8',  icon:'🏆', name:'وحش الحلبة',    desc:'اكسب 10 رهانات UFC',            cond:() => Object.values(S.ufcBets).filter(b => b.status === 'won').length >= 10 },
  { id:'a9',  icon:'📈', name:'تاجر السوق',    desc:'نفّذ 10 صفقات أسهم',            cond:() => (S.counters.stockTrades || 0) >= 10 },
  { id:'a10', icon:'🎰', name:'عجلة الحظ',     desc:'العب الروليت 25 مرة',           cond:() => (S.counters.spins || 0) >= 25 },
  { id:'a11', icon:'🔥', name:'أسبوع نار',     desc:'سلسلة دخول 7 أيام',             cond:() => dailyState().streak >= 7 },
  { id:'a12', icon:'🏭', name:'الصنايعي',      desc:'امتلك أول مصنع',                cond:() => Object.keys(S.owned).some(id => { const it = findItem(id); return it && (it.kind === 'fsmall' || it.kind === 'fbig'); }) },
  { id:'a13', icon:'⚽', name:'رئيس نادي',     desc:'امتلك نادي كورة',               cond:() => Object.keys(S.owned).some(id => { const it = findItem(id); return it && it.kind === 'club'; }) },
  { id:'a14', icon:'🏦', name:'صاحب بنك',      desc:'امتلك بنك',                     cond:() => Object.keys(S.owned).some(id => { const it = findItem(id); return it && it.kind === 'bank'; }) },
  { id:'a15', icon:'🏝️', name:'ملك الجزر',     desc:'امتلك جزيرة خاصة',              cond:() => Object.keys(S.owned).some(id => { const it = findItem(id); return it && it.kind === 'island'; }) },
  { id:'a16', icon:'🤝', name:'يد العون',      desc:'تبرّع لأول مشروع خيري',         cond:() => (S.counters.charity || 0) >= 1 },
  { id:'a17', icon:'⭐', name:'نصف الطريق',    desc:'وصّل للمستوى 30',               cond:() => level() >= 30 },
  { id:'a18', icon:'👑', name:'الإمبراطور',    desc:'وصّل للمستوى 60',               cond:() => level() >= 60 },
];
function checkAchievements(){
  if(!S.ach) S.ach = {};
  let fresh = 0;
  for(const a of ACHIEVEMENTS){
    if(!S.ach[a.id] && a.cond()){ S.ach[a.id] = Date.now(); fresh++; toast('إنجاز جديد ' + a.icon + ' ' + a.name); }
  }
  if(fresh) save();
}
function viewAchievements(){
  const unlocked = ACHIEVEMENTS.filter(a => S.ach && S.ach[a.id]).length;
  const grid = ACHIEVEMENTS.map(a => {
    const on = S.ach && S.ach[a.id];
    return `<div class="ach ${on ? 'on' : ''}" title="${a.desc}">
      <span class="ach-icon">${a.icon}</span>
      <span class="ach-name">${a.name}</span>
      <span class="ach-desc">${on ? a.desc : '🔒 ' + a.desc}</span>
    </div>`;
  }).join('');
  return `<div class="set-card" style="margin-top:10px">
    <div class="set-title">الإنجازات <span class="set-sub">(${unlocked} / ${ACHIEVEMENTS.length})</span></div>
    <div class="ach-grid">${grid}</div>
  </div>`;
}

/* ================= Charity (الخير والمشاريع) ================= */
/* تبرع = سمعة. مشاريع كبيرة لمرة واحدة + تبرع يومي متكرر (حد 3 مرات/يوم) */
const CHARITY_PROJECTS = [
  { id:'ch1', name:'بئر مياه لقرية',     costL:3,  rep:2,  desc:'مياه شرب نظيفة لقرية كاملة' },
  { id:'ch2', name:'ترميم مدرسة',        costL:6,  rep:5,  desc:'فصول جديدة لـ 200 طالب' },
  { id:'ch3', name:'وحدة غسيل كلوي',     costL:12, rep:10, desc:'أجهزة تنقذ مرضى كل شهر' },
  { id:'ch4', name:'مستشفى خيري',        costL:20, rep:18, desc:'علاج مجاني لآلاف الأسر' },
];
function scaledCost(mult, capPct){ // level-scaled, but never above capPct of net worth so late game stays affordable
  return Math.max(500, Math.round(Math.min(levelMoney(level()) * mult, netWorthUsd() * capPct) / 50) * 50);
}
function charityCost(p){ return scaledCost(p.costL, 0.10); }
function viewCharity(){
  const today = new Date().toDateString();
  const todayCount = S.charityDay === today ? (S.charityCount || 0) : 0;
  const projects = CHARITY_PROJECTS.map(p => {
    const done = S.charityDone && S.charityDone[p.id];
    const cost = charityCost(p);
    return `<div class="task-row ${done ? 'claimed' : ''}">
      <div class="task-info"><b>${p.name}</b><span>${p.desc} · +${p.rep} سمعة</span></div>
      ${done ? '<span class="owned-chip">تم ✓</span>'
        : `<button class="gold-btn sm" data-charity="${p.id}" type="button">تبرّع <bdi>$ ${fmt(cost)}</bdi></button>`}
    </div>`;
  }).join('');
  const quickCost = scaledCost(2, 0.10);
  return `<div class="set-card" style="margin-top:10px">
    <div class="set-title">🤲 الخير والمشاريع</div>
    <div class="set-sub">التبرع بيرفع سمعتك في المدينة. التكلفة بتكبر مع مستواك — والسمعة بتفتح مستويات.</div>
    ${projects}
    <div class="task-row">
      <div class="task-info"><b>صدقة اليوم</b><span>+1 سمعة · متاح <bdi>${Math.max(0, 3 - todayCount)}</bdi>/3 النهارده</span></div>
      <button class="dark-btn sm" id="charity-quick" type="button" ${todayCount < 3 ? '' : 'disabled'}>تبرّع <bdi>$ ${fmt(quickCost)}</bdi></button>
    </div>
  </div>`;
}
function donateCharity(id){
  const p = CHARITY_PROJECTS.find(x => x.id === id);
  if(!p || (S.charityDone && S.charityDone[p.id])) return;
  const cost = charityCost(p);
  if(S.wealthUsd < cost){ toast('رصيدك مش كفاية للتبرع ده', true); return; }
  S.wealthUsd -= cost;
  S.rep += p.rep;
  if(!S.charityDone) S.charityDone = {};
  S.charityDone[p.id] = Date.now();
  S.counters.charity = (S.counters.charity || 0) + 1;
  save(); checkLevelUp(); render();
  toast('تبرعت بـ ' + p.name + ' 🤲 — +' + p.rep + ' سمعة. ربنا يباركلك.');
}
function donateQuick(){
  const today = new Date().toDateString();
  if(S.charityDay !== today){ S.charityDay = today; S.charityCount = 0; }
  if((S.charityCount || 0) >= 3){ toast('وصلت للحد اليومي (3 تبرعات)', true); return; }
  const cost = scaledCost(2, 0.10);
  if(S.wealthUsd < cost){ toast('رصيدك مش كفاية', true); return; }
  S.wealthUsd -= cost;
  S.rep += 1;
  S.charityCount++;
  S.counters.charity = (S.counters.charity || 0) + 1;
  save(); checkLevelUp(); render();
  toast('صدقتك وصلت 🤲 — +1 سمعة');
}
function claimTask(id){
  taskDayReset();
  const t = taskList().find(x => x.id === id);
  if(!t || S.taskClaimed[id] || t.prog < t.goal) return;
  S.taskClaimed[id] = true;
  S.counters.taskClaims++;
  if(t.reward.rep) S.rep += t.reward.rep;
  if(t.reward.gems) S.gems += t.reward.gems;
  save(); checkLevelUp(); render();
  toast('مكافأتك وصلت: ' + (t.reward.rep ? '+' + t.reward.rep + ' سمعة ' : '') + (t.reward.gems ? '+' + t.reward.gems + ' جوهرة' : ''));
}


/* ================= Subscriptions (الاشتراكات) ================= */
const SUB_TIERS = [
  { id:'pass',  name:'KING PASS',  price:250,  gems:3000,
    perks:['+3,000 جوهرة كل شهر','سكنات كروت حصرية','بدون إعلانات','+2 خانة إمبراطورية','اسم ذهبي في المتصدرين'] },
  { id:'plus',  name:'KING PLUS',  price:500,  gems:6000,
    perks:['+6,000 جوهرة كل شهر','كل مميزات KING PASS','ملابس شخصيات حصرية','تقارير مفصلة لأصولك','صندوق شهري'] },
  { id:'royal', name:'KING ROYAL', price:1000, gems:9000,
    perks:['+9,000 جوهرة كل شهر','كل مميزات KING PLUS','دخول مبكر 7 أيام للمتجر','إطار ذهبي ملكي للبروفايل','أولوية الدعم'] },
];
function subTier(){ return S.sub ? SUB_TIERS.find(t => t.id === S.sub.tier) : null; }
/* منحة الجواهر الشهرية: أول مرة عند التفعيل، وبعدين كل 30 يوم طول ما الاشتراك شغال */
function checkSub(){
  if(!S.sub) return;
  const t = subTier(); if(!t) return;
  const month = 30 * 24 * 60 * 60 * 1000;
  if(!S.sub.lastGrant){ S.sub.lastGrant = S.sub.at || Date.now(); }
  let grants = 0;
  while(Date.now() - S.sub.lastGrant >= month){ S.sub.lastGrant += month; grants++; }
  if(grants > 0){
    S.gems += t.gems * grants; save();
    toast('منحة ' + t.name + ': +' + fmt(t.gems * grants) + ' جوهرة' + (grants > 1 ? ' (×' + grants + ')' : ''));
  }
}
function viewSubCard(){
  const active = subTier();
  const tiers = SUB_TIERS.map(t => {
    const on = active && active.id === t.id;
    return `<div class="sub-tier ${on?'on':''}">
      <div class="sub-tier-head"><b>${t.name}</b><span class="sub-price"><bdi>${fmt(t.price)}</bdi> ج.م / شهر</span></div>
      <ul class="sub-perks">${t.perks.map(p => `<li>${p}</li>`).join('')}</ul>
      ${on ? '<div class="sub-on">اشتراكك الحالي ✓ (وضع البيتا)</div>'
           : `<button class="gold-btn sm" data-sub="${t.id}" type="button">اشترك — <bdi>${fmt(t.price)}</bdi> ج.م</button>`}
    </div>`;
  }).join('');
  return `<div class="set-card">
    <div class="set-title">الاشتراكات</div>
    <div class="set-sub">جواهر شهرية + مميزات شكلية وراحة · الدفع يدوي عن طريق المالك — مفيش خصم تلقائي</div>
    ${tiers}
    <div class="set-sub" style="margin-top:8px">عندك كود اشتراك؟ <button class="chip-btn sm" id="kp-code" type="button">عندي كود</button></div>
  </div>`;
}
function openSubFlow(tierId){
  const t = SUB_TIERS.find(x => x.id === tierId);
  if(!t) return;
  // Step 1: Messenger first. TODO(owner): paste the real Messenger page URL here when Shehab sends it.
  const MESSENGER_URL = 'https://m.me/61590256994278'; // صفحة KING marketing — اعتمدها شهاب (34219551)
  openModal(`
    <div class="modal-title">${t.name} — <bdi>${fmt(t.price)}</bdi> ج.م / شهر</div>
    <div class="modal-sub"><b>الخطوة 1 من 3:</b> كلّمنا على صفحة ماسنجر وقول إنك عايز تشترك في ${t.name}</div>
    <div class="modal-btns">
      <button class="gold-btn" id="sub-msg" type="button">فتح صفحة ماسنجر</button>
      <button class="dark-btn" id="sub-done" type="button">تواصلت على ماسنجر ✓</button>
      <button class="dark-btn" id="m-cancel" type="button">قفل</button>
    </div>
    <div class="modal-sub gold-dim" style="margin-top:6px">رابط الصفحة هيتحدد قريبًا — الزرار شغال فور الإضافة</div>`);
  $('#m-cancel').onclick = closeModal;
  $('#sub-msg').onclick = () => {
    if(MESSENGER_URL){ window.open(MESSENGER_URL, '_blank'); }
    else toast('رابط صفحة ماسنجر لسه بيتأكد — جرّب تاني قريب', true);
  };
  $('#sub-done').onclick = () => openSubWalletStep(t);
}
function openSubWalletStep(t){
  // Step 2: wallet number revealed ONLY here, after the player confirmed Messenger contact.
  openModal(`
    <div class="modal-title">${t.name} — <bdi>${fmt(t.price)}</bdi> ج.م / شهر</div>
    <div class="modal-sub"><b>الخطوة 2 من 3:</b> حوّل <bdi>${fmt(t.price)}</bdi> ج.م بمحفظة اتصالات كاش على الرقم ده:</div>
    <div class="wallet-box"><bdi class="wallet-num">01155390820</bdi><button class="chip-btn sm" id="wallet-copy" type="button">نسخ</button></div>
    <div class="modal-sub">بعد التحويل ابعت صورة التحويل على ماسنجر.<br><b>الخطوة 3:</b> المالك يراجع ويبعتلك كود يُستخدم مرة واحدة — ارجع هنا واضغط «عندي كود».</div>
    <div class="modal-btns"><button class="dark-btn" id="m-cancel" type="button">تمام</button></div>`);
  $('#m-cancel').onclick = closeModal;
  $('#wallet-copy').onclick = () => { try{ navigator.clipboard.writeText('01155390820'); }catch(e){} toast('الرقم اتنسخ'); };
}

/* ================= Settings (الإعدادات) ================= */
function viewSettings(){
  const lvl = level();
  const buys = S.log.slice(0,8).map(e => {
    const tag = e.t === 'buy' ? 'شراء' : e.t === 'sell' ? 'بيع' : e.t === 'bet-win' ? 'رهان كسب' : 'رهان خسر';
    const sign = e.t === 'buy' || e.t === 'bet-loss' ? '-' : '+';
    return `<div class="log-row"><span><span class="log-tag">${tag}</span> ${e.name}</span><span><bdi>${sign}$ ${fmt(e.amt)}</bdi> · <span class="log-when"><bdi>${new Date(e.at).toLocaleDateString('ar-EG')}</bdi></span></span></div>`;
  }).join('');
  return `
  <div class="panel">
    <div class="panel-head"><div><div class="panel-title">الإعدادات</div><div class="panel-sub">حسابك وتفضيلاتك · نسخة بيتا</div></div></div>

    <div class="set-card">
      <div class="set-row profile">
        <div class="avatar">E</div>
        <div><b>لاعب Empire</b><div class="set-sub">المستوى <bdi>${lvl}</bdi> من 60 · سمعة <bdi>${S.rep}</bdi></div></div>
      </div>
    </div>

    <div class="set-card">
      <div class="set-title">الحساب</div>
      <div class="set-row"><span>البريد</span><span class="set-sub">غير مربوط · بيتا محلية</span></div>
      <div class="set-row"><span>كود الحساب</span><span class="code-line"><bdi class="acc-code">${S.accCode}</bdi><button class="chip-btn sm" id="copy-code" type="button">نسخ</button></span></div>
    </div>

    <div class="set-card">
      <div class="set-title">سجل المشتريات</div>
      ${buys || '<div class="set-sub">لا مشتريات بعد</div>'}
    </div>

    ${viewSubCard()}



    <div class="set-card">
      <div class="set-title">اللاعبين المحظورين</div>
      <div class="set-sub">لا يوجد لاعبون محظورون</div>
    </div>

    <div class="set-card">
      <div class="set-title">الإشعارات</div>
      ${[['bets','نتائج الرهانات'],['tasks','اكتمال المهام'],['shop','عروض المتجر']].map(([k,l]) => `
        <div class="set-row"><span>${l}</span><button class="switch ${S.notif[k]?'on':''}" data-notif="${k}" type="button"><i></i></button></div>`).join('')}
    </div>

    <div class="set-card">
      <div class="set-title">اللغة</div>
      <div class="set-row"><span>العربية (مصري)</span><span class="set-sub">English — قريبًا</span></div>
    </div>

    <div class="set-card danger">
      <button class="dark-btn" id="btn-reset" type="button" style="color:#e88;border-color:rgba(238,136,136,.4)">إعادة ضبط التقدم بالكامل</button>
    </div>
  </div>`;
}

function openKingCode(){
  openModal(`
    <div class="modal-title">عندي كود</div>
    <div class="modal-sub">اكتب كود الاشتراك اللي وصلك من المالك. كل كود يُستخدم مرة واحدة بس.</div>
    <input class="code-input" id="kp-input" dir="ltr" placeholder="KING-PXXXXXX-XX" autocomplete="off">
    <div class="modal-btns">
      <button class="gold-btn" id="kp-go" type="button">تفعيل</button>
      <button class="dark-btn" id="m-cancel" type="button">قفل</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  $('#kp-go').onclick = () => {
    const v = ($('#kp-input').value || '').trim().toUpperCase().replace(/\s+/g, '');
    const res = validateSubCode(v);
    if(res.error){ toast(res.error, true); return; }
    if(S.sub && S.sub.tier === res.tier.id){ toast('اشتراكك في الباقة دي شغال أصلًا', true); return; }
    S.usedCodes.push(v);
    S.sub = { tier: res.tier.id, at: Date.now(), lastGrant: Date.now() };
    S.gems += res.tier.gems;
    save(); closeModal(); render();
    openModal(`
      <div class="modal-title">مبروك! ${res.tier.name} شغال 👑</div>
      <div class="modal-sub">اتفعّل اشتراكك ووصلتك أول منحة: <b style="color:#f3d894">+${fmt(res.tier.gems)} جوهرة</b>.<br>كل 30 يوم هتوصلك ${fmt(res.tier.gems)} جوهرة تلقائيًا طول ما الاشتراك شغال.</div>
      <div class="modal-btns"><button class="gold-btn" id="m-cancel" type="button">يلا بينا</button></div>`);
    $('#m-cancel').onclick = closeModal;
  };
}
/* أكواد الاشتراك: KING-<T><6 رموز>-<2 تحقق> — T: P=PASS L=PLUS R=ROYAL.
   التحقق محلي (بيتا): مجموع موزون بالملح + خانتا تحقق. كل كود يُستخدم مرة.
   المالك يولّد الأكواد بـ qa/make-code.mjs. التحقق على السيرفر لاحقًا مع الباك إند. */
const SUB_CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function subCodeCheck(body, tierIdx){
  let sum = 0;
  for(let i = 0; i < body.length; i++) sum += (i + 1) * (SUB_CODE_ALPHA.indexOf(body[i]) + 1);
  sum = (sum * 7 + tierIdx * 17 + 11) % 1024;
  return SUB_CODE_ALPHA[Math.floor(sum / 32)] + SUB_CODE_ALPHA[sum % 32];
}
function validateSubCode(v){
  const m = v.match(/^KING-([PLR])([A-Z2-9]{6})-([A-Z2-9]{2})$/);
  if(!m) return { error: 'صيغة الكود غير صحيحة' };
  const tierIdx = { P:0, L:1, R:2 }[m[1]];
  if(m[3] !== subCodeCheck(m[2], tierIdx)) return { error: 'الكود غير صالح' };
  if((S.usedCodes || []).includes(v)) return { error: 'الكود ده اتستخدم قبل كده' };
  return { tier: SUB_TIERS[tierIdx] };
}

/* ================= HUD ================= */
function renderHud(){
  const lvl = level();
  $('#hud-level').textContent = lvl;
  $('#hud-level-2').textContent = lvl + ' من 60';
  $('#hud-wealth').textContent = '$ ' + fmt(netWorthUsd());
  const wl = document.querySelector('.wealth-label'); if(wl) wl.textContent = 'صافي الثروة · نقد $ ' + fmt(S.wealthUsd);
  $('#hud-card').textContent = cardName();
  const mc = document.querySelector('.mini-card-img');
  if(mc) mc.src = cardTier().art;
  const nextRep = lvl * 2; // rep needed for next level
  $('#hud-next').textContent = lvl >= 60 ? 'وصلت لأقصى مستوى 👑' : 'المستوى التالي: سمعة ' + nextRep;
  $('#hud-progress').style.width = (lvl >= 60 ? 100 : Math.min(100, (S.rep / nextRep) * 100)) + '%';
  const claimable = taskList().filter(t => t.prog >= t.goal && !(S.taskClaimed && S.taskClaimed[t.id])).length;
  const tb = $('#tasks-badge');
  if(tb){ tb.textContent = claimable; tb.hidden = claimable === 0; }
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
  checkWeek();
  checkMissions();
  checkAchievements();
  checkSub();
  renderHud();
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.route === current));
  const el = $('#screen');
  el.scrollTop = 0;
  if(current === 'home') el.innerHTML = viewHome();
  else if(current === 'empire') el.innerHTML = viewEmpire();
  else if(current === 'shop') el.innerHTML = viewShop();
  else if(current === 'roulette') el.innerHTML = viewRoulette();
  else if(current === 'champs') el.innerHTML = viewChamps();
  else if(current === 'map') el.innerHTML = viewMap();
  else if(current === 'tasks') el.innerHTML = viewTasks();
  else if(current === 'settings') el.innerHTML = viewSettings();
  else el.innerHTML = viewSoon(current);
  bind(current);
}

function viewSoon(r){
  const names = {};
  return '<div class="soon"><div class="big">🏗️</div><b>' + (names[r]||'') + '</b>الشاشة دي في الشريحة الجاية من البناء.<br>المتجر ولفة الحظ والرئيسية شغالين دلوقتي.</div>';
}

/* ---- Home ---- */
function viewHome(){
  const inc = monthlyIncomeUsd();
  return `
  ${marketBanner()}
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
    <button class="entry-card" data-go="champs" type="button"><b>نزالات UFC <span class="tag-luck">حظ</span></b><span>رهان بالإحصائيات والأودز · العائد = الرهان × الأودز</span></button>
  </div>`;
}

/* ---- Empire ---- */
function hashStr(s){ let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
/* Deterministic spot on the property map per asset, zoned by kind. */
function itemPos(it){
  const h = hashStr(it.id);
  const zones = {
    apt:    [70, 330, 40, 110], villa:  [80, 320, 45, 115], palace: [90, 310, 40, 110], island: [40, 90, 20, 55],
    fsmall: [50, 190, 170, 218], fbig:  [50, 190, 165, 218],
    bike:   [235, 290, 165, 200], car:  [295, 360, 168, 205], plane: [315, 375, 25, 65],
    phone:  [250, 295, 108, 138], laptop:[305, 355, 128, 158],
    club:   [65, 165, 130, 180], bank:  [185, 265, 90, 140], landmark: [95, 180, 55, 105],
  };
  const z = zones[it.kind] || [100, 300, 80, 160];
  const x = z[0] + (h % 1000) / 1000 * (z[1] - z[0]);
  const y = z[2] + ((h >> 10) % 1000) / 1000 * (z[3] - z[2]);
  return { x: Math.round(Math.min(Math.max(x, 16), 384)), y: Math.round(Math.min(Math.max(y, 20), 214)) };
}
const GEO = { // lon, lat — المواقع الحقيقية
  w1:[-43.2,-22.9], w2:[10.4,43.7], w3:[151.2,-33.9], w4:[-0.12,51.5], w5:[-0.1,51.52],
  w6:[78.0,27.2], w7:[12.5,41.9], w8:[-74.0,40.7], w9:[116.0,40.4], w10:[2.3,48.9],
  w11:[31.1,30.0], w12:[55.3,25.2],
  c1:[-3.7,40.4], c2:[2.2,41.4], c3:[-2.3,53.5], c4:[-2.1,53.47], c5:[-3.0,53.4], c6:[11.6,48.1],
  c7:[2.35,48.85], c8:[-0.1,51.55], c9:[-0.2,51.48], c10:[-0.07,51.6], c11:[7.7,45.1], c12:[9.2,45.48],
  c13:[9.18,45.44], c14:[7.5,51.5], c15:[-3.72,40.44], c16:[-1.6,55.0], c17:[-1.9,52.5], c18:[0.02,51.53],
  c19:[14.3,40.8], c20:[12.5,41.88], c21:[12.4,51.3], c22:[-8.6,41.2], c23:[-9.1,38.7], c24:[4.9,52.4],
  c25:[-4.3,55.9], c26:[46.7,24.6], c27:[46.73,24.63], c28:[39.2,21.5], c29:[31.24,30.03], c30:[31.2,30.0],
  c31:[31.16,29.97], c32:[55.8,24.2],
  b1:[-74.0,40.72], b2:[-80.8,35.2], b3:[116.4,39.9], b4:[-0.15,51.51], b5:[51.5,25.3],
  b6:[31.22,30.02], b7:[31.18,29.98], b8:[31.26,30.04],
};
function geoPos(it){
  if(GEO[it.id]) return GEO[it.id];
  const h = hashStr(it.id);
  const jx = ((h % 1000) / 1000 - .5) * 12, jy = (((h >> 10) % 1000) / 1000 - .5) * 6;
  if(it.kind === 'island') return [34.5 + jx * .2, 27.5 + jy * .2]; // البحر الأحمر
  return [31.2 + jx, 30.0 + jy]; // افتراضي: مدينة المالك (القاهرة)
}
const WORLD = [ // قارات مبسطة — ستايل دهبي غامق
  [[-165,65],[-140,70],[-125,72],[-110,68],[-90,66],[-75,62],[-65,52],[-70,45],[-75,40],[-80,32],[-82,25],[-90,20],[-97,16],[-105,20],[-115,28],[-125,40],[-135,55],[-150,60],[-165,55]],
  [[-78,7],[-70,11],[-60,5],[-52,0],[-45,-5],[-38,-12],[-40,-22],[-48,-28],[-55,-35],[-62,-42],[-68,-50],[-72,-54],[-75,-45],[-72,-30],[-70,-18],[-77,-8],[-80,0]],
  [[-17,15],[-10,5],[-5,5],[0,6],[5,4],[8,-1],[12,-10],[15,-22],[18,-32],[25,-34],[32,-28],[35,-20],[40,-12],[43,-5],[48,2],[51,11],[45,15],[38,20],[33,27],[25,32],[15,33],[5,36],[-5,35],[-10,32],[-16,25]],
  [[-9,37],[-9,43],[-2,44],[0,46],[-4,48],[0,50],[3,53],[8,55],[10,58],[18,56],[20,54],[24,58],[28,65],[35,68],[45,65],[40,60],[35,55],[30,50],[28,45],[23,40],[20,38],[15,38],[10,44],[5,43],[0,40],[-5,36]],
  [[35,68],[50,70],[70,72],[95,75],[120,72],[140,70],[160,65],[175,62],[170,55],[155,50],[140,45],[130,42],[122,38],[120,30],[110,20],[105,10],[100,5],[98,10],[92,15],[85,20],[75,15],[70,22],[60,25],[52,28],[48,30],[43,35],[38,38],[35,42],[30,45],[35,55],[40,60],[45,65]],
  [[95,5],[100,0],[105,-5],[110,-7],[115,-8],[120,-10],[125,-8],[120,-5],[115,-2],[110,0],[105,3],[100,2]],
  [[113,-22],[115,-32],[122,-34],[130,-32],[137,-35],[145,-38],[150,-37],[153,-28],[150,-22],[145,-15],[140,-12],[135,-12],[130,-12],[125,-14],[120,-18]],
  [[-5,50],[-3,53],[-5,57],[-2,58],[0,53],[1,51]],
  [[130,31],[133,34],[138,36],[141,39],[142,43],[145,44],[141,45],[139,40],[135,34]],
];
const PJ = (lon, lat) => [ (lon + 180) * 800 / 360, (72 - lat) * 340 / 127 + 10 ];
function propertyMap(ownedItems){
  const land = WORLD.map(poly => `<path d="M ${poly.map(p => PJ(p[0], p[1]).map(n => n.toFixed(1)).join(' ')).join(' L ')} Z" class="pm-land"/>`).join('');
  const pts = ownedItems.map(o => {
    const g = geoPos(o.it), xy = PJ(g[0], g[1]);
    return { x: Math.round(xy[0]), y: Math.round(xy[1]), it: o.it };
  });
  const maxVal = Math.max(...pts.map(p => toUsd(p.it.price, p.it.cur)));
  // greedy label placement: الاسم فوق الماركر — بدون أي تداخل مع ليبلز أو ماركرز
  const placed = [];
  for (const p of pts) placed.push({ x1: p.x - 8, x2: p.x + 8, y1: p.y - 16, y2: p.y + 8 });
  const labelOf = (p) => {
    const w = Math.max(44, p.it.name.length * 4.8);
    const cx = Math.min(Math.max(p.x, w / 2 + 4), 800 - w / 2 - 4);
    const cands = [p.y - 24, p.y - 38, p.y - 52, p.y + 18, p.y - 66, p.y + 30, p.y - 80, p.y + 42];
    for (const cy of cands){
      const box = { x1: cx - w/2, x2: cx + w/2, y1: cy - 10, y2: cy + 2 };
      if (box.y1 < 3 || box.y2 > 357) continue;
      if (!placed.some(b => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1)){
        placed.push(box); return { x: cx, y: cy, direct: cy === p.y - 21 };
      }
    }
    placed.push({ x1: cx - w/2, x2: cx + w/2, y1: p.y + 44, y2: p.y + 54 });
    return { x: cx, y: p.y + 46, direct: false };
  };
  pts.sort((a, b) => toUsd(b.it.price, b.it.cur) - toUsd(a.it.price, a.it.cur));
  const pins = pts.map((p, i) => {
    const top = toUsd(p.it.price, p.it.cur) === maxVal;
    const lp = labelOf(p);
    const moved = Math.abs(lp.x - p.x) > 2 || Math.abs(lp.y - (p.y - 21)) > 2;
    return `<g class="prop-pin ${top ? 'top' : ''}" data-pinname="${p.it.name}" data-pinval="${toUsd(p.it.price, p.it.cur)}">
      ${moved ? `<line x1="${p.x}" y1="${p.y - 15}" x2="${lp.x}" y2="${lp.y + 2}" class="pp-lead"/>` : ''}
      ${top ? `<circle cx="${p.x}" cy="${p.y - 7}" r="12" class="pp-ring"/>` : ''}
      <path d="M ${p.x} ${p.y} c -5.5 -5 -7 -8.5 -7 -11.5 a 7 7 0 1 1 14 0 c 0 3 -1.5 6.5 -7 11.5 z" class="pp-marker"/>
      <circle cx="${p.x}" cy="${p.y - 11.5}" r="2.4" class="pp-hole"/>
      <text x="${lp.x}" y="${lp.y}" text-anchor="middle" class="pp-name">${p.it.name}</text>
    </g>`;
  }).join('');
  return `<svg class="prop-map" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id="pmGlow" cx="50%" cy="40%" r="80%">
        <stop offset="0%" stop-color="#211a12"/>
        <stop offset="100%" stop-color="#0b0908"/>
      </radialGradient>
    </defs>
    <rect width="800" height="360" fill="url(#pmGlow)"/>
    ${land}
    ${pins}
  </svg>`;
}
function assetRows(ownedItems){
  if(!ownedItems.length) return '';
  const rows = ownedItems.map(o => {
    const it = o.it;
    if(!it.inc) return `<div class="asset-row"><span class="ar-name">${it.name}</span><span class="ar-timer">بدون دخل</span></div>`;
    const ready = (S.cycles && S.cycles[it.id]) || 0;
    return `<div class="asset-row" data-asset="${it.id}">
      <span class="ar-name">${it.name}</span>
      <span class="ar-inc">+${money(itemMonthly(it))} / دورة</span>
      <span class="ar-timer cd-t" data-ready="${ready}">--:--</span>
    </div>`;
  }).join('');
  return `<div class="set-card" style="margin-top:12px">
    <div class="set-title">عدّادات التحصيل <span class="set-sub" style="display:inline">· كل دورة 3 دقايق (ضبط بيتا)</span></div>
    ${rows}
  </div>`;
}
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
    ${assetRows(ownedItems)}
    ${ownedItems.length ? `<div class="set-card" style="margin-top:12px"><div class="set-title">خريطة الأملاك</div><div class="set-sub">أماكن أصولك على الخريطة · دوس على أي علامة</div>${propertyMap(ownedItems)}</div>` : ''}
  </div>`;
}

/* ---- Shop ---- */
let shopCat = 'houses';

/* ================= Stock Exchange (البورصة) ================= */
/* أسماء شركات حقيقية بأسعار محاكاة داخل اللعبة — مش أسعار السوق الحقيقية */
const STOCKS = [
  { sym:'AAPL', name:'أبل',                 base:232,  vol:0.012, drift:0.0004 },
  { sym:'TSLA', name:'تسلا',                base:248,  vol:0.028, drift:0.0002 },
  { sym:'NVDA', name:'إنفيديا',             base:131,  vol:0.030, drift:0.0006 },
  { sym:'MSFT', name:'مايكروسوفت',          base:428,  vol:0.010, drift:0.0003 },
  { sym:'AMZN', name:'أمازون',              base:197,  vol:0.016, drift:0.0003 },
  { sym:'GOOG', name:'ألفابت (جوجل)',        base:176,  vol:0.013, drift:0.0003 },
  { sym:'META', name:'ميتا',                 base:563,  vol:0.018, drift:0.0003 },
  { sym:'NFLX', name:'نتفليكس',              base:762,  vol:0.020, drift:0.0004 },
  { sym:'AMD',  name:'إيه إم دي',            base:138,  vol:0.024, drift:0.0002 },
  { sym:'2222', name:'أرامكو السعودية',      base:27.4, vol:0.006, drift:0.0001 },
  { sym:'COMI', name:'CIB — البنك التجاري الدولي', base:1.62, vol:0.009, drift:0.0002 },
  { sym:'KO',   name:'كوكاكولا',             base:62,   vol:0.005, drift:0.0001 },
];
const STOCK_TICK_MS = 20000; // شمعة جديدة كل 20 ثانية
const CANDLES_MAX = 48;
function nextCandle(px, vol, drift, rnd){
  const o = px;
  const z = (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const c = Math.max(0.01, px * (1 + drift + vol * z));
  const h = Math.max(o, c) * (1 + rnd() * vol * 0.5);
  const l = Math.min(o, c) * (1 - rnd() * vol * 0.5);
  return [o, h, l, c];
}
function stockPL(pos, px){
  const val = pos.qty * px, cost = pos.qty * pos.avg;
  return { val: val, cost: cost, pl: val - cost, pct: cost > 0 ? (val - cost) / cost * 100 : 0 };
}
function stockBySym(sym){ return STOCKS.find(s => s.sym === sym); }
function ensureMkt(){
  const now = Date.now();
  for(const st of STOCKS){
    if(!S.stockMkt[st.sym]){
      // ابني تاريخ 48 شمعة راجع من السعر الأساسي
      let px = st.base, candles = [];
      for(let i = 0; i < CANDLES_MAX; i++){ const cd = nextCandle(px, st.vol, st.drift, Math.random); candles.unshift(cd); px = cd[0]; }
      candles.reverse();
      S.stockMkt[st.sym] = { px: candles[candles.length - 1][3], candles: candles, t: now };
    }
  }
}
function tickStocks(){
  const now = Date.now();
  ensureMkt();
  let changed = false;
  for(const st of STOCKS){
    const m = S.stockMkt[st.sym];
    let guard = 0;
    while(m.t + STOCK_TICK_MS <= now && guard++ < CANDLES_MAX){
      const cd = nextCandle(m.px, st.vol, st.drift, Math.random);
      m.candles.push(cd); if(m.candles.length > CANDLES_MAX) m.candles.shift();
      m.px = cd[3]; m.t += STOCK_TICK_MS; changed = true;
    }
    if(now - m.t > CANDLES_MAX * STOCK_TICK_MS) m.t = now; // لا تلحق أكثر من سعة الشارت
  }
  if(changed) save();
}
function stockPx(sym){ return (S.stockMkt[sym] ? S.stockMkt[sym].px : stockBySym(sym).base) * marketMult('stock'); }
function stockChange(sym){
  const m = S.stockMkt[sym]; if(!m || !m.candles.length) return 0;
  return (m.px - m.candles[0][0]) / m.candles[0][0] * 100;
}
function buyStock(sym, qty){
  const px = stockPx(sym), cost = qty * px;
  if(qty <= 0 || S.wealthUsd < cost){ toast('رصيدك مش كفاية', true); return false; }
  S.wealthUsd -= cost;
  const pos = S.stocks[sym] || { qty: 0, avg: 0 };
  pos.avg = (pos.avg * pos.qty + cost) / (pos.qty + qty);
  pos.qty += qty;
  S.stocks[sym] = pos;
  S.counters.stockTrades++;
  S.log.unshift({ t:'buy', name: stockBySym(sym).name + ' ×' + qty, amt: cost, at: Date.now() }); S.log = S.log.slice(0, 30);
  save(); render();
  toast('اشتريت ' + qty + ' سهم ' + stockBySym(sym).name);
  return true;
}
function sellStock(sym, qty){
  const pos = S.stocks[sym];
  if(!pos || pos.qty <= 0) return false;
  qty = Math.min(qty, pos.qty);
  const px = stockPx(sym), proceeds = qty * px;
  S.wealthUsd += proceeds;
  pos.qty -= qty;
  S.counters.stockTrades++;
  if(pos.qty <= 0) delete S.stocks[sym];
  S.log.unshift({ t:'sell', name: stockBySym(sym).name + ' ×' + qty, amt: proceeds, at: Date.now() }); S.log = S.log.slice(0, 30);
  save(); render();
  toast('بعت ' + qty + ' سهم — نزلوا في رصيدك');
  return true;
}
function drawCandles(cv, candles, opts){
  opts = opts || {};
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  if(!candles.length) return;
  const hi = Math.max.apply(null, candles.map(c => c[1]));
  const lo = Math.min.apply(null, candles.map(c => c[2]));
  const rng = (hi - lo) || 1;
  const y = v => 6 + (hi - v) / rng * (H - 12);
  const n = candles.length, step = W / n, bw = Math.max(1.5, step * 0.55);
  candles.forEach((c, i) => {
    const up = c[3] >= c[0];
    ctx.strokeStyle = ctx.fillStyle = up ? '#2fd27e' : '#ff5f5f';
    const x = i * step + step / 2;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y(c[1])); ctx.lineTo(x, y(c[2])); ctx.stroke();
    const top = y(Math.max(c[0], c[3])), bot = y(Math.min(c[0], c[3]));
    ctx.fillRect(x - bw / 2, top, bw, Math.max(1, bot - top));
  });
  if(opts.line !== false){
    const last = candles[candles.length - 1][3];
    ctx.strokeStyle = 'rgba(212,175,55,.5)'; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(0, y(last)); ctx.lineTo(W, y(last)); ctx.stroke(); ctx.setLineDash([]);
  }
}
let stockSel = 'AAPL', stockQty = 1;
function viewStocks(){
  tickStocks();
  const tabs = shopTabs();
  const rows = STOCKS.map(st => {
    const px = stockPx(st.sym), chg = stockChange(st.sym), up = chg >= 0;
    const pos = S.stocks[st.sym];
    return `<div class="stk-row ${stockSel === st.sym ? 'sel' : ''}" data-stk="${st.sym}">
      <div class="stk-id"><b>${st.name}</b><span class="stk-sym">${st.sym}</span></div>
      <canvas class="stk-spark" data-spark="${st.sym}" width="120" height="36"></canvas>
      <div class="stk-px"><b class="${up ? 'up' : 'down'}">$ ${fmt(px, 2)}</b><span class="${up ? 'up' : 'down'}"><bdi>${up ? '+' : ''}${chg.toFixed(2)}%</bdi></span></div>
      ${pos ? `<div class="stk-pos">${pos.qty} سهم</div>` : ''}
    </div>`;
  }).join('');
  const st = stockBySym(stockSel) || STOCKS[0];
  const m = S.stockMkt[st.sym], px = stockPx(st.sym), chg = stockChange(st.sym), up = chg >= 0;
  const pos = S.stocks[st.sym];
  const pl = pos ? stockPL(pos, px) : null;
  const portfolio = Object.entries(S.stocks).map(([sym, p]) => {
    const s2 = stockBySym(sym), l = stockPL(p, stockPx(sym));
    return { s2, p, l };
  });
  const totVal = portfolio.reduce((a, x) => a + x.l.val, 0), totCost = portfolio.reduce((a, x) => a + x.l.cost, 0);
  const totPL = totVal - totCost;
  return `
  <div class="panel">
    <div class="panel-head">
      <div><div class="panel-title">البورصة <span style="font-size:12px;color:var(--gold-dim)">/ STOCKS</span></div>
      <div class="panel-sub">أسعار محاكاة بتتحرك مع الوقت · شراء وبيع فوري من رصيدك · AI concept</div></div>
      <div style="text-align:start"><div class="balance-line">رصيدك</div><b>${money(S.wealthUsd)}</b></div>
    </div>
    ${portfolio.length ? `<div class="stk-port">
      <div class="stk-port-head"><b>محفظتك</b><span class="${totPL >= 0 ? 'up' : 'down'}"><bdi>${totPL >= 0 ? '+' : '−'} $ ${fmt(Math.abs(totPL), 2)} (${totCost ? (totPL / totCost * 100).toFixed(1) : 0}%)</bdi></span></div>
      ${portfolio.map(x => `<div class="stk-port-row">
        <span>${x.s2.name} × ${x.p.qty}</span>
        <span>متوسط <bdi>$ ${fmt(x.p.avg, 2)}</bdi> · دلوقتي <bdi>$ ${fmt(x.l.val, 2)}</bdi></span>
        <b class="${x.l.pl >= 0 ? 'up' : 'down'}">${x.l.pl >= 0 ? '+' : '−'} $ ${fmt(Math.abs(x.l.pl), 2)} (<bdi>${x.l.pct.toFixed(1)}%</bdi>)</b>
      </div>`).join('')}
    </div>` : ''}
    <div class="shop-tabs">${tabs}</div>
    <div class="stk-detail">
      <div class="stk-d-head">
        <div><b class="stk-d-name">${st.name}</b> <span class="stk-sym">${st.sym}</span></div>
        <div class="stk-d-px ${up ? 'up' : 'down'}">$ ${fmt(px, 2)} <span>${up ? '▲' : '▼'} <bdi>${Math.abs(chg).toFixed(2)}%</bdi></span></div>
      </div>
      <canvas id="stk-chart" width="640" height="240"></canvas>
      ${pl ? `<div class="stk-mine">عندك ${pos.qty} سهم · متوسط شراء <bdi>$ ${fmt(pos.avg, 2)}</bdi> · الربح/الخسارة: <b class="${pl.pl >= 0 ? 'up' : 'down'}">${pl.pl >= 0 ? '+' : '−'} $ ${fmt(Math.abs(pl.pl), 2)} (<bdi>${pl.pct.toFixed(1)}%</bdi>)</b></div>` : ''}
      <div class="stk-trade">
        <div class="stk-qty">
          <button class="step-btn" id="stk-minus" type="button">−</button>
          <b><bdi>${stockQty}</bdi> سهم</b>
          <button class="step-btn" id="stk-plus" type="button">+</button>
        </div>
        <button class="dark-btn" id="stk-buy" type="button" ${S.wealthUsd < stockQty * px ? 'disabled' : ''}>شراء · $ ${fmt(stockQty * px, 2)}</button>
        <button class="dark-btn" id="stk-sell" type="button" ${!pos ? 'disabled' : ''}>بيع · $ ${fmt(stockQty * px, 2)}</button>
      </div>
    </div>
    <div class="stk-list">${rows}</div>
  </div>`;
}

function shopTabs(){
  return Object.entries(SHOP).map(([k,v]) =>
    `<button class="shop-tab ${k===shopCat?'active':''}" data-cat="${k}" type="button">${v.label}</button>`).join('')
    + `<button class="shop-tab ${shopCat==='stocks'?'active':''}" data-cat="stocks" type="button">البورصة 📈</button>`;
}
function viewShop(){
  if(shopCat === 'stocks') return viewStocks();
  const sec = SHOP[shopCat];
  const tabs = shopTabs();
  const cards = sec.items.map(it => {
    const owned = !!S.owned[it.id];
    const locked = level() < it.lvl;
    const buy = buyPrice(it);
    const afford = buy != null && S.wealthUsd >= buy;
    return `
    <div class="product">
      <div class="product-art" style="background:${artBg(it.kind)}" data-detail="${it.id}" role="button" tabindex="0">
        ${ICONS[it.icon]}
        <img class="art-img" src="img/items/${it.id}.webp" alt="${it.name} — AI concept" loading="lazy" onerror="this.remove()">
        <span class="ai-tag">AI concept</span>
        ${owned ? '<span class="owned-chip">مِلكك' + ((S.owned[it.id] && S.owned[it.id].share === 0.5) ? ' 🤝50%' : '') + '</span>' : (locked ? `<span class="lvl-chip">مستوى <bdi>${it.lvl}</bdi></span>` : '')}
      </div>
      <div class="product-body">
        <div class="product-name" data-detail="${it.id}">${(it.kind==='bank') ? `<img class="crest" src="img/crests/${it.id}.png" alt="" loading="lazy" onerror="this.remove()">` : ''}${it.name}</div>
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
    landmark:'linear-gradient(150deg,#241a2e,#0d1017)',
    phone:'linear-gradient(150deg,#1c1c26,#0d1017)', laptop:'linear-gradient(150deg,#16202b,#0d1017)',
    club:'linear-gradient(150deg,#12241a,#0d1017)', bank:'linear-gradient(150deg,#242014,#0d1017)',
  };
  return m[kind] || 'linear-gradient(150deg,#1a2029,#0d1017)';
}

function findItem(id){
  for(const sec of Object.values(SHOP)) for(const it of sec.items) if(it.id === id) return it;
  return null;
}

/* ---- Buy / sell modals ---- */

/* ---- Item details sheet ---- */
function openDetails(id){
  const it = findItem(id); if(!it) return;
  const owned = !!S.owned[id];
  const locked = level() < it.lvl;
  const buy = buyPrice(it);
  const afford = buy != null && S.wealthUsd >= buy;
  const s = it.price != null ? saleInfo(it, owned ? S.owned[id].at : null) : null;
  const payback = it.inc && buy ? (buy / (toUsd(it.inc.v, it.inc.u) / (it.inc.per==='سنة'?12:1))).toFixed(1) : null;
  let cycRow = '';
  if(owned && it.inc){
    const ready = S.cycles[id] || 0, left = ready - Date.now();
    cycRow = left > 0
      ? `<div class="d-row"><span class="k">الدورة الجاية بعد</span><span class="v"><bdi>${Math.ceil(left/60000)}</bdi> دقيقة</span></div>`
      : `<div class="d-row"><span class="k">الدخل</span><span class="v green">جاهز للتحصيل من تبويب إمبراطوريتي</span></div>`;
  }
  const buyBtn = buy == null ? '' :
    owned ? `<button class="gold-btn" type="button" disabled>مِلكك بالفعل</button>` :
    locked ? `<button class="gold-btn" type="button" disabled>يتفتح من المستوى <bdi>${it.lvl}</bdi></button>` :
    !afford ? `<button class="gold-btn" type="button" disabled>رصيدك مش كفاية</button>` :
    `<button class="gold-btn" id="ds-buy" type="button">تأكيد الشراء · ${money(buy)}</button>`;
  const el = document.createElement('div');
  el.className = 'sheet-back';
  el.innerHTML = `
  <div class="sheet" role="dialog" aria-label="${it.name}">
    <div class="sheet-art">
      <img src="img/items/${it.id}.webp" alt="${it.name} — AI concept" onerror="this.remove()">
      <span class="ai-tag">AI concept</span>
      ${owned ? '<span class="owned-chip">مِلكك' + ((S.owned[it.id] && S.owned[it.id].share === 0.5) ? ' 🤝50%' : '') + '</span>' : (locked ? `<span class="lvl-chip">مستوى <bdi>${it.lvl}</bdi></span>` : '')}
      <button class="sheet-close" id="ds-close" type="button" aria-label="إغلاق">✕</button>
    </div>
    <div class="sheet-body">
      <div class="sheet-title">${it.name}</div>
      <div class="sheet-spec">${it.spec}</div>
      <div class="decision-block">
        ${it.price != null ? `<div class="d-row"><span class="k">قيمة السوق</span><span class="v">${money(toUsd(it.price,it.cur))}</span></div>
        <div class="d-row"><span class="k">سعر الشراء (+20% هامش لعبة)</span><span class="v gold">${money(buy)}</span></div>
        <div class="d-row"><span class="k">رصيدك بعد الشراء</span><span class="v">${money(S.wealthUsd - buy)}</span></div>` : ''}
        ${it.inc ? `<div class="d-row"><span class="k">${it.inc.t}</span><span class="v green"><bdi>${fmt(it.inc.v)}</bdi> ${it.inc.u==='egp'?'ج.م':'$'} / ${it.inc.per}</span></div>` : ''}
        ${payback ? `<div class="d-row"><span class="k">فترة الاسترداد</span><span class="v"><bdi>${payback}</bdi> شهر</span></div>` : ''}
        <div class="d-row"><span class="k">سمعة</span><span class="v">+<bdi>${it.rep}</bdi></span></div>
        ${s ? `<div class="d-row"><span class="k">خسارة البيع لو ندمت${owned ? ' (ملكية ' + HOLD_LABELS[s.tier] + ')' : ''}</span><span class="v red"><bdi>${s.loss}%</bdi> + رسوم <bdi>${SALE_FEE_PCT}%</bdi></span></div>` : ''}
        <div class="d-row"><span class="k">المستوى المطلوب</span><span class="v"><bdi>${it.lvl}</bdi></span></div>
        ${owned ? `<div class="d-row"><span class="k">اشتريته</span><span class="v">${new Date(S.owned[id].at).toLocaleDateString('ar-EG')}</span></div>` : ''}
        ${cycRow}
      </div>
      <div class="modal-btns">
        ${owned ? `<button class="dark-btn" id="ds-sell" type="button">بيع</button>` : ''}
        ${buyBtn}
      </div>
    </div>
  </div>`;
  document.body.appendChild(el);
  const kill = () => el.remove();
  el.addEventListener('click', e => { if(e.target === el) kill(); });
  el.querySelector('#ds-close').onclick = kill;
  const bb = el.querySelector('#ds-buy');
  if(bb) bb.onclick = () => {
    if(S.owned[it.id]){ kill(); return; }
    if(S.wealthUsd < buyPrice(it)){ toast('رصيدك مش كفاية', true); kill(); return; }
    S.wealthUsd -= buyPrice(it);
    S.rep += it.rep;
    S.owned[it.id] = { at: Date.now() };
    if(it.inc){ S.cycles[it.id] = Date.now() + CYCLE_MS; }
    S.log.unshift({ t:'buy', name:it.name, amt:buy, at:Date.now() }); S.log = S.log.slice(0,30);
    save(); kill(); render();
    toast('مبروك! ' + it.name + ' بقت ملكك');
  };
  const sb = el.querySelector('#ds-sell');
  if(sb) sb.onclick = () => { kill(); openSell(id); };
}
/* شركاء افتراضيون (بيتا): تشتري 50% من الأصل بـ 55% من السعر، دخلك النص،
   وتقدر تشتري حصة شريكك بعدين بـ 60% من السعر وتمتلك كامل. */
const PARTNERS = ['الحاج متولي', 'كابتن شوقي', 'الأستاذة نعمات', 'باشا السيد', 'دكتور شكري'];
function partnerFor(id){ return PARTNERS[hashStr(id) % PARTNERS.length]; }
function openBuy(id){
  const it = findItem(id); if(!it || it.price == null) return;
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
      <button class="chip-btn" id="m-partner" type="button" title="شريك افتراضي (بيتا)">🤝 شراكة 50% · ${money(buy * 0.55)}</button>
      <button class="gold-btn" id="m-confirm" type="button">تأكيد الشراء · ${money(buy)}</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  $('#m-partner').onclick = () => {
    if(S.owned[it.id]){ closeModal(); return; }
    const cost = buyPrice(it) * 0.55;
    if(S.wealthUsd < cost){ toast('رصيدك مش كفاية حتى للشراكة', true); closeModal(); return; }
    S.wealthUsd -= cost;
    S.rep += Math.ceil(it.rep / 2);
    S.owned[it.id] = { at: Date.now(), share: 0.5, partner: partnerFor(it.id) };
    if(it.inc){ S.cycles[it.id] = Date.now() + CYCLE_MS; }
    S.log.unshift({ t:'buy', name:it.name + ' (شراكة 50%)', amt:cost, at:Date.now() }); S.log = S.log.slice(0,30);
    save(); closeModal(); render();
    toast('🤝 شراكة مع ' + partnerFor(it.id) + ': بقت تملك 50% من ' + it.name + ' ودخلك النص');
  };
  $('#m-confirm').onclick = () => {
    if(S.owned[it.id]){ closeModal(); return; }
    if(S.wealthUsd < buyPrice(it)){ toast('رصيدك مش كفاية', true); closeModal(); return; }
    S.wealthUsd -= buyPrice(it);
    S.rep += it.rep;
    S.owned[it.id] = { at: Date.now() };
    if(it.inc){ S.cycles[it.id] = Date.now() + CYCLE_MS; }
    S.log.unshift({ t:'buy', name:it.name, amt:buy, at:Date.now() }); S.log = S.log.slice(0,30);
    save(); closeModal(); render();
    toast('مبروك! ' + it.name + ' بقت ملكك');
  };
}
function openSell(id){
  const it = findItem(id); if(!it || !S.owned[id]) return;
  const s = saleInfo(it, S.owned[id].at);
  const share = S.owned[id].share || 1;
  const partner = S.owned[id].partner;
  const myNet = Math.round(s.net * share / 50) * 50;
  const buyout = Math.round(buyPrice(it) * 0.6 / 50) * 50;
  openModal(`
    <div class="modal-title">${share < 1 ? 'أصل مشترك — ' + it.name : 'تأكيد البيع — ' + it.name}</div>
    ${share < 1 ? `<div class="modal-sub">🤝 شريكك <b>${partner}</b> (افتراضي — بيتا) يملك 50%. بيع حصتك يرجعلك نص الصافي، أو اشتري حصته وامتلك كامل.</div>` : '<div class="modal-sub">البيع الإجباري بيخسّر. الأرقام قدامك قبل ما تأكد.</div>'}
    <div class="decision-block">
      <div class="d-row"><span class="k">قيمة السوق النهارده</span><span class="v">${money(s.market)}</span></div>
      <div class="d-row"><span class="k">خصم البيع (ملكية ${HOLD_LABELS[s.tier]})</span><span class="v red">-<bdi>${s.loss}%</bdi></span></div>
      <div class="d-row"><span class="k">مصاريف نقل ملكية</span><span class="v red">-<bdi>${SALE_FEE_PCT}%</bdi></span></div>
      ${SALE_LOSS_TIERS[it.kind] ? `<div class="tier-hint"><span>الخصم بينزل مع طول الملكية</span><bdi dir="ltr">${SALE_LOSS_TIERS[it.kind].map(v=>v+'%').join(' → ')}</bdi></div>` : ''}
      <div class="d-row"><span class="k">الصافي في إيدك${share < 1 ? ' (حصتك 50%)' : ''}</span><span class="v green">${money(myNet)}</span></div>
      <div class="d-row"><span class="k">السمعة هتنزل</span><span class="v red">-<bdi>${share < 1 ? Math.ceil(it.rep/2) : it.rep}</bdi></span></div>
    </div>
    <div class="modal-btns">
      <button class="dark-btn" id="m-cancel" type="button">إلغاء</button>
      ${share < 1 ? `<button class="chip-btn" id="m-buyout" type="button" ${S.wealthUsd >= buyout ? '' : 'disabled'}>اشتري حصة شريكك · ${money(buyout)}</button>` : ''}
      <button class="gold-btn" id="m-confirm" type="button">تأكيد البيع · ${money(myNet)}</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  const bo = $('#m-buyout');
  if(bo) bo.onclick = () => {
    if(S.wealthUsd < buyout){ toast('رصيدك مش كفاية لشراء الحصة', true); return; }
    S.wealthUsd -= buyout;
    S.rep += Math.floor(it.rep / 2);
    S.owned[id] = { at: S.owned[id].at };
    S.log.unshift({ t:'buy', name:it.name + ' (شراء حصة الشريك)', amt:buyout, at:Date.now() }); S.log = S.log.slice(0,30);
    save(); closeModal(); render();
    toast(it.name + ' بقت ملكك بالكامل ✓');
  };
  $('#m-confirm').onclick = () => {
    S.wealthUsd += myNet;
    S.rep = Math.max(0, S.rep - (share < 1 ? Math.ceil(it.rep / 2) : it.rep));
    delete S.owned[id]; delete S.cycles[id];
    S.log.unshift({ t:'sell', name:it.name, amt:myNet, at:Date.now() }); S.log = S.log.slice(0,30);
    save(); closeModal(); render();
    toast('اتباعت. الصافي ' + fmt(myNet) + '$ في رصيدك');
  };
}
function openConvert(){
  openModal(`
    <div class="modal-title">تحويل جواهر لدولار</div>
    <div class="modal-sub">اتجاه واحد بس: جواهر ← دولار · <bdi>1</bdi> جوهرة = <bdi>$ 100</bdi> · مفيش شراء جواهر بالفلوس</div>
    <div class="decision-block">
      <div class="d-row"><span class="k">جواهرك دلوقتي</span><span class="v gold"><bdi>${fmt(S.gems)}</bdi></span></div>
      <div class="d-row"><span class="k">تعادل</span><span class="v">${money(S.gems * GEM_PRICE_USD)}</span></div>
      <div class="d-row"><span class="k">لفّة الحظ بتكلف</span><span class="v"><bdi>${SPIN_COST_GEMS}</bdi> جوهرة</span></div>
    </div>
    <div class="grid2">
      <button class="dark-btn cv" data-g="100" type="button" ${S.gems<100?'disabled':''}>+$ 10,000<br><small>100 جوهرة</small></button>
      <button class="dark-btn cv" data-g="1000" type="button" ${S.gems<1000?'disabled':''}>+$ 100,000<br><small>1,000 جوهرة</small></button>
      <button class="dark-btn cv" data-g="5000" type="button" ${S.gems<5000?'disabled':''}>+$ 500,000<br><small>5,000 جوهرة</small></button>
    </div>
    <div class="modal-btns" style="margin-top:10px">
      <button class="dark-btn" id="m-cancel" type="button">قفل</button>
    </div>`);
  $('#m-cancel').onclick = closeModal;
  document.querySelectorAll('.cv').forEach(b => b.onclick = () => {
    const g = +b.dataset.g;
    const usd = g * GEM_PRICE_USD;
    if(S.gems < g){ toast('جواهرك مش كفاية', true); return; }
    S.counters.converts++;
    S.gems -= g; S.wealthUsd += usd;
    save(); closeModal(); render();
    toast('+$ ' + fmt(usd) + ' في رصيدك');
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
        <div class="panel-sub"><bdi>1,000</bdi> جوهرة اللفة · الكورة تختار فئة جايزتك — فلوس أو جواهر</div>
      </div>
      <div class="luck-today">حظّك اليوم<br><b><bdi>${luckToday()}%</bdi></b></div>
    </div>
    <div class="wheel-wrap">
      <div class="wheel-stage">
        <img class="wheel-img" src="wheel.webp" alt="لفّة الحظ">
        <canvas id="wheel" width="1464" height="701"></canvas>
      </div>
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

/* 3D wheel: approved art (wheel.webp) + animated ball sprite overlay.
   37 pockets on an ellipse; index 0 = gold JACKPOT at top, then clockwise.
   Pocket center angle (deg, image coords, y-down = clockwise): 270 + i*360/37 */
const WHEEL = { cx:732, cy:341, grooveRx:674, grooveRy:272, pocketRx:600, pocketRy:243 };
const POCKET_CAT = [9,1,1,2,3,1,5,1,4,7,6,7,1,8,9,1,1,2,3,1,5,1,4,7,6,1,1,1,4,1,5,1,1,2,3,1,1];
const ballImg = new Image(); ballImg.src = 'ball.webp';
let lastPocket = 0, spinning = false, glowPocket = null;
const pocketAngle = i => (270 + i * 360/37) * Math.PI/180;

function drawWheel(ballA, ballK, glow){
  const cv = document.getElementById('wheel'); if(!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  ctx.clearRect(0,0,W,H);
  if(glow !== null && glow !== undefined){
    const ga = pocketAngle(glow);
    const gx = WHEEL.cx + WHEEL.pocketRx*Math.cos(ga), gy = WHEEL.cy + WHEEL.pocketRy*Math.sin(ga);
    const g = ctx.createRadialGradient(gx,gy,4,gx,gy,90);
    g.addColorStop(0,'rgba(255,215,110,.85)'); g.addColorStop(1,'rgba(255,215,110,0)');
    ctx.beginPath(); ctx.arc(gx,gy,90,0,Math.PI*2); ctx.fillStyle = g; ctx.fill();
  }
  const rx = WHEEL.grooveRx + (WHEEL.pocketRx - WHEEL.grooveRx) * ballK;
  const ry = WHEEL.grooveRy + (WHEEL.pocketRy - WHEEL.grooveRy) * ballK;
  const bx = WHEEL.cx + rx*Math.cos(ballA), by = WHEEL.cy + ry*Math.sin(ballA);
  const bs = 40;
  if(ballImg.complete && ballImg.naturalWidth){
    ctx.drawImage(ballImg, bx-bs/2, by-bs/2, bs, bs*ballImg.naturalHeight/ballImg.naturalWidth);
  } else {
    const g2 = ctx.createRadialGradient(bx-4,by-5,1,bx,by,14);
    g2.addColorStop(0,'#fff'); g2.addColorStop(1,'#9a958a');
    ctx.beginPath(); ctx.arc(bx,by,14,0,Math.PI*2); ctx.fillStyle = g2; ctx.fill();
  }
}
function restBall(){ drawWheel(pocketAngle(lastPocket), 1, glowPocket); }

function weightedCat(){
  let r = Math.random()*100;
  for(const c of ROULETTE){ if((r -= c.pct) <= 0) return c; }
  return ROULETTE[0];
}

function spin(){
  if(spinning || document.querySelector('.win-overlay')) return;
  if(S.gems < SPIN_COST_GEMS){ toast('جواهرك مش كفاية — حوّل من رصيدك', true); return; }
  spinning = true; glowPocket = null;
  S.gems -= SPIN_COST_GEMS; S.spinsToday++; S.counters.spins++;
  const cat = weightedCat();
  const prize = cat.prize();
  save(); renderHud();
  const btn = $('#btn-spin'); if(btn){ btn.disabled = true; btn.textContent = 'بتلف...'; }

  // pick a pocket of that category on the real wheel face
  const idxs = POCKET_CAT.map((c,i)=>c===cat.n?i:-1).filter(i=>i>=0);
  const target = idxs[Math.floor(Math.random()*idxs.length)];
  const A = pocketAngle(target);
  const turns = 5 + Math.random()*2;
  const start = A + Math.PI*2*turns;
  const dur = 6200, t0 = performance.now();
  function frame(t){
    const p = Math.min(1, (t - t0)/dur);
    const e = 1 - Math.pow(1-p, 3.4);
    const a = start + (A - start)*e;
    // ball rides the groove, then drops into the pocket with a small bounce
    const drop = Math.max(0, (p - 0.8)/0.2);
    let k = Math.min(1, drop*drop*1.15);
    if(drop > 0.7) k = 1 + Math.sin((drop-0.7)/0.3*Math.PI)*0.08 - (1-drop)*0.15;
    drawWheel(a, Math.max(0.85, Math.min(1.05, k)), null);
    if(p < 1) requestAnimationFrame(frame);
    else { lastPocket = target; glowPocket = target; finishSpin(cat, prize); }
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
function openCardsView(){ openModal(viewCards()); }
function openModal(html){
  $('#modal-root').classList.remove('hidden');
  $('#modal-card').innerHTML = html;
}
function closeModal(){ $('#modal-root').classList.add('hidden'); }
document.querySelector('.modal-back').addEventListener('click', closeModal);
document.getElementById('hud-card-art').addEventListener('click', openCardsView);

function bind(route){
  if(route === 'home'){
    const c = $('#btn-convert'); if(c) c.onclick = openConvert;
    const r = $('#btn-go-roulette'); if(r) r.onclick = () => go('roulette');
    const col = $('#btn-collect');
    if(col) col.onclick = () => {
      if(S.incomePoolUsd < 1) return;
      const v = S.incomePoolUsd; S.incomePoolUsd = 0; S.wealthUsd += v; S.counters.collects++;
      save(); render(); toast('اتحصّل ' + fmt(v) + '$');
    };
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    document.querySelectorAll('.prop-pin').forEach(g => g.onclick = () => {
      toast(g.dataset.pinname + ' · ' + money(+g.dataset.pinval));
    });
  }
  if(route === 'empire' || route === 'home'){
    if(window.cdTicker) clearInterval(window.cdTicker);
    window.cdTicker = setInterval(() => {
      const els = document.querySelectorAll('.cd-t');
      if(!els.length){ clearInterval(window.cdTicker); window.cdTicker = null; return; }
      const now = Date.now();
      els.forEach(el => {
        const ready = +el.dataset.ready;
        if(!ready){ el.textContent = '...'; return; }
        const left = ready - now;
        if(left <= 0){ el.textContent = 'جاهز ✓'; el.classList.add('ready'); }
        else {
          const s = Math.ceil(left / 1000);
          el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
        }
      });
    }, 1000);
  }
  if(route === 'shop'){
    document.querySelectorAll('.shop-tab').forEach(b => b.onclick = () => { shopCat = b.dataset.cat; render(); });
    if(shopCat === 'stocks'){
      const dc = $('#stk-chart');
      if(dc && S.stockMkt[stockSel]) drawCandles(dc, S.stockMkt[stockSel].candles);
      document.querySelectorAll('[data-spark]').forEach(cv => {
        const mm = S.stockMkt[cv.dataset.spark];
        if(mm) drawCandles(cv, mm.candles.slice(-24), { line: false });
      });
      document.querySelectorAll('[data-stk]').forEach(r => r.onclick = () => { stockSel = r.dataset.stk; stockQty = 1; render(); });
      const qm = $('#stk-minus'), qp = $('#stk-plus');
      if(qm) qm.onclick = () => { stockQty = Math.max(1, stockQty - 1); render(); };
      if(qp) qp.onclick = () => { stockQty = Math.min(1000, stockQty + 1); render(); };
      const sb = $('#stk-buy'), ss = $('#stk-sell');
      if(sb) sb.onclick = () => buyStock(stockSel, stockQty);
      if(ss) ss.onclick = () => sellStock(stockSel, stockQty);
      if(window.stTicker) clearInterval(window.stTicker);
      window.stTicker = setInterval(() => {
        if(current !== 'shop' || shopCat !== 'stocks'){ clearInterval(window.stTicker); window.stTicker = null; return; }
        tickStocks(); render();
      }, 5000);
    }
    document.querySelectorAll('[data-detail]').forEach(b => b.onclick = () => openDetails(b.dataset.detail));
    document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => openBuy(b.dataset.buy));
    document.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => openSell(b.dataset.sell));
  }
  if(route === 'map'){
    const cur = level();
    document.querySelectorAll('[data-node]').forEach(g => g.onclick = () => {
      const lvl = +g.dataset.node;
      const c = chapterOf(lvl), base = c * 10, idx = lvl - base;
      const target = nodeClickTarget(lvl, cur, S.mapChoices[base + 7] != null);
      if(target === 'locked'){ toast('مقفل — محتاج توصل للمستوى ' + lvl + ' (عندك ' + cur + ')', true); return; }
      if(target === 'choice'){ openBranchChoice(base + 7); return; }
      if(target === 'outcome'){
        const ch = S.mapChoices[base + 7];
        toast(ch != null ? 'نتيجة اختيارك: ' + CHAPTERS[c].outcomes[ch] + ' — كمّل المهام عشان تتقدم' : 'بتتحدد بعد ما تختار طريقك');
        go('tasks');
        return;
      }
      if(target === 'tasks'){ openMission(lvl); return; }
      toast('مكتملة ✓');
    });
    const mm = $('#mm-go'); if(mm) mm.onclick = () => openMission();
    // auto-scroll to the current node
    const sc = $('#map-scroll'), curEl = document.querySelector('[data-cur]');
    if(sc && curEl) sc.scrollTop = Math.max(0, curEl.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - sc.clientHeight * 0.35);
  }
  if(route === 'tasks'){
    document.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => claimTask(b.dataset.claim));
    const dc = $('#daily-claim'); if(dc) dc.onclick = claimDaily;
    document.querySelectorAll('[data-charity]').forEach(b => b.onclick = () => donateCharity(b.dataset.charity));
    const cq = $('#charity-quick'); if(cq) cq.onclick = donateQuick;
  }
  if(route === 'home') maybeShowMarketEvent();
  if(route === 'settings'){
    const cc = $('#copy-code'); if(cc) cc.onclick = () => { try{ navigator.clipboard.writeText(S.accCode); }catch(e){} toast('الكود اتنسخ'); };
    document.querySelectorAll('[data-notif]').forEach(b => b.onclick = () => { S.notif[b.dataset.notif] = !S.notif[b.dataset.notif]; save(); render(); });
    const kc = $('#kp-code'); if(kc) kc.onclick = openKingCode;
    document.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => openSubFlow(b.dataset.sub));
    const rs = $('#btn-reset'); if(rs) rs.onclick = () => {
      openModal(`<div class="modal-title">إعادة ضبط التقدم</div>
        <div class="modal-sub">هيمسح ثروتك وأصولك وجواهرك ورهاناتك نهائيًا. متأكد؟</div>
        <div class="modal-btns">
          <button class="dark-btn" id="m-cancel" type="button">لغاء</button>
          <button class="gold-btn" id="m-confirm" type="button" style="background:linear-gradient(180deg,#b33,#7d1a20)">امسح كل حاجة</button>
        </div>`);
      $('#m-cancel').onclick = closeModal;
      $('#m-confirm').onclick = () => { localStorage.removeItem(SAVE_KEY); location.href = location.pathname; };
    };
  }
  if(route === 'champs'){
    scheduleLiveFights();
    if(ufcTicker){ clearInterval(ufcTicker); ufcTicker = null; }
    const back = $('#btn-back-champs');
    if(back) back.onclick = () => { champsSel.fightId = null; champsSel.side = null; champsSel.amount = BET_MIN; render(); };
    document.querySelectorAll('[data-fight]').forEach(c => c.onclick = () => {
      champsSel.fightId = c.dataset.fight; champsSel.side = null; champsSel.amount = BET_MIN; render();
    });
    document.querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => { champsSel.tab = b.dataset.ctab; render(); });
    document.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { champsSel.side = b.dataset.side; render(); });
    const minus = $('#bet-minus'), plus = $('#bet-plus');
    if(minus) minus.onclick = () => { champsSel.amount = Math.max(BET_MIN, champsSel.amount - BET_STEP); render(); };
    if(plus) plus.onclick = () => { champsSel.amount = Math.min(BET_CAP, champsSel.amount + BET_STEP); render(); };
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { champsSel.amount = +b.dataset.q; render(); });
    const bb = $('#btn-bet');
    if(bb) bb.onclick = () => placeBet(fightById(champsSel.fightId));
    const liveBet = champsSel.fightId && S.ufcBets[champsSel.fightId];
    if(liveBet && liveBet.status === 'live'){
      const f = fightById(champsSel.fightId);
      ufcTicker = setInterval(() => {
        const fill = $('#rounds-fill'); if(!fill){ clearInterval(ufcTicker); ufcTicker = null; return; }
        const p = Math.min(1, (Date.now() - liveBet.at)/FIGHT_MS);
        fill.style.width = (p*100) + '%';
        const rn = $('#round-n'); if(rn) rn.textContent = 'الجولة ' + Math.min(f.rounds, 1+Math.floor(p*f.rounds));
      }, 400);
    }
    // cooldown display on confirm button
    if(bb && cooldownLeft() > 0){
      bb.disabled = true;
      ufcTicker = setInterval(() => {
        const left = Math.ceil(cooldownLeft()/1000);
        if(left <= 0){ clearInterval(ufcTicker); ufcTicker = null; render(); return; }
        if(!document.body.contains(bb)){ clearInterval(ufcTicker); ufcTicker = null; return; }
        bb.textContent = 'استنى ' + left + ' ثانية';
      }, 500);
    }
  }
  if(route === 'roulette'){
    restBall();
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
  checkLevelUp(); renderHud();
  const parked = level();
  if(parked % 10 === 7 && parked <= 57 && S.mapChoices[parked] == null){
    setTimeout(() => openBranchChoice(parked), 800);
  }
}
// passive income ticker
setInterval(() => { tickIncome(); tickStocks(); if(current === 'home' || current === 'empire') render(); }, 30000);
