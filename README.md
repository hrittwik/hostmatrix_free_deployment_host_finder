# HostMatrix

HostMatrix is a static directory for discovering and comparing free hosting platforms. It is a single-page HTML app built with vanilla JavaScript and Tailwind CSS, with Font Awesome icons and Google Fonts loaded from CDNs.

## Run locally

Open `index.html` in a browser, or serve this directory with a local static server:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy to Vercel

This project has no build step or backend. The project root is the directory containing `index.html`.

1. Push this repository to GitHub.
2. In Vercel, choose **Add New Project** and import the GitHub repository.
3. Use the project root as the Root Directory and select **Other** as the Framework Preset.
4. Leave the Build Command and Output Directory unset, then deploy.

## Custom domain: hostmatrix.bunon.xyz

1. In Vercel, open the project → **Settings → Domains** → add `hostmatrix.bunon.xyz`.
2. Vercel shows a DNS record to create. At the DNS provider for `bunon.xyz`, add it:

   | Type  | Name / Host  | Value                                              |
   |-------|--------------|----------------------------------------------------|
   | CNAME | `hostmatrix` | the target Vercel shows (e.g. `cname.vercel-dns.com`) |

   On Cloudflare DNS, set the record to **DNS only** (grey cloud) so Vercel can issue the SSL certificate.
3. Wait for Vercel to show the domain as **Valid Configuration** and the certificate as issued.

## Google Analytics 4 and Google Ads

All Google tag IDs live in one file, [analytics.js](analytics.js). It sets Consent Mode v2 defaults (denied in the EEA/UK/CH until the Google CMP records a choice), loads the tag only for IDs you filled in, and exposes `trackEvent()`.

