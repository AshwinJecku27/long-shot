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

// Adsterra ads load from small pages on our own domain (ad-home.html,
// ad-results.html — generated at build time from js/config.js), so the ad
// network sees the real site. The frame is not sandboxed: ad networks often
// refuse to fill sandboxed frames. Native banners report their height so the
// frame grows to fit; a box that never gets an ad hides itself.
const frames = new Set();
addEventListener('message', (e) => {
  const d = e.data;
  if (!d || !(d.lsAdH || d.lsAdFilled || d.lsAdEmpty)) return;
  for (const f of frames) {
    if (!f.isConnected) { frames.delete(f); continue; }
    if (f.contentWindow !== e.source) continue;
    const box = f.closest('.ad-box');
    if (d.lsAdFilled) { f.dataset.filled = '1'; box?.classList.remove('ad-empty'); }
    // No ad arrived (no fill yet, ad blocker, school filter): hide the box.
    if (d.lsAdEmpty && !f.dataset.filled) box?.classList.add('ad-empty');
    if (d.lsAdH && f.dataset.fluid) f.style.height = `${Math.max(60, Math.min(900, d.lsAdH))}px`;
  }
});

function adsterraSlot(name, code) {
  const num = (k) => Number((code.match(new RegExp(`['"]?${k}['"]?\\s*:\\s*(\\d+)`)) || [])[1]) || 0;
  const w = num('width'), hgt = num('height');
  const fluid = !w || !hgt; // native banner
  const frame = h('iframe.ad-frame', {
    title: 'Advertisement', scrolling: 'no', src: `ad-${name}.html`, 'data-fluid': fluid ? '1' : null,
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
  if (code) return adsterraSlot(name, code);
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
