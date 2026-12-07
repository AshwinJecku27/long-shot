// Display ads (Google AdSense). Only on menus and results screens — never
// while a round is running. Does nothing until ADS.client is configured.
import { h } from './ui.js';
import { ADS } from './config.js';

const local = /[?&]net=local\b/.test(location.search) || ['localhost', '127.0.0.1'].includes(location.hostname);
export const adsEnabled = !!ADS.client && !local;
let loaded = false;

function loadScript() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS.client)}`;
  document.head.append(s);
}

/** An ad box for a named placement, or null when ads are off. */
export function adSlot(name) {
  const slot = ADS.slots?.[name];
  if (!adsEnabled || !slot) return null;
  loadScript();
  const ins = h('ins.adsbygoogle', {
    style: { display: 'block' },
    'data-ad-client': ADS.client, 'data-ad-slot': slot,
    'data-ad-format': 'auto', 'data-full-width-responsive': 'true',
  });
  const box = h('aside.ad-box', { 'aria-label': 'Advertisement' }, h('small.ad-label', 'Advertisement'), ins);
  // Fill once the box is actually in the page.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!box.isConnected) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { box.remove(); }
  }));
  return box;
}