**GA4**
1. In [Google Analytics](https://analytics.google.com): Admin → Create → Property, then Data streams → Web → `https://hostmatrix.bunon.xyz`.
2. Copy the Measurement ID (`G-…`) into `GA_ID` in `analytics.js`. Deploy, then check Reports → Realtime while you browse the site.
3. Admin → Events: mark `host_click` (and optionally `quiz_complete`) as a **key event**. Admin → Custom definitions: register `host_id` and `view_name` as event-scoped dimensions.
4. Link Search Console (Admin → Product links) to see search queries next to behaviour.

**Google Ads** (paid campaigns that send visitors here; separate from AdSense, which shows ads on your site)
1. Create an account at [ads.google.com](https://ads.google.com) and link it to the GA4 property (Admin → Product links → Google Ads).
2. Goals → Conversions → New conversion action → Website → enter the site, choose *Manually set up* → *Use Google tag*. Copy the conversion ID (`AW-…`) into `ADS_ID`, and the `AW-…/label` into `ADS_CONVERSIONS.host_click`. (Alternative: import the GA4 `host_click` key event as the conversion and leave the labels empty.)
3. Create a Search campaign targeting queries like "free python hosting" and "free hosting no credit card", landing on the matching `/free-<stack>-hosting` page. Keep ad copy consistent with the page, and expect low CPC but low margins: AdSense/affiliate revenue per visit must exceed the click cost.
4. Remarketing audiences are populated automatically from the `ADS_ID` config once consent is granted; the privacy page already covers this.

Custom events sent by the app:

| Event           | When                                         | Params                         |
|-----------------|----------------------------------------------|--------------------------------|
| `view_change`   | Switching between Explore / Matrix / Wizard  | `view_name`                    |
| `search`        | Typing in the directory search (debounced)   | `search_term`                  |
| `open_guide`    | Opening a provider's setup guide             | `host_id`                      |
| `host_click`    | Clicking through to a provider               | `host_id`, `location`          |
| `quiz_complete` | Finishing the wizard                         | `host_id`, wizard answers      |
| `compare_add` / `compare_open` / `preset_apply` | Compare tray and presets | `host_id`, `count`, `preset` |

## Google AdSense

AdSense does not accept a subdomain as its own site, so the account is set up for the root domain `bunon.xyz` and ads then serve on `hostmatrix.bunon.xyz`.

1. Sign up at [AdSense](https://adsense.google.com) and copy your publisher ID (`ca-pub-…`).
2. Replace every `ca-pub-0000000000000000` in `index.html`, `privacy.html` and `scripts/build-stack-pages.mjs` (then re-run it), and set `adsenseClient` in `SITE_CONFIG` in `index.html`.
3. In `ads.txt`, replace `pub-0000000000000000` with your ID (keep it without the `ca-` prefix).
4. **Serve `ads.txt` from the root domain.** Ad buyers only read `https://bunon.xyz/ads.txt`, not the subdomain's copy. Either:
   - If nothing is hosted at `bunon.xyz`: add `bunon.xyz` as a second domain on this Vercel project (an `A` record for `@` to the IP Vercel shows). `vercel.json` serves `ads.txt` there and redirects every other path to `hostmatrix.bunon.xyz`.
   - If `bunon.xyz` already hosts another site: put the same `ads.txt` line in that site's root.
5. In AdSense → **Sites**, add `bunon.xyz`. Verification uses the `google-adsense-account` meta tag already in the page. Then request a review. Approval can take from a few days to a few weeks.
6. In AdSense → **Privacy & messaging**, create and publish a **European regulations** consent message. Google requires a certified consent tool to serve ads in the EEA, UK and Switzerland, and the page's Consent Mode defaults already wait for it.
7. After approval, either turn on **Auto ads** for the site or create three **Display** ad units (Ads → By ad unit) and paste their slot IDs into `SITE_CONFIG.adSlots` (`explore`, `matrix`, `quiz`). Slots left empty stay hidden.

## Affiliate links

Add an `affiliateUrl` to any entry in `HOSTS_DATABASE` to use a referral link instead of `url`. Those links get `rel="sponsored"` automatically, and the footer and privacy page already include an affiliate disclosure.

## SEO and AEO (answer-engine optimisation)

- Every page has a title, meta description, canonical URL, Open Graph/Twitter cards, `robots.txt` and `sitemap.xml`.
- Structured data: `WebSite` + `FAQPage` on the home page; `ItemList`, `BreadcrumbList`, `FAQPage` and `WebPage` (with `dateModified`) on each stack page. The stack-page FAQ is generated from live host data, so answers stay accurate. The home-page FAQ JSON-LD must be kept in sync by hand with the visible FAQ.
- AEO: pages open with a direct, quotable answer, FAQ headings are phrased as real questions, and [llms.txt](llms.txt) summarises the site for AI assistants. Keep facts current (the `verifiedAt` dates) because answer engines favour fresh, specific, sourced data.
- Add the site in [Google Search Console](https://search.google.com/search-console) (a **Domain** property for `bunon.xyz` verified by DNS TXT covers all subdomains), submit `https://hostmatrix.bunon.xyz/sitemap.xml`, and use URL Inspection → Request indexing on the stack pages. Also add it to [Bing Webmaster Tools](https://www.bing.com/webmasters) (this feeds Bing, DuckDuckGo and several AI assistants).
- Check markup with the [Rich Results Test](https://search.google.com/test/rich-results).
- Rankings come from content: add pages for long-tail queries (e.g. "free hosting without credit card", "Render vs Koyeb") and get links from relevant communities.

The app loads Tailwind CSS, Font Awesome, and Google Fonts from external CDNs, so those services must be reachable in the visitor's browser.

Hosting plan details in the directory can change; verify current limits and terms with each provider before relying on them.
## Data maintenance

Host data lives in `HOSTS_DATABASE` in `index.html`. Each host has `sourceUrl` (official limits page), `verifiedAt` (`YYYY-MM-DD` of your last manual check) and `limits` (`bandwidth`, `buildMinutes`, `storage`; leave `null` if unknown).

- `node scripts/check-freshness.mjs [--strict]` lists hosts that are unverified or older than 90 days (also runs weekly in GitHub Actions).
- `node scripts/build-stack-pages.mjs` regenerates the per-stack landing pages (`free-<stack>-hosting.html`) and `sitemap.xml`. **Run it and commit the output after editing host data.**
