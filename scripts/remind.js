// Sends the routine reminders. Runs every 15 minutes from .github/workflows/reminders.yml.
const webpush = require('web-push');
const subs = require('../subscribers.json');
const PUBLIC = 'BEPHWEG1sXfmI-00TtLgYqO15phiO5wNqXGrDagrWKpa370fuXs1fD3b2OgyWhfk3gg2BHiP8rTqsmgpWLD0LbA';
const R = [
  [420, 'Wake up', 'Feet on the floor before the phone. Bed, water, curtains.'],
  [430, 'Mental training', '10 minutes: repeat, visualise, breathe.'],
  [440, 'Exercise', '20 to 30 minutes. A walk counts.'],
  [480, 'Plan the day', 'Write your 3 priorities. Phone away while you work.'],
  [600, 'Impulse check', 'Done your 3 harmless interruptions yet? Stop, wait 5 seconds, decide.'],
  [750, 'Midday reset', 'Stressed? Bored? Tired? Starting to negotiate with yourself?'],
  [780, 'Focused work', '45 minutes on, 10 off. No instant gratification on breaks.'],
  [1050, 'Move', 'A short walk or exercise session.'],
  [1080, 'Personal development', '20 minutes of reading, study or a skill.'],
  [1200, 'Trigger check', 'What is risky tonight? Make it harder to reach.'],
  [1290, 'Evening reflection', '5 questions. Analyse, don\'t punish.'],
  [1320, 'Wind down', 'Phone away. Read something relaxing. Protect your sleep.']
];
const key = process.env.VAPID_PRIVATE;
if (!key) { console.log('No VAPID_PRIVATE secret yet, nothing to send.'); process.exit(0); }
webpush.setVapidDetails('https://github.com/oneklover4-boop/hold-steady', PUBLIC, key.trim());
const force = process.env.FORCE === 'true';
(async () => {
  for (const s of subs) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: s.tz || 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    const now = (+parts.hour) * 60 + (+parts.minute);
    const due = force ? [[now, 'Reminders are working', 'You will get a nudge at each block of your routine.']]
      : R.filter(r => !(s.off || []).includes(r[0]) && ((now - r[0] + 1440) % 1440) < 15);
    for (const [t, title, body] of due) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title, body, tag: 'r' + t, url: './#today' }), { TTL: 1800 });
        console.log('sent', title);
      } catch (e) { console.log('failed', title, e.statusCode || e.message); }
    }
  }
})();
