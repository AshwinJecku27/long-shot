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
