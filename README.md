# Hold steady

A personal self-control and trading discipline tracker: a 30-day plan, daily checklist, an "Urge now" protocol (stop, stand, leave, 10-minute delay with urge ratings, redirect, log), a pre-trade rules check with daily limits, a trade journal, evening reflection, if-then plans and pattern charts.

It's one static `index.html` served by GitHub Pages. All data stays in your browser's local storage and is never sent anywhere. Use **My plan → Back up or restore your data** to download a backup or move to another device.

## Install and reminders

On iPhone or iPad: open the site in Safari, tap Share → Add to Home Screen, then open it from the icon. Turn on reminders under **Toolkit → Phone setup**.

Reminders are sent by `.github/workflows/reminders.yml` every 15 minutes, using `scripts/remind.js`. It needs a repository secret `VAPID_PRIVATE`, and device codes listed in `subscribers.json`.
