// Sends the routine reminders. Runs every 15 minutes from .github/workflows/reminders.yml.
const webpush = require('web-push');
const subs = require('../subscribers.json');
const PUBLIC = 'BEPHWEG1sXfmI-00TtLgYqO15phiO5wNqXGrDagrWKpa370fuXs1fD3b2OgyWhfk3gg2BHiP8rTqsmgpWLD0LbA';
// The daily routine now follows the wake-up time set in the app, so only the
// fixed market reminders are sent from here. Other nudges show in the app.
const R = [
  [865, 'Pre-market check-in', 'New York opens at 2:30. Do your 2-minute check-in before you open a chart.', './#trading'],
  [895, '30-minute market check', 'Still following every rule? If not, you\'re done for today.', './#trading']
];
const key = process.env.VAPID_PRIVATE;
if (!key) { console.log('No VAPID_PRIVATE secret yet, nothing to send.'); process.exit(0); }
webpush.setVapidDetails('https://github.com/oneklover4-boop/hold-steady', PUBLIC, key.trim());
const force = process.env.FORCE === 'true';
// Remembers what was already sent today, so a late or early run never sends twice.
const fs = require('fs');
const STATE = process.argv[2];
let sent = {}; try { sent = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) {}
let changed = false;
(async () => {
  for (const s of subs) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: s.tz || 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    const now = (+parts.hour) * 60 + (+parts.minute);
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: s.tz || 'UTC' }).format(new Date());
    const dev = s.sub.endpoint.slice(-12);
    // Due from 6 minutes before the time until 30 minutes after, once per day.
    const due = force ? [[now, 'Reminders are working', 'You will get a nudge at each block of your routine.']]
      : R.filter(r => !(s.off || []).includes(r[0]) && now >= r[0] - 6 && now < r[0] + 30 && !sent[day + '|' + dev + '|' + r[0]]);
    for (const [t, title, body, url] of due) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title, body, tag: 'r' + t, url: url || './#today' }), { TTL: 1800 });
        console.log('sent', title);
        if (!force) { sent[day + '|' + dev + '|' + t] = 1; changed = true; }
      } catch (e) { console.log('failed', title, e.statusCode || e.message); }
    }
  }
  if (STATE && changed) {
    const keep = {}; const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
    for (const k in sent) if (k.slice(0, 10) >= cutoff) keep[k] = 1;
    fs.writeFileSync(STATE, JSON.stringify(keep));
    fs.writeFileSync(STATE + '.changed', '1');
  }
})();
