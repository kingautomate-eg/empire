// Owner tool: mint a single-use subscription code. Usage: node qa/make-code.mjs pass|plus|royal
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const tierIdx = { P:0, L:1, R:2 };
const letter = { pass:'P', plus:'L', royal:'R' }[process.argv[2]];
if(!letter){ console.error('usage: node qa/make-code.mjs pass|plus|royal'); process.exit(1); }
let body = '';
for(let i = 0; i < 6; i++) body += ALPHA[Math.floor(Math.random() * 32)];
let sum = 0;
for(let i = 0; i < body.length; i++) sum += (i + 1) * (ALPHA.indexOf(body[i]) + 1);
sum = (sum * 7 + tierIdx[letter] * 17 + 11) % 1024;
const check = ALPHA[Math.floor(sum / 32)] + ALPHA[sum % 32];
console.log(`KING-${letter}${body}-${check}`);
