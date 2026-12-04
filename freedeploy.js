'use strict';

const $ = (id) => document.getElementById(id);
const icons = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  cloud: '<path d="M6 18a4 4 0 1 1 0-8 6 6 0 0 1 11.5-1A4.5 4.5 0 0 1 17 18Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5L19 7"/>'
};
const icon = (name) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';

const providerLabels = {
  railway: ['Web services & databases', 'R', 'ink'],
  aws: ['Lambda & DynamoDB', 'aws', 'warm'],
  'google-cloud': ['Cloud Run & Compute Engine', 'G', ''],
  azure: ['Container Apps & Static Web Apps', 'Az', 'mint'],
  vercel: ['Frontend & functions', '▲', 'ink'],
  render: ['Web services', 'R', ''],
  'cloudflare-pages': ['Static & edge', '☁', 'warm'],
  netlify: ['Frontend & functions', '◆', 'mint'],
  'github-pages': ['Static sites', 'GH', 'ink'],
  pythonanywhere: ['Python web apps', 'Py', 'mint'],
  flyio: ['Micro-VMs', 'F', ''],
  koyeb: ['Web services', 'K', 'mint'],
  shuttle: ['Rust services', 'S', 'warm'],
  infinityfree: ['Shared hosting', '∞', ''],
  huggingface: ['Static demos', 'HF', 'warm'],
  'oracle-cloud': ['Virtual machines', 'O', 'warm']
};
const fastapiHosts = {
  render: ['Run FastAPI as a Python web service with Uvicorn. No container build is needed.', 'https://render.com/docs/deploy-fastapi'],
  railway: ['Deploy FastAPI from Git or a Dockerfile and add a database to the same project.', 'https://railway.com/guides/fastapi'],
  koyeb: ['Deploy FastAPI from Git to a 512 MB free web instance.', 'https://www.koyeb.com/docs/deploy/fastapi'],
  'google-cloud': ['Deploy FastAPI from source to Cloud Run and scale to zero between requests.', 'https://docs.cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-python-fastapi-service']
};
const frameworksByStack = {
  Python: ['FastAPI', 'Django', 'Flask', 'Bottle'],
  'Node.js': ['Next.js', 'Express', 'Nuxt', 'Gatsby', 'Astro', 'React', 'Vue', 'Svelte'],
  Go: ['Gin'],
  Rust: ['Actix-web', 'Axum', 'Rocket', 'Tower'],
  Java: ['Spring Boot'],
  PHP: ['Laravel', 'WordPress', 'CodeIgniter', 'Slim'],
  Ruby: ['Rails'],
  '.NET': ['Blazor']
};
const frameworkAliases = { 'Express (Serverless)': 'Express', Actix: 'Actix-web' };
const fastapiOrder = Object.keys(fastapiHosts);
const featured = ['vercel', 'render', 'cloudflare-pages', 'netlify', 'github-pages'];
const searchAliases = { 'google-cloud': 'GCP', railway: 'railroad' };
const filterRules = {
  nocard: ['No credit card', (host) => host.cardRequired === false],
  nosleep: ['No idle sleep', (host) => host.coldStartSec === 0],
  db: ['Free database', (host) => host.includesDatabase]
};
const filterNames = Object.keys(filterRules);
const workloadHosts = {
  static: (host) => host.languages.includes('Static'),
  api: (host) => host.languages.some((lang) => lang !== 'Static'),
  container: (host) => host.docker,
  worker: (host) => ['flyio', 'oracle-cloud', 'google-cloud', 'azure'].includes(host.id),
  cloud: (host) => ['aws', 'google-cloud', 'azure', 'oracle-cloud'].includes(host.id)
};
const workloadLabels = {
  static: 'Static site', api: 'Web app or API', container: 'Docker container',
  worker: 'Always-running background worker', cloud: 'Cloud free tiers'
};
const workloadOrder = {
  static: ['cloudflare-pages', 'github-pages', 'netlify'],
  api: ['render', 'vercel', 'koyeb'],
  container: ['render', 'koyeb', 'google-cloud'],
  worker: ['oracle-cloud', 'google-cloud', 'flyio']
};
const workerOptions = {
  'oracle-cloud': ['An Always Free VM can run a background process.', 'Oracle may reclaim idle instances, and the Arm image must support your stack.'],
  'google-cloud': ['A Compute Engine VM can run a background process.', 'The free e2-micro allowance applies only in eligible US regions.'],
  flyio: ['A Fly Machine can run continuously with auto-stop disabled.', 'Exhausting the monthly credit triggers billing for the full month.'],
  azure: ['An eligible Azure VM can run continuously.', 'The free VM hours for new accounts end after 12 months.']
};
const hostsById = new Map(HOSTS_DATABASE.map((host) => [host.id, host]));
const maxCompare = 4;
let view;
let stack;
let workload;
let selected;
let returnFocus;

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const textFormat = (value) => escape(value)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/`([^`]+)`/g, '<code>$1</code>');
const track = (name, params) => window.trackEvent?.(name, params);

function recommendedRank(host, context = workload) {
  const order = workloadOrder[context] || featured;
  const index = order.indexOf(host.id);
  return index === -1 ? order.length + Number(!host.recommended) : index;
}
const sorters = {
  recommended: (a, b) => recommendedRank(a) - recommendedRank(b),
  name: (a, b) => a.name.localeCompare(b.name),
  ram: (a, b) => b.ramValue - a.ramValue,
  coldstart: (a, b) => (a.coldStartSec ?? Infinity) - (b.coldStartSec ?? Infinity) || 0,
  nocard: (a, b) => Number(a.cardRequired !== false) - Number(b.cardRequired !== false)
};

function updateUrl(push = false) {
  const params = new URLSearchParams();
  if (stack !== 'all') params.set('lang', stack);
  if (workload) params.set('workload', workload);
  if (view === 'quiz' && matchFramework) params.set('framework', matchFramework);
  if (view === 'quiz' && matchPreset) params.set('stack', matchPreset);
  if ($('search').value.trim()) params.set('q', $('search').value.trim());
  filterNames.filter((id) => $(id).checked).forEach((id) => params.set(id, '1'));
  if ($('sort').value !== 'recommended') params.set('sort', $('sort').value);
  if (selected.length) params.set('compare', selected.join(','));
  const fragment = '#' + view + (params.size ? '?' + params : '');
  if (location.hash !== fragment) history[push ? 'pushState' : 'replaceState'](null, '', fragment);
}

function restoreUrl() {
  if ($('dialog').open) $('dialog').close();
  const [route, query] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  view = ['matrix', 'quiz'].includes(route) ? route : 'explore';
  const project = params.get('workload');
  workload = Object.hasOwn(workloadHosts, project) ? project : '';
  const lang = params.get('lang');
  stack = CATEGORIES.some((category) => category.id === lang) ? lang : 'all';
  $('search').value = params.get('q') || '';
  const sort = params.get('sort');
  $('sort').value = sort === 'ram-high' ? 'ram' : Object.hasOwn(sorters, sort) ? sort : 'recommended';
  filterNames.forEach((id) => { $(id).checked = params.get(id) === '1'; });
  selected = [...new Set((params.get('compare') || '').split(','))].filter((id) => hostsById.has(id)).slice(0, maxCompare);
  if (view === 'quiz') {
    const preset = params.get('stack');
    if (params.get('framework') === 'fastapi') {
      if (matchFramework !== 'fastapi') prefillMatch('Python', 'fastapi');
    } else if (preset !== 'all' && CATEGORIES.some(({ id }) => id === preset)) {
      if (matchPreset !== preset) prefillMatch(preset);
    } else if (matchFramework || matchPreset) {
      resetMatch();
      renderMatchStep();
    }
  }
  render();
}

function navigate(next, scroll = true) {
  view = next;
  updateUrl(true);
  render();
  if (scroll) {
    if (view === 'matrix') $('directory').scrollIntoView();
    else window.scrollTo(0, 0);
  }
}

function visibleHosts() {
  const query = $('search').value.trim().toLowerCase();
  return HOSTS_DATABASE.filter((host) =>
    (!workload || workloadHosts[workload](host)) &&
    (stack === 'all' || host.languages.includes(stack)) &&
    filterNames.every((id) => !$(id).checked || filterRules[id][1](host)) &&
    [host.name, host.tagline, host.id, host.plan?.allowance, searchAliases[host.id], ...host.languages, ...host.frameworks].join(' ').toLowerCase().includes(query)
  ).sort(sorters[$('sort').value]);
}

function compareButton(host) {
  return '<button type="button" class="button compare-button" data-compare="' + escape(host.id) + '"></button>';
}

const cardRequirement = (host) => host.cardRequired === null ? 'Verification may require payment method' : host.cardRequired ? 'Card required' : 'No card';
const planAllowance = (host) => host.plan?.allowance || 'See provider limits';
const planOverage = (host) => host.plan?.overage || 'Check provider terms';
const tradeoff = (host) => host.plan?.tradeoff || host.drawbacks[0] || 'See provider terms';
const reviewedAt = (host) => host.plan?.checkedAt || host.verifiedAt;

function workloadPlan(host, project) {
  const context = project === 'static' || (!project && stack === 'Static') ? 'static' : project;
  if (context === 'static') {
    if (host.id === 'cloudflare-pages') return {
      allowance: 'Pages: 500 builds per month',
      tradeoff: 'Static assets are served separately from the Workers request quota.',
      overage: 'Further builds are blocked until the monthly allowance resets.'
    };
    if (host.id === 'render') return {
      allowance: 'Free static sites with custom domains',
      tradeoff: 'Static sites use the workspace’s outbound bandwidth and build minutes.',
      overage: 'Check the workspace’s bandwidth and build limits. Web instance hours apply to web services.'
    };
    if (host.id === 'azure') return {
      allowance: 'Static Web Apps Free: 100 GB bandwidth per subscription',
      tradeoff: 'Each app deployment is limited to 0.25 GB.',
      overage: 'The Free plan has a bandwidth quota. Check the Static Web Apps pricing page for upgrade options.'
    };
  }
  if ((context === 'api' || context === 'container') && host.id === 'cloudflare-pages') return {
    allowance: 'Workers Free: 100,000 requests per day',
    tradeoff: 'Workers use an edge runtime. A conventional web server needs adaptation.',
    overage: 'Requests above the free daily quota fail until it resets.'
  };
  return { allowance: planAllowance(host), tradeoff: tradeoff(host), overage: planOverage(host) };
}


function card(host) {
  const [category, symbol, color] = providerLabels[host.id] || ['Hosting', host.name[0], ''];
  const plan = workloadPlan(host, workload);
  return `<article class="card">
    <div class="card-head">
      <div class="provider-icon ${color}" aria-hidden="true">${escape(symbol)}</div>
      <div><h3>${escape(host.name)}</h3><p>${escape(category)}</p></div>
    </div>
    <div class="tags"><span>${escape(host.plan?.kind || 'Free offering')}</span><span class="badge ${host.cardRequired !== false ? 'warn' : ''}">${escape(cardRequirement(host))}</span></div>
    <div class="plan-summary"><strong>${escape(plan.allowance)}</strong><p>${escape(plan.tradeoff)}</p>
      <p><b>At the limit.</b> ${escape(plan.overage)}</p></div>
    <div class="card-source">${sourceLink(host)} <span>${reviewedAt(host) ? 'Limits checked ' + escape(reviewedAt(host)) : 'Verification pending'}</span></div>
    <div class="card-actions"><button type="button" class="button" data-detail="${escape(host.id)}">View details<span class="sr-only"> for ${escape(host.name)}</span></button>${compareButton(host)}</div>
  </article>`;
}

const compareFields = [
  ['Free offering', (host) => host.plan?.kind || 'Free offering'],
  ['Included usage', planAllowance],
  ['At the limit', planOverage],
  ['Signup', cardRequirement],
  ['Idle behavior', (host) => host.sleep],
  ['Database', (host) => host.database]
];

function sourceLink(host) {
  return '<a href="' + escape(host.plan?.url || host.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Official limits<span class="sr-only"> for ' + escape(host.name) + '</span></a>';
}

function comparisonValue(host, label, value) {
  const text = escape(value);
  if (label === 'Signup') {
    const tone = host.cardRequired === false ? 'positive' : 'caution';
    return `<span class="comparison-status ${tone}">${text}</span>`;
  }
  if (label === 'Free offering') return `<span class="comparison-status">${text}</span>`;
  if (label === 'Included usage') return `<strong>${text}</strong>`;
  return text;
}

function directoryTable(hosts) {
  return `<div class="table-wrap matrix-table" tabindex="0" role="region" aria-label="Hosting comparison"><table>
    <thead><tr><th scope="col">Platform</th>${compareFields.map(([label]) => '<th scope="col">' + label + '</th>').join('')}<th scope="col">Shortlist</th></tr></thead>
    <tbody>${hosts.map((host) => `<tr><th scope="row"><button type="button" class="text-button" data-detail="${escape(host.id)}">${escape(host.name)}</button><span class="comparison-provider-type">${escape(providerLabels[host.id]?.[0] || 'Hosting')}</span></th>
      ${compareFields.map(([label, value]) => '<td>' + comparisonValue(host, label, value(host)) + '</td>').join('')}<td>${compareButton(host)}</td></tr>`).join('')}</tbody>
  </table></div>`;
}

function render() {
  $('finder').hidden = view !== 'quiz';
  $('directory').hidden = view === 'quiz';
  $('hero').hidden = view !== 'explore';
  document.querySelectorAll('[data-view]').forEach((link) => {
    if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('.view-switch button').forEach((button) => button.setAttribute('aria-pressed', button.dataset.action === view));
  document.querySelectorAll('[data-stack]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.stack === stack));
  document.querySelectorAll('[data-workload]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.workload === workload));
  const hosts = visibleHosts();
  $('result-count').textContent = 'Showing ' + hosts.length + ' of ' + HOSTS_DATABASE.length + ' platforms';
  const filtered = workload || stack !== 'all' || Boolean($('search').value) || filterNames.some((id) => $(id).checked) || $('sort').value !== 'recommended';
  document.querySelector('[data-action="reset"]').hidden = !filtered;
  if (!hosts.length) {
    $('results').innerHTML = '<div class="empty"><h3>No matching platforms</h3><p>Try another stack or remove a filter.</p><button type="button" class="button" data-action="reset">Reset filters</button></div>';
  } else {
    $('results').innerHTML = view === 'matrix' ? directoryTable(hosts) : '<div class="card-grid">' + hosts.map(card).join('') + '</div>';
  }
  renderShortlist();
}

function renderShortlist() {
  document.querySelectorAll('[data-compare]').forEach((button) => {
    const host = hostsById.get(button.dataset.compare);
    const active = selected.includes(host.id);
    button.setAttribute('aria-pressed', active);
    button.setAttribute('aria-label', (active ? 'Remove ' : 'Add ') + host.name + (active ? ' from comparison' : ' to comparison'));
    button.title = button.getAttribute('aria-label');
    button.innerHTML = icon(active ? 'check' : 'plus') + (active ? 'Added' : 'Add to compare');
  });
  const tray = $('compare-tray');
  tray.hidden = !selected.length;
  tray.innerHTML = `<div class="tray-row"><strong>${selected.length} of ${maxCompare} shortlisted</strong><div>
    <button class="button" type="button" data-action="clear">Clear</button>
    <button class="button primary" type="button" data-action="compare" ${selected.length < 2 ? 'disabled' : ''}>Compare selected</button></div></div>
    <div class="tray-chips">${selected.map((id) => '<button type="button" class="button" data-remove="' + escape(id) + '" aria-label="Remove ' + escape(hostsById.get(id).name) + '">' + escape(hostsById.get(id).name) + ' ×</button>').join('')}</div>`;
}

function toggleShortlist(id) {
  if (selected.includes(id)) selected = selected.filter((item) => item !== id);
  else {
    if (selected.length === maxCompare) {
      $('status').textContent = 'Remove a platform before adding another.';
      $('compare-tray').querySelector('strong').textContent = 'Shortlist is full (4 platforms)';
      return;
    }
    selected.push(id);
    track('compare_add', { host_id: id });
  }
  updateUrl();
  renderShortlist();
}

function showDialog(title, content) {
  returnFocus = document.activeElement;
  $('dialog-title').textContent = title;
  $('dialog-content').innerHTML = content;
  $('dialog').showModal();
}

function showDetails(host, openGuide = false) {
  const specs = [...compareFields, ['Memory', (item) => item.ram], ['Stacks', (item) => item.languages.join(', ')]];
  showDialog(host.name, `
    <p>${escape(host.tagline)}</p>
    <dl class="specs">${specs.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + escape(value(host)) + '</dd></div>').join('')}</dl>
    ${host.plan?.services ? `<div class="service-limits"><h3>Service limits</h3><dl>${host.plan.services.map(({ name, limit, url }) => `<div><dt><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(name)}</a></dt><dd>${escape(limit)}</dd></div>`).join('')}</dl></div>` : ''}
    <div><h3>Plan trade-offs</h3><ul>${host.drawbacks.map((item) => '<li>' + escape(item) + '</li>').join('')}</ul>
      <p>${sourceLink(host)} · ${reviewedAt(host) ? 'Limits checked ' + escape(reviewedAt(host)) : 'Verification pending'}</p></div>
    <details ${openGuide ? 'open' : ''}><summary>Deployment guide</summary><ol>${host.guide.steps.map((step) => '<li>' + textFormat(step.text) + (step.code ? '<pre><code>' + escape(step.code) + '</code></pre>' : '') + '</li>').join('')}</ol></details>
    <a class="button primary" data-visit="${escape(host.id)}" href="${escape(host.affiliateUrl || host.url)}" target="_blank" rel="${host.affiliateUrl ? 'sponsored ' : ''}noopener noreferrer">Visit provider</a>`);
}

function showComparison() {
  const hosts = selected.map((id) => hostsById.get(id));
  const rows = [...compareFields, ['Stacks', (host) => host.languages.join(', ')], ['Trade-offs', tradeoff]];
  const body = rows.map(([label, value]) => {
    const values = hosts.map(value);
    const differs = new Set(values).size > 1;
    return '<tr class="' + (differs ? 'different' : 'same') + '"><th scope="row">' + label + (differs ? '<span class="comparison-diff">Varies</span>' : '') + '</th>' +
      values.map((item, index) => '<td>' + comparisonValue(hosts[index], label, item) + '</td>').join('') + '</tr>';
  }).join('');
  showDialog('Compare shortlisted platforms', `
    <div class="comparison-toolbar">
      <label class="difference-toggle"><input type="checkbox" id="differences"> Show differences only</label>
      <button class="button" type="button" data-action="share">Copy comparison link</button>
    </div>
    <div class="table-wrap shortlist-table" tabindex="0" role="region" aria-label="Shortlisted platforms"><table><thead><tr><th scope="col">Feature</th>${hosts.map((host) => '<th scope="col">' + escape(host.name) + '<span class="comparison-provider-type">' + escape(providerLabels[host.id]?.[0] || 'Hosting') + '</span></th>').join('')}</tr></thead>
    <tbody>${body}
    <tr><th scope="row">Sources</th>${hosts.map((host) => '<td>' + sourceLink(host) + '</td>').join('')}</tr></tbody></table></div>
    <p id="share-status" role="status"></p>`);
}

function resetFilters() {
  workload = '';
  stack = 'all';
  $('search').value = '';
  $('sort').value = 'recommended';
  filterNames.forEach((id) => { $(id).checked = false; });
}

function redraw() {
  updateUrl();
  render();
}

document.querySelectorAll('[data-icon]').forEach((element) => { element.innerHTML = icon(element.dataset.icon); });
$('stacks').innerHTML = CATEGORIES.map(({ id }) => '<button type="button" data-stack="' + escape(id) + '">' + escape(id === 'all' ? 'All stacks' : id === 'Static' ? 'Static sites' : id) + '</button>').join('');
$('search').addEventListener('input', redraw);
$('search').addEventListener('change', () => {
  if ($('search').value.trim() && !visibleHosts().length) {
    track('search_no_results', { stack, workload: workload || 'all', filters: filterNames.filter((id) => $(id).checked).join(',') });
  }
});
['sort', ...filterNames].forEach((id) => $(id).addEventListener('change', redraw));
$('dialog').addEventListener('close', () => returnFocus?.focus());

$('match-stack').innerHTML = '<option value="all">Any language</option>' + CATEGORIES
  .filter(({ id }) => !['all', 'Static', 'Docker'].includes(id))
  .map(({ id }) => '<option value="' + escape(id) + '">' + escape(id) + '</option>').join('');
const matchForm = $('match-form');
let matchStep = 'workload';
let matchFramework = '';
let matchPreset = '';

function resetMatch() {
  matchForm.reset();
  $('match-stack').value = 'all';
  $('match-tech').value = '';
  matchFramework = '';
  matchPreset = '';
  matchStep = 'workload';
  matchForm.hidden = false;
  $('match-results').hidden = true;
}

function prefillMatch(language, framework = '') {
  resetMatch();
  matchForm.elements.project.value = { Static: 'static', Docker: 'container' }[language] || 'api';
  $('match-stack').value = matchForm.elements.project.value === 'api' ? language : 'all';
  matchFramework = framework;
  matchPreset = framework ? '' : language;
  matchStep = 'requirements';
  renderMatchStep();
  if (framework === 'fastapi') {
    $('match-tech').value = 'FastAPI';
    renderMatchStep();
  }
}

function clearMatchPreset() {
  if (!matchFramework && !matchPreset) return;
  matchFramework = '';
  matchPreset = '';
  updateUrl();
}

function matchSteps() {
  return ['api', 'worker'].includes(matchForm.elements.project.value)
    ? ['workload', 'stack', 'requirements']
    : ['workload', 'requirements'];
}

function updateFrameworkOptions(needsStack) {
  const field = $('match-tech');
  const frameworks = frameworksByStack[$('match-stack').value] || [];
  const value = field.value;
  field.innerHTML = '<option value="">Any framework</option>' + frameworks
    .map((name) => '<option value="' + escape(name) + '">' + escape(name) + '</option>').join('');
  field.value = frameworks.includes(value) ? value : '';
  field.disabled = !needsStack || !frameworks.length;
}

function renderMatchStep(focus = false) {
  const steps = matchSteps();
  const index = steps.indexOf(matchStep);
  const needsStack = steps.includes('stack');
  const worker = matchForm.elements.project.value === 'worker';
  $('wizard-progress-label').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
  $('wizard-progress').max = steps.length;
  $('wizard-progress').value = index + 1;
  $('wizard-back').hidden = index === 0;
  updateFrameworkOptions(needsStack);
  const selectedLanguage = needsStack && $('match-stack').value !== 'all' ? $('match-stack').value : '';
  const context = [selectedLanguage || matchPreset, $('match-tech').disabled ? '' : $('match-tech').value].filter(Boolean).join(' · ');
  $('match-framework').textContent = context ? 'Selected stack: ' + context : '';
  $('match-framework').hidden = !context;
  $('wizard-next').textContent = matchStep === 'requirements' ? 'Show recommendations' : 'Continue';
  $('match-stack').disabled = !needsStack;
  $('match-nosleep').hidden = worker;
  matchForm.elements.nosleep.disabled = worker;
  matchForm.querySelectorAll('[data-match-step]').forEach((step) => {
    step.hidden = step.dataset.matchStep !== matchStep;
    if (focus && !step.hidden) step.querySelector('legend').focus({ preventScroll: true });
  });
}

matchForm.addEventListener('change', (event) => {
  if (event.target.name !== 'project' && !['match-stack', 'match-tech'].includes(event.target.id)) return;
  clearMatchPreset();
  if (event.target.name === 'project') {
    $('match-stack').value = 'all';
    $('match-tech').value = '';
  }
  if (matchForm.elements.project.value === 'api' && $('match-stack').value === 'Python' && $('match-tech').value === 'FastAPI') {
    matchFramework = 'fastapi';
    updateUrl();
  }
  renderMatchStep();
});
$('wizard-back').addEventListener('click', () => {
  const steps = matchSteps();
  matchStep = steps[steps.indexOf(matchStep) - 1];
  renderMatchStep(true);
});
$('match-results').addEventListener('click', (event) => {
  const action = event.target.closest('[data-wizard]')?.dataset.wizard;
  if (!action) return;
  if (action === 'restart') {
    resetMatch();
    updateUrl();
  }
  $('match-results').hidden = true;
  matchForm.hidden = false;
  renderMatchStep(true);
});
renderMatchStep();

function matchReason(host, project, lang, tech) {
  if (matchFramework === 'fastapi') return fastapiHosts[host.id][0];
  if (project === 'worker') return workerOptions[host.id][0];
  if (tech) return 'Lists ' + tech + ' support for ' + lang + '. ' + host.tagline;
  if (project === 'container') return 'Supports deploying a Docker container.';
  if (project === 'static') return 'Can publish a static site or portfolio.';
  return lang === 'all' ? host.tagline : 'Supports ' + lang + ' for this workload. ' + host.tagline;
}

function matchTradeoff(host, project) {
  return project === 'worker' ? workerOptions[host.id][1] : workloadPlan(host, project).tradeoff;
}

matchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const steps = matchSteps();
  if (matchStep !== 'requirements') {
    matchStep = steps[steps.indexOf(matchStep) + 1];
    renderMatchStep(true);
    return;
  }
  const project = matchForm.elements.project.value;
  const lang = steps.includes('stack') ? $('match-stack').value : 'all';
  const tech = $('match-tech').disabled ? '' : $('match-tech').value;
  const preferences = new FormData(event.currentTarget);
  const rules = filterNames.filter((id) => preferences.has(id));
  const candidates = matchFramework === 'fastapi' ? fastapiOrder.map((id) => hostsById.get(id)) : HOSTS_DATABASE.filter((host) => workloadHosts[project](host));
  const rank = (host) => matchFramework === 'fastapi' ? fastapiOrder.indexOf(host.id) : recommendedRank(host, project);
  const options = candidates.map((host) => {
    const blockers = rules.filter((id) => !(id === 'nosleep' && project === 'worker') && !filterRules[id][1](host))
      .map((id) => filterRules[id][0]);
    if (lang !== 'all' && !host.languages.includes(lang)) blockers.unshift(lang + ' support');
    if (tech && matchFramework !== 'fastapi' &&
        !host.frameworks.some((name) => (frameworkAliases[name] || name) === tech)) blockers.unshift('Listed ' + tech + ' support');
    return { host, blockers };
  }).sort((a, b) => a.blockers.length - b.blockers.length ||
    rank(a.host) - rank(b.host));
  const matches = options.filter(({ blockers }) => blockers.length === 0);
  const shown = (matches.length ? matches : options).slice(0, 3);
  const results = $('match-results');
  matchForm.hidden = true;
  results.hidden = false;
  results.innerHTML = `<div class="match-results-heading"><h2 id="match-title" tabindex="-1">${matches.length ? 'Recommended platforms' : 'No exact match'}</h2>
    <div class="wizard-actions"><button type="button" class="button" data-wizard="edit">Edit requirements</button>
    <button type="button" class="text-button" data-wizard="restart">Start over</button></div></div>
    <p>${matches.length && matchFramework === 'fastapi' ? 'FastAPI · Python' : matches.length ? escape(workloadLabels[project]) + (lang !== 'all' ? ' · ' + escape(lang) : '') + (tech ? ' · ' + escape(tech) : '') : 'These options come closest. Review the unmet requirements before choosing.'}</p>
    <div class="match-list">${shown.map(({ host, blockers }) => `<article class="card">
      <h3>${escape(host.name)}</h3>
      <p><strong>${blockers.length ? 'Unmet requirements.' : 'Why it fits.'}</strong> ${escape(blockers.length ? blockers.join(', ') : matchReason(host, project, lang, tech))}</p>
      <p><strong>Trade-off.</strong> ${escape(matchTradeoff(host, project))}</p>
      ${matchFramework === 'fastapi' ? `<a href="${escape(fastapiHosts[host.id][1])}" data-provider-guide="${escape(host.id)}" data-guide-surface="matcher" target="_blank" rel="noopener noreferrer">Open ${escape(host.name)}’s FastAPI deployment guide</a>` : `<button class="text-button match-guide" type="button" data-guide="${escape(host.id)}">Open ${escape(host.name)} deployment guide</button>`}
      <div class="card-actions"><button class="button" type="button" data-detail="${escape(host.id)}">View details<span class="sr-only"> for ${escape(host.name)}</span></button>${compareButton(host)}</div>
    </article>`).join('')}</div>`;
  renderShortlist();
  track('quiz_complete', { stack: lang, workload: project, matches: matches.length, ...(tech ? { framework: tech.toLowerCase() } : {}) });
  $('match-title').focus({ preventScroll: true });
  results.scrollIntoView({ block: 'start' });
});

$('dialog').addEventListener('change', (event) => {
  if (event.target.id === 'differences') {
    $('dialog-content').querySelectorAll('.same').forEach((row) => { row.hidden = event.target.checked; });
  }
});

async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    $('share-status').textContent = 'Comparison link copied.';
  } catch {
    const field = document.createElement('input');
    field.value = location.href;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Comparison link');
    $('share-status').replaceChildren(field);
    field.select();
  }
}

document.addEventListener('click', (event) => {
  const control = event.target.closest('button, a');
  if (!control) return;
  const { view: route, action, stack: lang, detail, compare, remove, visit } = control.dataset;
  if ((route || control.getAttribute('href') === '#quiz') &&
      (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  if (route || control.getAttribute('href') === '#quiz') {
    event.preventDefault();
    navigate(route || 'quiz');
    if (view === 'quiz') {
      const heading = $('match-results').hidden ? $('finder-title') : $('match-title');
      heading.focus({ preventScroll: true });
    }
  } else if (control.getAttribute('href') === '#directory') {
    event.preventDefault();
    $('directory').scrollIntoView();
    $('search').focus({ preventScroll: true });
  } else if (control.dataset.workload) {
    const next = control.dataset.workload;
    workload = workload === next ? '' : next;
    stack = 'all';
    redraw();
  } else if (lang) {
    stack = lang;
    redraw();
  } else if (control.dataset.guide) showDetails(hostsById.get(control.dataset.guide), true);
  else if (detail) showDetails(hostsById.get(detail));
  else if (compare || remove) {
    toggleShortlist(compare || remove);
    if (remove) {
      const target = $('compare-tray').querySelector('[data-remove]') || document.querySelector('[data-compare="' + remove + '"]') || $('search');
      target.focus();
    }
  } else if (visit) track('host_click', { host_id: visit, location: view === 'quiz' ? 'matcher' : 'details', ...(view === 'quiz' && matchFramework ? { framework: matchFramework } : {}), elapsed_seconds: Math.round(performance.now() / 1000) });
  else if (action === 'explore' || action === 'matrix') navigate(action, false);
  else if (action === 'reset') {
    resetFilters();
    redraw();
    $('search').focus();
  } else if (action === 'clear') {
    selected = [];
    updateUrl();
    renderShortlist();
    (view === 'quiz' ? ($('match-results').hidden ? $('wizard-next') : $('match-title')) : $('search')).focus();
  } else if (action === 'compare') showComparison();
  else if (action === 'share') void copyLink();
});

window.addEventListener('popstate', restoreUrl);
window.addEventListener('hashchange', () => {
  restoreUrl();
});
restoreUrl();
