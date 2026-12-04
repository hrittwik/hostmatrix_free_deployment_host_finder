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

## FastAPI comparison

The FastAPI guide is served at `/deploy/fastapi` on Vercel and at `/deploy/fastapi.html` on Python's local static server. The finder deep link uses `/#quiz?framework=fastapi`. Review the comparison table and the FastAPI deployment links in the finder together when updating provider plans.

For the FastAPI funnel in GA4, use `fastapi_page_view`, `quiz_complete` with `framework=fastapi`, and `host_click` with `framework=fastapi`. The click's `location` distinguishes the comparison from the matcher. Set the GA4 measurement ID in `analytics.js` to collect events and register `framework` and `location` as event-scoped custom dimensions for reporting.

The [sample app and Render walkthrough](examples/fastapi/README.md) are separate from the Vercel static deployment.

The ten generated stack guides use the same comparison layout and open the finder at `/#quiz?stack=<stack>`. Track their visits with `stack_page_view`, finder completions with `quiz_complete`, and outbound provider clicks with `host_click` and `location=stack_page`.


## Search Console, Analytics, and AdSense

- **Search Console** — Verify the production domain in Google Search Console using the verification method it supplies. Submit `https://hostmatrix.bunon.xyz/sitemap.xml`. If the public domain changes, update the canonical metadata, generated sitemap, robots file, and redirects together.
- **Google Analytics 4** — Create a web stream for the production site and set `GA_ID` in `analytics.js` to its `G-…` measurement ID. The tag loads after a visitor allows analytics. Page views use the path without the finder fragment or search terms. In the web stream, disable enhanced measurement for site search and browser-history page changes to avoid collecting finder state or counting extra page views. Verify in GA4 DebugView or Realtime after consenting on the published site.
- **Google AdSense** — Add the production site in AdSense, copy its authorized seller record into `ads.txt`, and request a review. Complete the payment setup and publish Google's European regulations message in **Privacy & messaging**, or configure a Google-certified CMP, before serving ads to visitors covered by that requirement. Once approved, create a responsive display ad unit and set `ADSENSE_CLIENT` to its `ca-pub-…` publisher ID and `ADSENSE_SLOT` to the unit's numeric slot ID in `analytics.js`. One unit can be requested per guide page. Use manual units with Auto ads off if you want to keep ads within these placements.

The AdSense placement appears below the comparison on the FastAPI and generated stack guides. The directory, finder, and privacy page have no placement. Blank IDs keep the integration inactive. GA4 measures use of the site. AdSense reports earned revenue separately.
