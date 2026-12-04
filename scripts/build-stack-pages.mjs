// Generates one static landing page per stack (e.g. /free-python-hosting) from the host data in hosts.js,
// plus the sitemap. Run after editing HOSTS_DATABASE:  node scripts/build-stack-pages.mjs
// Output files are committed (the site has no build step on Vercel).
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const SITE = 'https://hostmatrix.bunon.xyz';
const TODAY = new Date().toISOString().slice(0, 10);
const html = readFileSync(new URL('hosts.js', ROOT), 'utf8');

// Pull the two data literals out of the page and evaluate them in an empty sandbox.
function extract(name) {
  const start = html.indexOf(`const ${name} = [`);
  if (start < 0) throw new Error(`${name} not found in hosts.js`);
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
function checkedPlan(host) {
  const date = host.plan?.checkedAt || host.verifiedAt;
  const checked = date ? `<time datetime="${esc(date)}">${esc(date)}</time>` : 'Verification pending';
  const source = host.plan?.url || host.sourceUrl;
  return source ? `${checked}<br><a href="${esc(source)}">Plan limits</a>` : checked;
}

function page(cat, slug, label, hosts) {
  const title = `Free ${label} Hosting: ${hosts.length} Platforms Compared | freedeploy`;
  const noCard = hosts.filter(h => h.cardRequired === false);
  const alwaysOn = hosts.filter(h => h.coldStartSec === 0);
  const url = `${SITE}/free-${slug}-hosting`;
  const desc = `Compare ${hosts.length} free ${label} hosting platforms by idle behavior, card requirements, database availability, and billing limits. ${noCard.length} need no card.`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `Free ${label} hosting platforms`, url,
    itemListElement: hosts.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: h.name, url: h.url }))
  };
  const names = a => a.map(h => h.name).join(', ');
  const faq = [
    [`Where can I host a ${label} app for free?`, `${hosts.length} platforms offer a free tier that runs ${label}: ${names(hosts)}.`],
    [`Which free ${label} hosting needs no credit card?`, noCard.length ? `${noCard.map(h => h.name).join(', ')} ${noCard.length === 1 ? 'lets' : 'let'} you deploy ${label} without adding a card.` : `None of the listed ${label} platforms is confirmed to work without a credit card.`],
    [`Which free ${label} hosting has no cold starts?`, alwaysOn.length ? `${alwaysOn.map(h => h.name).join(', ')} ${alwaysOn.length === 1 ? 'stays' : 'stay'} always on, so there is no wake-up delay after idle periods.` : `No listed ${label} plan is marked as always on. Check each provider’s idle policy.`]
  ];
  const ld2 = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'freedeploy', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: `Free ${label} hosting`, item: url } ] },
      { '@type': 'WebPage', name: title, url, dateModified: TODAY, isPartOf: { '@type': 'WebSite', name: 'freedeploy', url: `${SITE}/` } }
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
<meta name="theme-color" content="#f8f9fd">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="twitter:card" content="summary">
<meta property="og:type" content="article"><meta property="og:site_name" content="freedeploy">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(ld2)}</script>
<script src="/analytics.js" defer></script>
<link rel="stylesheet" href="/freedeploy.css">
<script src="/theme.js"></script>
</head>
<body data-analytics-stack="${esc(cat)}">
<header class="topbar"><div class="shell topbar-inner"><a class="brand" href="/"><img src="/favicon.svg" alt="" width="35" height="35">freedeploy<span>.</span></a><button type="button" class="button icon-button" id="theme" aria-label="Switch color theme"></button></div></header>
<main class="shell article-page">
<h1>Where can I ${cat === 'Static' ? 'host a static site' : `deploy ${esc(label)}`} for free?</h1>
<p>Compare ${hosts.length} hosting options for ${esc(label)}. ${noCard.length ? `${noCard.length} support signup without a credit card. ` : ''}Check how each plan handles idle traffic, database limits, and usage beyond the free allowance.</p>
<a class="button primary" href="/#quiz?stack=${encodeURIComponent(cat)}">Compare hosts for my app</a>
<h2>Free ${esc(label)} hosting compared</h2>
<div class="table-wrap guide-table" tabindex="0" role="region" aria-label="${esc(label)} hosting comparison"><table>
<caption class="sr-only">Free ${esc(label)} hosting limits and sources</caption>
<thead><tr><th scope="col">Decision factor</th>${hosts.map(h => `<th scope="col">${esc(h.name)}</th>`).join('')}</tr></thead>
<tbody>
${[
  ['Free allowance', h => `<strong>${esc(h.plan?.allowance || 'See provider plan limits')}</strong>`],
  ['Idle behavior', h => esc(h.sleep)],
  ['Credit card', h => `<span class="comparison-status ${h.cardRequired === false ? 'positive' : 'caution'}">${h.cardRequired === null ? 'May be requested' : h.cardRequired ? 'Card required' : 'No card required'}</span>`],
  ['Database', h => esc(h.database)],
  ['When charges can start', h => esc(h.plan?.overage || 'See provider billing terms')],
  ['Plan checked', checkedPlan],
  ['Provider website', h => `<a href="${esc(h.url)}" data-provider-guide="${esc(h.id)}" target="_blank" rel="noopener noreferrer">Visit ${esc(h.name)}</a>`]
].map(([label, value]) => `<tr><th scope="row">${label}</th>${hosts.map(h => `<td>${value(h)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<aside class="guide-ad" data-guide-ad aria-label="Advertisement" hidden></aside>
${cat === 'Python' ? '<p><a href="/deploy/fastapi.html">Compare free FastAPI hosting</a></p>\n' : ''}<h2>Frequently asked questions</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}
<p>Free tiers change often. Always confirm limits on the provider's own pricing page (linked in the comparison) before you deploy. freedeploy is independent and not affiliated with any listed provider.</p>
<nav class="article-links" aria-label="Other stacks">${STACKS.filter(x => x[1] !== slug).map(x => `<a href="/free-${x[1]}-hosting.html">Free ${esc(x[2])} hosting</a>`).join('')}</nav>
</main>
</body>
</html>
`;
}

const urls = [{ loc: `${SITE}/`, freq: 'weekly', pri: '1.0' }];
for (const [cat, slug, label] of STACKS) {
  if (!CATEGORIES.some(c => c.id === cat)) throw new Error(`Unknown category ${cat}`);
  const hosts = HOSTS.filter(h => h.languages.includes(cat)).sort((a, b) => Number(a.cardRequired !== false) - Number(b.cardRequired !== false) || a.name.localeCompare(b.name));
  if (hosts.length === 0) { console.warn(`skip ${cat}: no hosts`); continue; }
  writeFileSync(new URL(`free-${slug}-hosting.html`, ROOT), page(cat, slug, label, hosts));
  urls.push({ loc: `${SITE}/free-${slug}-hosting`, freq: 'monthly', pri: '0.8' });
  console.log(`free-${slug}-hosting.html  (${hosts.length} hosts)`);
}
urls.push({ loc: `${SITE}/deploy/fastapi`, freq: 'monthly', pri: '0.8' });
urls.push({ loc: `${SITE}/privacy`, freq: 'yearly', pri: '0.3' });
writeFileSync(new URL('sitemap.xml', ROOT), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `    <url>\n        <loc>${u.loc}</loc>\n        <lastmod>${TODAY}</lastmod>\n        <changefreq>${u.freq}</changefreq>\n        <priority>${u.pri}</priority>\n    </url>`).join('\n')}
</urlset>
`);
console.log(`sitemap.xml (${urls.length} urls)`);
