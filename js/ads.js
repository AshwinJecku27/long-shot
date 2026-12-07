// Display ads. Only on menus and results screens — never while a round is
// running, and never in local/dev mode. Supports Google AdSense and Adsterra
// banner codes; does nothing until one is configured in js/config.js.
import { h } from './ui.js';
import { ADS } from './config.js';

const local = /[?&]net=local\b/.test(location.search) || ['localhost', '127.0.0.1'].includes(location.hostname);
const adsterraCode = (name) => (ADS.adsterra?.[name] || '').trim();
export const adsEnabled = !local && (!!ADS.client || Object.values(ADS.adsterra || {}).some((c) => c.trim()));
let loaded = false;

function loadAdsense() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS.client)}`;
  document.head.append(s);
}

const box = (...kids) => h('aside.ad-box', { 'aria-label': 'Advertisement' }, h('small.ad-label', 'Advertisement'), ...kids);

// Adsterra banners run in their own sandboxed frame: several can share a page
// (their code uses a global), and an ad can never redirect or take over the game.
function adsterraSlot(code) {
  const num = (k, d) => Number((code.match(new RegExp(`['"]?${k}['"]?\\s*:\\s*(\\d+)`)) || [])[1]) || d;
  const w = num('width', 300), hgt = num('height', 250);
  const frame = h('iframe.ad-frame', {
    title: 'Advertisement', width: w, height: hgt, loading: 'lazy', scrolling: 'no',
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
    srcdoc: `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style></head><body>${code}</body></html>`,
    style: { width: `${w}px`, height: `${hgt}px`, maxWidth: '100%', border: '0', display: 'block', margin: '0 auto' },
  });
  return box(frame);
}

/** An ad box for a named placement ('home' or 'results'), or null when ads are off. */
export function adSlot(name) {
  if (!adsEnabled) return null;
  const code = adsterraCode(name);
  if (code) return adsterraSlot(code);
  const slot = ADS.slots?.[name];
  if (!ADS.client || !slot) return null;
  loadAdsense();
  const ins = h('ins.adsbygoogle', {
    style: { display: 'block' },
    'data-ad-client': ADS.client, 'data-ad-slot': slot,
    'data-ad-format': 'auto', 'data-full-width-responsive': 'true',
  });
  const el = box(ins);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!el.isConnected) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { el.remove(); }
  }));
  return el;
}
