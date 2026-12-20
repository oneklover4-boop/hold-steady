// Hourly notifications from your notification list in scripts/quotes.js:
// 8 AM to 11 PM (16) plus 1 AM the following morning (1) = 17 per daily cycle.
// The order is shuffled every day and no quote repeats within a cycle.
const Q = require('./quotes.js');
const LIST = Q.sets.notify.map(i => Q[i]);
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' });
const today = Math.floor(new Date(fmt.format(new Date()) + 'T00:00:00Z') / 864e5);
function order(day) { // same shuffle for everyone on a given day
  let x = (day * 2654435761) >>> 0; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  for (let k = 0; k < 5; k++) rnd();
  const a = LIST.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const JOB = {};
const o = order(today);
for (let h = 8; h <= 23; h++) JOB[h] = LIST[o[h - 8]];
// 1 AM belongs to the previous day's cycle (its 17th quote).
JOB[1] = LIST[order(today - 1)[16]];
if (typeof module !== 'undefined') module.exports = JOB;
