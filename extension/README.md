# Hold Steady V2 Pause (Chrome / Edge)

A local browser-only commitment aid. During the emergency timer, new navigations to tradingview.com and its subdomains are redirected to the V2 pause screen. It does not access trading accounts, cancel orders, monitor charts or send data to a server. Other browsers/devices and already-open tabs are not forcibly closed. Only activate a pause when you do not need access to any open position. You can disable/remove the extension if necessary; it is not a tamper-proof restriction.

1. Download the full repository as a ZIP (Code → Download ZIP) and extract it.
2. Open chrome://extensions or edge://extensions.
3. Enable Developer mode, select Load unpacked, and choose the extracted extension folder.
4. Reload Hold Steady V2. Start Emergency urge and check the connection message. Open a new TradingView tab to verify redirection.
5. Once the 10-minute period expires, a new navigation to TradingView should work again.

The extension requests storage, alarms, declarative network request access and host access to TradingView only. A content script on the V2 page communicates the pause end time. No credentials or private journal data are read or shared.
