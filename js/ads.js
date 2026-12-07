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

// Adsterra ads run in their own sandboxed frame: several can share a page
// (their code uses globals), and an ad can never redirect or take over the game.
// Banners have a fixed size; native banners fill the width and report their
// height back so the frame grows to fit.
const RESIZE = `<script>(function(){var last=0;function send(){var h=Math.ceil(document.body.getBoundingClientRect().height);if(h!==last){last=h;parent.postMessage({lsAdH:h},'*');}}
new ResizeObserver(send).observe(document.body);setInterval(send,1000);})();<\/script>`;
const frames = new Set();
addEventListener('message', (e) => {
  const hgt = e.data && e.data.lsAdH;
  if (!hgt) return;
  for (const f of frames) {
    if (!f.isConnected) { frames.delete(f); continue; }
    if (f.contentWindow === e.source && f.dataset.fluid) f.style.height = `${Math.max(60, Math.min(900, hgt))}px`;
  }
});

function adsterraSlot(code) {
  const num = (k) => Number((code.match(new RegExp(`['"]?${k}['"]?\\s*:\\s*(\\d+)`)) || [])[1]) || 0;
  const w = num('width'), hgt = num('height');
  const fluid = !w || !hgt; // native banner
  const frame = h('iframe.ad-frame', {
    title: 'Advertisement', scrolling: 'no', 'data-fluid': fluid ? '1' : null,
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
    srcdoc: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;color:#dfe5ff;font-family:system-ui,sans-serif}</style></head><body>${code}${fluid ? RESIZE : ''}</body></html>`,
    style: fluid
      ? { width: '100%', height: '280px', border: '0', display: 'block' }
      : { width: `${w}px`, height: `${hgt}px`, maxWidth: '100%', border: '0', display: 'block', margin: '0 auto' },
  });
  frames.add(frame);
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
