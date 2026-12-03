# freedeploy

freedeploy is a static directory for finding free hosting by stack, card requirement, idle behavior, and database availability. Browse cards or a comparison table, shortlist up to four platforms, or use the project matcher for workload-specific recommendations. The cloud free-tier view covers AWS, Google Cloud, Microsoft Azure, and Oracle Cloud.

## Run locally

Serve the repository root with Python, then visit http://localhost:8000.

```bash
python3 -m http.server 8000
```

## Deploy to Vercel

Import this repository or connect it to the existing Vercel project. Use the repository root as the Root Directory. `vercel.json` selects the Other framework preset and serves the static files directly from the root. The site requires no package install, build command, or environment variables.

Vercel serves the guides and privacy page at clean URLs, such as `/free-python-hosting` and `/privacy`. The existing `bunon.xyz` redirect and canonical `hostmatrix.bunon.xyz` URLs assume the current production domain.

## Maintain the directory

- Edit `hosts.js` for provider records and supported stacks. Include an official `sourceUrl`. Use `plan.checkedAt` when checking the pricing summary and `verifiedAt` after reviewing the full record. Add service quotas and source links under `plan.services` for multi-service offerings.
- Run `node scripts/build-stack-pages.mjs` after changing provider records. Commit the generated guides and sitemap with the data changes.
- Run `node scripts/check-freshness.mjs` to report records that have never been checked or are older than 90 days. The scheduled workflow runs the same check in strict mode.

The directory stores filters and shortlist selections in its URL fragment. It stores the color theme locally. When configured in `analytics.js`, provider clicks include elapsed time, matcher submissions include the workload and match count, and zero-result searches report filter context without sending search text. The existing canonical domain is configured in the page metadata, generator, robots file, and Vercel redirects.
