// Production build: bundles + minifies the app into _site/ for deployment.
import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const out = '_site';
await rm(out, { recursive: true, force: true });
await mkdir(`${out}/js`, { recursive: true });
await mkdir(`${out}/css`, { recursive: true });

await build({
  entryPoints: ['js/app.js'], outfile: `${out}/js/app.js`, bundle: true, format: 'esm', minify: true,
  target: ['es2020'], legalComments: 'none', charset: 'utf8', logLevel: 'warning',
});
await build({
  entryPoints: ['css/style.css'], outfile: `${out}/css/style.css`, minify: true, legalComments: 'none', charset: 'utf8', logLevel: 'warning',
});
for (const f of ['manifest.webmanifest', 'assets', 'data', 'vendor']) await cp(f, `${out}/${f}`, { recursive: true });

// Privacy & terms page (AdSense requires one), with the contact address filled in.
const cfg = await readFile('js/config.js', 'utf8');
const pick = (re) => (cfg.match(re) || [])[1] || '';
const email = pick(/CONTACT_EMAIL\s*=\s*'([^']*)'/);
const adClient = pick(/client:\s*'(ca-pub-\d+)'/);
let privacy = await readFile('privacy.html', 'utf8');
privacy = email ? privacy.replace('<a id="mail" href="#">contact us</a>', `<a href="mailto:${email}">${email}</a>`) : privacy.replace(/<h2>Contact<\/h2>[\s\S]*?<\/p>/, '');
const adsterra = /adsterra:\s*\{[\s\S]*?`\s*<script/.test(cfg);
if (!adClient && adsterra) privacy = privacy.replace(/<h2>Advertising and cookies<\/h2>[\s\S]*?<\/ul>/, '<h2>Advertising and cookies</h2>\n  <p>Longshot is free because it shows ads. Ads are provided by <b>Adsterra</b>, which may use cookies and similar technologies to show and measure ads. See <a href="https://adsterra.com/privacy-policy/" rel="noopener">Adsterra\'s privacy policy</a>. You can block or delete cookies in your browser settings.</p>');
else if (!adClient) privacy = privacy.replace(/<h2>Advertising and cookies<\/h2>[\s\S]*?<\/ul>/, '');
await writeFile(`${out}/privacy.html`, privacy);
// ads.txt authorizes Google to sell ads on this domain.
if (adClient) await writeFile(`${out}/ads.txt`, `google.com, ${adClient.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
// Adsterra ad pages: each placement's code in its own same-origin page.
const adsterraBlock = (cfg.match(/adsterra:\s*\{([\s\S]*?)\n  \},/) || [])[1] || '';
for (const [, name, code] of adsterraBlock.matchAll(/(\w+):\s*`([\s\S]*?)`/g)) {
  if (!code.trim()) continue;
  const fluid = !/width'?\s*:\s*\d+/.test(code);
  // Reports to the game: the content height (native banners grow to fit) and
  // whether an ad actually showed up, so empty boxes can be hidden.
  const watch = `<script>(function(){var last=0,shown=false;function filled(){var els=document.querySelectorAll('iframe,img,a,ins,div');for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.width*r.height>4000&&(els[i].tagName!=='DIV'||els[i].textContent.trim()||els[i].querySelector('img,iframe')))return true;}return false;}function send(){var h=Math.ceil(document.body.getBoundingClientRect().height);if(!shown&&filled()){shown=true;parent.postMessage({lsAdFilled:1},'*');}if(${fluid ? 'true' : 'false'}&&h&&h!==last){last=h;parent.postMessage({lsAdH:h},'*');}}if(window.ResizeObserver)new ResizeObserver(send).observe(document.body);setInterval(send,800);setTimeout(function(){if(!filled())parent.postMessage({lsAdEmpty:1},'*');},12000);})();</script>`;
  await writeFile(`${out}/ad-${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="robots" content="noindex"><style>:root{color-scheme:dark}html,body{margin:0;padding:0;background:transparent;overflow:hidden;color:#dfe5ff;font-family:system-ui,sans-serif}</style></head><body>\n${code.trim()}\n${watch}</body></html>\n`);
}
// Cloudflare Pages / Netlify headers.
await writeFile(`${out}/_headers`, `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/sw.js\n  Cache-Control: no-cache\n`);

const html = (await readFile('index.html', 'utf8')).replace(/<!--[\s\S]*?-->/g, '').replace(/\n\s*\n/g, '\n');
await writeFile(`${out}/index.html`, html);

// Version the service worker by content so every deploy refreshes caches.
const hash = createHash('sha256');
for (const f of ['js/app.js', 'css/style.css', 'index.html', 'data/bank.json']) hash.update(await readFile(`${out}/${f}`));
const sw = (await readFile('sw.js', 'utf8')).replace(/const VERSION = '[^']*'/, `const VERSION = 'longshot-${hash.digest('hex').slice(0, 10)}'`);
const swOut = await build({ stdin: { contents: sw, loader: 'js' }, write: false, minify: true, legalComments: 'none' });
await writeFile(`${out}/sw.js`, swOut.outputFiles[0].text);
console.log('Built _site/');
