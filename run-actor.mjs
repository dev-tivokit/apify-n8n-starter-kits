#!/usr/bin/env node
// Zero-dependency runner for TivoKit's public Apify Actors.
// Usage: APIFY_TOKEN=... node run-actor.mjs <actor> '<json-input>' [--timeout 120]
// Actor pages: https://apify.com/tivokit

const ACTORS = {
  'ats-jobs-scraper': 'tivokit~ats-jobs-scraper',
  'sitemap-llms-txt-extractor': 'tivokit~sitemap-llms-txt-extractor',
  'security-questionnaire-prep': 'tivokit~security-questionnaire-prep',
  'hackernews-buying-intent-scraper': 'tivokit~hackernews-buying-intent-scraper',
};

const args = process.argv.slice(2);
const usage = () => {
  console.log('Usage: APIFY_TOKEN=... node run-actor.mjs <actor> <json-input> [--timeout 120]');
  console.log('');
  console.log('Actors:');
  for (const k of Object.keys(ACTORS)) console.log(`  ${k}  ->  https://apify.com/${ACTORS[k].replace('~', '/')}`);
  console.log('');
  console.log('Example:');
  console.log(`  node run-actor.mjs ats-jobs-scraper '{"companies":["greenhouse:stripe","ashby:linear"],"keywords":["security"]}'`);
};

if (args.includes('--help') || args.includes('-h') || args.length < 2) {
  usage();
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const actorKey = args[0];
const actorId = ACTORS[actorKey];
if (!actorId) {
  console.error(`Unknown actor "${actorKey}". Known: ${Object.keys(ACTORS).join(', ')}`);
  process.exit(1);
}

let input;
try {
  input = JSON.parse(args[1]);
} catch (e) {
  console.error('Input must be valid JSON: ' + e.message);
  process.exit(1);
}

let timeout = 120;
const ti = args.indexOf('--timeout');
if (ti !== -1 && args[ti + 1]) {
  const n = Number(args[ti + 1]);
  if (Number.isFinite(n) && n > 0) timeout = Math.min(n, 300);
}

const token = process.env.APIFY_TOKEN;
if (!token) {
  console.error('Missing APIFY_TOKEN env var (Apify Console -> Settings -> API & Integrations -> API tokens).');
  process.exit(1);
}

const url = new URL(`https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items`);
url.searchParams.set('token', token);
url.searchParams.set('timeout', String(timeout));

let res;
try {
  res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout((timeout + 15) * 1000),
  });
} catch (e) {
  console.error('Request failed: ' + (e && e.message ? e.message : e));
  process.exit(1);
}

const text = await res.text();
if (!res.ok) {
  console.error(`Apify HTTP ${res.status}: ${text.slice(0, 500)}`);
  process.exit(1);
}

let items;
try {
  items = JSON.parse(text);
} catch {
  console.error('Non-JSON response: ' + text.slice(0, 300));
  process.exit(1);
}

console.error(`OK ${actorId}: ${Array.isArray(items) ? items.length : 1} dataset item(s)`);
console.log(JSON.stringify(items, null, 2));
