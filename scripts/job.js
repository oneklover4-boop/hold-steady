// Hourly notifications, 8 AM to 11 PM UK plus 1 AM, using your own lines from scripts/quotes.js.
// The order shifts every day so the same line doesn't land at the same hour.
const Q = require('./quotes.js');
const day = Math.floor(new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date()) + 'T00:00:00Z') / 864e5);
const JOB = {};
for (let h = 8; h <= 23; h++) JOB[h] = Q[(day * 7 + (h - 8)) % Q.length];
// One late-night message at 1 AM.
JOB[1] = Q[(day * 7 + 16) % Q.length];
if (typeof module !== 'undefined') module.exports = JOB;
