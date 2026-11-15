// Generates one static landing page per stack (e.g. /free-python-hosting) from the host data in index.html,
// plus the sitemap. Run after editing HOSTS_DATABASE:  node scripts/build-stack-pages.mjs
// Output files are committed (the site has no build step on Vercel).
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const SITE = 'https://hostmatrix.bunon.xyz';
const TODAY = new Date().toISOString().slice(0, 10);
const html = readFileSync(new URL('index.html', ROOT), 'utf8');

// Pull the two data literals out of the page and evaluate them in an empty sandbox.
function extract(name) {
  const start = html.indexOf(`const ${name} = [`);
  if (start < 0) throw new Error(`${name} not found in index.html`);
  const open = html.indexOf('[', start);
  let depth = 0, i = open, inStr = null;
  for (; i < html.length; i++) {
    const c = html[i], prev = html[i - 1];
    if (inStr) { if (c === inStr && prev !== '\\') inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '[') depth++;
    if (c === ']' && --depth === 0) break;
  }
  return vm.runInNewContext(html.slice(open, i + 1), {}, { timeout: 1000 });
}
const HOSTS = extract('HOSTS_DATABASE');
const CATEGORIES = extract('CATEGORIES');

const STACKS = [
  ['Python', 'python', 'Python'], ['Node.js', 'nodejs', 'Node.js'], ['Go', 'go', 'Go'], ['Rust', 'rust', 'Rust'],
  ['Java', 'java', 'Java'], ['PHP', 'php', 'PHP'], ['Ruby', 'ruby', 'Ruby'], ['.NET', 'dotnet', '.NET'],
  ['Docker', 'docker', 'Docker'], ['Static', 'static', 'Static sites']
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const verified = h => h.verifiedAt ? `Verified ${h.verifiedAt}` : 'Not yet verified';
const wake = h => h.coldStartSec === 0 ? 'Always on' : `${h.coldStartSec}s wake-up`;

function page(cat, slug, label, hosts) {
  const title = `Free ${label} Hosting: ${hosts.length} Platforms Compared | HostMatrix`;
  const noCard = hosts.filter(h => !h.cardRequired);
  const alwaysOn = hosts.filter(h => h.coldStartSec === 0);
  const url = `${SITE}/free-${slug}-hosting`;
  const desc = `Compare ${hosts.length} free ${label} hosting platforms by credit card requirement, memory, cold starts and free databases. ${noCard.length} need no card.`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `Free ${label} hosting platforms`, url,
    itemListElement: hosts.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: h.name, url: h.url }))
  };
  const names = a => a.map(h => h.name).join(', ');
  const best = hosts[0];
  const faq = [
    [`Where can I host a ${label} app for free?`, `${hosts.length} platforms offer a free tier that runs ${label}: ${names(hosts)}. ${best.name} is listed first because it ${best.cardRequired ? 'offers the most memory' : 'needs no credit card and offers the most memory among those'}.`],
    [`Which free ${label} hosting needs no credit card?`, noCard.length ? `${noCard.map(h => h.name).join(', ')} ${noCard.length === 1 ? 'lets' : 'let'} you deploy ${label} without adding a card.` : `None of the listed ${label} platforms is confirmed to work without a credit card.`],
    [`Which free ${label} hosting has no cold starts?`, alwaysOn.length ? `${alwaysOn.map(h => h.name).join(', ')} ${alwaysOn.length === 1 ? 'stays' : 'stay'} always on, so there is no wake-up delay after idle periods.` : `Every listed ${label} free tier sleeps when idle, so expect a wake-up delay on the first request.`]
  ];
  const ld2 = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'HostMatrix', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: `Free ${label} hosting`, item: url } ] },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@type': 'WebPage', name: title, url, dateModified: TODAY, isPartOf: { '@type': 'WebSite', name: 'HostMatrix', url: `${SITE}/` } }
    ]
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0d0b1e">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="HostMatrix">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og-image.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(ld2)}</script>
<script src="/analytics.js"></script>
<meta name="google-adsense-account" content="ca-pub-0000000000000000">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000" crossorigin="anonymous"></script>
<link rel="stylesheet" href="/theme.css">
<script>
// Same theme logic as theme.js (without Tailwind): stored choice, else OS preference; set before first paint.
(function(){var k='hm-theme',r=document.documentElement,t=null;try{t=localStorage.getItem(k)}catch(e){}
t=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.classList.add(t);
window.toggleTheme=function(){var n=r.classList.contains('dark')?'light':'dark';r.classList.remove('dark','light');r.classList.add(n);try{localStorage.setItem(k,n)}catch(e){}}})();
</script>
<style>
body{margin:0;min-height:100vh;line-height:1.6}
main{max-width:64rem;margin:0 auto;padding:1.5rem 1rem 3rem}
a{color:rgb(var(--brand-400))}h1{font-size:clamp(1.6rem,4vw,2.4rem);line-height:1.2;margin:.5rem 0;color:rgb(var(--white))}
.top{display:flex;justify-content:space-between;align-items:center}
.top button{padding:0 .75rem;height:2.25rem;font:600 .75rem system-ui;border-radius:.5rem;border:1px solid rgb(var(--panel-border));background:rgb(var(--panel));color:rgb(var(--slate-300));cursor:pointer;font-size:1rem}
.mut{color:rgb(var(--slate-400))}
.cta{display:inline-block;padding:.6rem 1rem;border-radius:.75rem;font-weight:700;text-decoration:none;margin:.5rem 0 1.5rem}
.wrap{overflow-x:auto;border-radius:1rem;box-shadow:0 8px 24px -12px rgb(15 23 42/.2)}
table{border-collapse:collapse;width:100%;font-size:.875rem;min-width:44rem}
th,td{text-align:left;padding:.7rem .9rem;border-bottom:1px solid rgb(var(--panel-border));vertical-align:top}
th{font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;color:rgb(var(--slate-500))}tr:last-child td{border-bottom:0}
.ok{color:rgb(var(--emerald-400));font-weight:600}.warn{color:rgb(var(--amber-400));font-weight:600}
nav.stacks{display:flex;flex-wrap:wrap;gap:.5rem 1rem;margin-top:2rem;font-size:.875rem}
</style>
</head>
<body>
<main>
<div class="top"><a href="/">&larr; HostMatrix</a><button type="button" onclick="toggleTheme()" aria-label="Toggle light/dark theme" title="Toggle theme">Light / Dark</button></div>
<h1>Free ${esc(label)} hosting: ${hosts.length} platforms compared</h1>
<p class="mut">${hosts.length} free tiers can run ${esc(label)} apps. ${noCard.length} of them need no credit card${noCard.length ? ` (${noCard.map(h => esc(h.name)).join(', ')})` : ''}, and ${alwaysOn.length} stay always-on with no cold starts${alwaysOn.length ? ` (${alwaysOn.map(h => esc(h.name)).join(', ')})` : ''}.</p>
<a class="cta btn-primary" href="/#explore?lang=${encodeURIComponent(cat)}">Filter &amp; compare interactively</a>
<div class="wrap glass-panel"><table>
<thead><tr><th>Platform</th><th>Credit card</th><th>Memory</th><th>Idle behaviour</th><th>Free database</th><th>Data</th></tr></thead>
<tbody>
${hosts.map(h => `<tr><td><a href="${esc(h.url)}" rel="noopener noreferrer" onclick="trackEvent(\'host_click\',{host_id:\'${esc(h.id)}\',location:\'stack_page\'})"><strong>${esc(h.name)}</strong></a><br><span class="mut">${esc(h.tagline)}</span></td><td class="${h.cardRequired ? 'warn' : 'ok'}">${h.cardRequired ? 'Required' : 'Not required'}</td><td>${esc(h.ram)}</td><td>${esc(wake(h))}<br><span class="mut">${esc(h.sleep)}</span></td><td>${esc(h.database)}</td><td class="mut">${h.sourceUrl ? `<a href="${esc(h.sourceUrl)}" rel="noopener noreferrer">${verified(h)}</a>` : verified(h)}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>Frequently asked questions</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}
<p class="mut" style="font-size:.85rem">Free tiers change often. Always confirm limits on the provider's own pricing page (linked under "Data") before you deploy. HostMatrix is independent and not affiliated with any listed provider.</p>
<nav class="stacks" aria-label="Other stacks">${STACKS.filter(x => x[1] !== slug).map(x => `<a href="/free-${x[1]}-hosting">Free ${esc(x[2])} hosting</a>`).join('')}</nav>
</main>
</body>
</html>
`;
}

const urls = [{ loc: `${SITE}/`, freq: 'weekly', pri: '1.0' }];
for (const [cat, slug, label] of STACKS) {
  if (!CATEGORIES.some(c => c.id === cat)) throw new Error(`Unknown category ${cat}`);
  const hosts = HOSTS.filter(h => h.languages.includes(cat)).sort((a, b) => a.cardRequired - b.cardRequired || b.ramValue - a.ramValue);
  if (hosts.length === 0) { console.warn(`skip ${cat}: no hosts`); continue; }
  writeFileSync(new URL(`free-${slug}-hosting.html`, ROOT), page(cat, slug, label, hosts));
  urls.push({ loc: `${SITE}/free-${slug}-hosting`, freq: 'monthly', pri: '0.8' });
  console.log(`free-${slug}-hosting.html  (${hosts.length} hosts)`);
}
urls.push({ loc: `${SITE}/privacy`, freq: 'yearly', pri: '0.3' });
writeFileSync(new URL('sitemap.xml', ROOT), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `    <url>\n        <loc>${u.loc}</loc>\n        <lastmod>${TODAY}</lastmod>\n        <changefreq>${u.freq}</changefreq>\n        <priority>${u.pri}</priority>\n    </url>`).join('\n')}
</urlset>
`);
console.log(`sitemap.xml (${urls.length} urls)`);
