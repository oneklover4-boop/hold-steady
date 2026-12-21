// Sends the routine reminders. Runs every 15 minutes from .github/workflows/reminders.yml.
const webpush = require('web-push');
const JOB = require('./job.js');
const QT = require('./quotes.js');
const subs = require('../subscribers.json').slice();
const PUBLIC = 'BEPHWEG1sXfmI-00TtLgYqO15phiO5wNqXGrDagrWKpa370fuXs1fD3b2OgyWhfk3gg2BHiP8rTqsmgpWLD0LbA';
// The daily routine now follows the wake-up time set in the app, so only the
// fixed market reminders are sent from here. Other nudges show in the app.
// Fallback list, used until the app has written its own reminder list.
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
// The app writes the tasks you marked "Remind me" to a secret gist. Its id lives in reminders-config.json.
let gistOK = false;
let cfg = {}; try { cfg = require('../reminders-config.json'); } catch (e) {}
async function loadList() {
  if (!cfg.gist) return null;
  for (const auth of [true, false, true, false, true]) {
    try {
      const h = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'hold-steady-reminders' };
      if (auth && process.env.GH_TOKEN) h.Authorization = 'Bearer ' + process.env.GH_TOKEN;
      const r = await fetch('https://api.github.com/gists/' + cfg.gist, { headers: h });
      if (!r.ok) { console.log('gist fetch', auth ? 'auth' : 'public', r.status); await new Promise(z => setTimeout(z, 3000)); continue; }
      const g = await r.json();
      gistOK = true;
      // Devices register themselves from the app as sub-<id>.json files in this gist.
      for (const [n, f] of Object.entries(g.files || {})) {
        if (!/^sub-.*\.json$/.test(n)) continue;
        try {
          let c = f.content;
          if (f.truncated && f.raw_url) c = await (await fetch(f.raw_url)).text();
          const x = JSON.parse(c);
          if (x && x.sub && x.sub.endpoint && !subs.some(s => s.sub.endpoint === x.sub.endpoint)) subs.push({ name: x.name || n, tz: x.tz || 'Europe/London', sub: x.sub, off: x.off, fromGist: 1 });
        } catch (e) {}
      }
      console.log('devices:', subs.map(s => s.name + ' ' + s.sub.endpoint.slice(-6)).join(', '));
      try { return JSON.parse(g.files['reminders.json'].content); } catch (e) { return null; }
    } catch (e) { console.log("gist fetch error", e.message); }
  }
  return null;
}
(async () => {
  let L = await loadList();
  // Keep the last good device list and reminder list, so a failed GitHub fetch doesn't drop devices.
  const C = sent.__cache || {};
  if (gistOK) {
    const extra = subs.filter(x => x.fromGist);
    const nc = { subs: extra, L };
    if (JSON.stringify(nc) !== JSON.stringify(C)) { sent.__cache = nc; changed = true; }
  } else if (C.subs) {
    for (const x of C.subs) if (!subs.some(s => s.sub.endpoint === x.sub.endpoint)) subs.push(x);
    if (!L && C.L) L = C.L;
    console.log('Gist unreachable, using saved copy. devices:', subs.map(s => s.name + ' ' + s.sub.endpoint.slice(-6)).join(', '));
  }
  console.log(L ? 'Using the app reminder list' : 'Using the fallback list');
  for (const s of subs) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: s.tz || 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    const now = (+parts.hour) * 60 + (+parts.minute);
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: s.tz || 'UTC' }).format(new Date());
    const dev = s.sub.endpoint.slice(-12);
    // Due from 6 minutes before the time until 30 minutes after, once per day.
    const wd = new Date(day + 'T12:00:00Z').getUTCDay();
    const job = force ? [] : Object.keys(JOB).map(Number).filter(h => !(s.off || []).includes('job')).map(h => [h * 60, JOB[h][0], JOB[h][1], './#job', 'job' + h]);
    const list0 = L ? [...(L.fixed || []), ...(L.date === day ? (L.dated || []) : [])].filter(x => !Array.isArray(x.d) || x.d.includes(wd)).map(x => [x.m, x.t, x.b, x.u, x.m + ':' + x.t]) : R.map(r => [...r, r[0]]);
    // 2:25 and 2:55 use the quotes you picked for them (scripts/quotes.js sets.fixed).
    const FX = (QT.sets && QT.sets.fixed) || {};
    for (const r of list0) if (FX[r[0]] != null) r[2] = QT[FX[r[0]]][1];
    const list = [...list0, ...job];
    const due = force ? [[now, 'Reminders are working', 'You will get a nudge for each task you marked "Remind me".', './#today', 'test']]
      : list.filter(r => !(s.off || []).includes(r[0]) && now >= r[0] - 2 && now < r[0] + 30 && !sent[day + '|' + dev + '|' + r[4]]);
    for (const [t, title, body, url, key] of due) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title, body, tag: 'r' + t, url: url || './#today', image: String(key).startsWith('job') ? 'img/blown.jpg' : undefined }), { TTL: 1800 });
        console.log('sent', s.name, title);
        if (!force) { sent[day + '|' + dev + '|' + key] = 1; changed = true; }
      } catch (e) { console.log('failed', s.name, title, e.statusCode || e.message, (e.statusCode === 404 || e.statusCode === 410) ? '(this device unsubscribed, e.g. app removed)' : ''); }
    }
  }
  if (STATE && changed) {
    const keep = {}; const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
    for (const k in sent) if (k.slice(0, 10) >= cutoff) keep[k] = 1;
    if (sent.__cache) keep.__cache = sent.__cache;
    fs.writeFileSync(STATE, JSON.stringify(keep));
    fs.writeFileSync(STATE + '.changed', '1');
  }
})();
