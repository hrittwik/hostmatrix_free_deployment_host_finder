// Reports hosts whose data is unverified or older than MAX_AGE_DAYS.
// Usage: node scripts/check-freshness.mjs [--strict]
// Without --strict it only reports (exit 0). With --strict it exits 1 on any problem.
import { readFileSync } from 'node:fs';

const MAX_AGE_DAYS = 90;
const strict = process.argv.includes('--strict');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const blocks = [...html.matchAll(/\bid: "([^"]+)",\s*\n\s*name: "[^"]+"[\s\S]*?(?=\n\s*\{\s*\n\s*id: "|\n\s*\];)/g)];
const problems = [];
let checked = 0;

for (const [block, id] of blocks) {
  checked++;
  const source = block.match(/sourceUrl: "([^"]+)"/)?.[1];
  const verified = block.match(/verifiedAt: (null|"(\d{4}-\d{2}-\d{2})")/);
  if (!source) problems.push(`${id}: missing sourceUrl`);
  if (!verified) { problems.push(`${id}: missing verifiedAt`); continue; }
  const date = verified[2];
  if (!date) { problems.push(`${id}: never verified`); continue; }
  const age = Math.floor((Date.now() - Date.parse(date + 'T00:00:00Z')) / 86400000);
  if (Number.isNaN(age) || age < 0) problems.push(`${id}: invalid verifiedAt "${date}"`);
  else if (age > MAX_AGE_DAYS) problems.push(`${id}: verified ${age} days ago (limit ${MAX_AGE_DAYS})`);
}

if (checked === 0) { console.error('No host records found - parser out of date?'); process.exit(2); }
console.log(`Checked ${checked} hosts.`);
if (problems.length) {
  console.log(`\n${problems.length} freshness problem(s):\n - ` + problems.join('\n - '));
  process.exit(strict ? 1 : 0);
}
console.log('All hosts are fresh.');
