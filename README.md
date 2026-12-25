# Apify + n8n Starter Kits — zero-proxy B2B signal workflows

Four importable n8n workflows plus a zero-dependency Node 20 CLI, all backed by public Apify Actors. No proxies, no browser automation, no scraping credentials — just an `APIFY_TOKEN`.

| Recipe | Apify Actor | Signal you get |
|---|---|---|
| 01 · ATS Hiring Surge | [tivokit/ats-jobs-scraper](https://apify.com/tivokit/ats-jobs-scraper) | New roles on Greenhouse / Lever / Ashby boards (`jobId`, `title`, `company`, `postedAt`, `applyUrl`) |
| 02 · AI-Readiness Audit | [tivokit/sitemap-llms-txt-extractor](https://apify.com/tivokit/sitemap-llms-txt-extractor) | Sitemap URLs, `llms.txt`, AI-crawler readiness per domain |
| 03 · Vendor Security Posture | [tivokit/security-questionnaire-prep](https://apify.com/tivokit/security-questionnaire-prep) | Trust-center pages, HSTS/CSP headers, SOC 2 / ISO 27001 signals, 0–100 score, gaps |
| 04 · HN Buying-Intent Radar | [tivokit/hackernews-buying-intent-scraper](https://apify.com/tivokit/hackernews-buying-intent-scraper) | Ask HN / “alternative to” threads via the official Algolia HN API |

## Quickstart (n8n)

1. **Workflows → Import from File** → pick any file in `n8n/`.
2. Add the env var `APIFY_TOKEN` (Apify Console → Settings → API & Integrations → API tokens). On self-hosted n8n, export it in the process env; the HTTP nodes read `{{ $env.APIFY_TOKEN }}`.
3. Open the HTTP node and check the actor input body (companies / domains / queries). Adjust to your targets.
4. Run once manually to baseline (the diff nodes store seen IDs in workflow static data), then enable the workflow.

Each workflow is 3 nodes: `scheduleTrigger` → `httpRequest` (Apify **run-sync-get-dataset-items**, one POST, no polling) → `code` (dedupe / flatten / sort), and passes normal n8n items downstream so you can hang Slack, Sheets or webhook nodes off the last node.

## Quickstart (CLI)

```bash
export APIFY_TOKEN=...   # never commit this
node run-actor.mjs ats-jobs-scraper '{"companies":["greenhouse:stripe","ashby:linear"],"keywords":["security"]}'
node run-actor.mjs sitemap-llms-txt-extractor '{"startDomains":["https://docs.apify.com"],"maxUrlsPerDomain":50}'
node run-actor.mjs security-questionnaire-prep '{"domains":["stripe.com","linear.app"]}'
node run-actor.mjs hackernews-buying-intent-scraper '{"queries":["alternative to"],"daysBack":30}'
```

`node run-actor.mjs --help` lists the allow-listed slugs. One file, native `fetch`, no `npm install`.

## Field notes

- `ats-jobs-scraper` input: `companies` (prefix `greenhouse:` / `lever:` / `ashby:`, or a plain slug for auto-detect), `keywords`, `department`, `remoteOnly`, `postedWithinDays`, `maxJobsPerCompany`, `includeDescription`.
- `sitemap-llms-txt-extractor` input: `startDomains`, `maxUrlsPerDomain`, `maxSitemapDepth`, `urlPattern`, `includeSummaryRecord`, `includeUrlRecords`.
- `security-questionnaire-prep` input: `domains` (bare hostnames).
- `hackernews-buying-intent-scraper` input: `queries`, `tag` (`story` / `ask_hn` / `show_hn`), `daysBack`, `minPoints`, `maxItemsPerQuery`.

## Related reading

- [Monitor Greenhouse, Lever & Ashby hiring signals in n8n](https://www.tivokit.com/guides/monitor-greenhouse-lever-ashby-hiring-signals-n8n)
- [Audit sitemaps, llms.txt & GPTBot / ClaudeBot AI-readiness](https://www.tivokit.com/guides/audit-llms-txt-sitemaps-gptbot-claudebot-ai-readiness)
- [Automate SaaS vendor security posture checks](https://www.tivokit.com/guides/automate-saas-vendor-security-posture-questionnaire-prep)
- Free browser-side triage tool: [Security Questionnaire CSV Matcher](https://www.tivokit.com/sites/security-questionnaire-csv-matcher)
- Everything else: [TivoKit start here](https://www.tivokit.com/sites/start-here)

## Notes

- Actor pricing lives on each Store page; check current terms before high-volume runs.
- Nothing here logs in, bypasses a CAPTCHA, or collects personal data — all sources are public JSON/HTML endpoints.
- MIT licensed.

Maintained by [TivoKit](https://www.tivokit.com).
