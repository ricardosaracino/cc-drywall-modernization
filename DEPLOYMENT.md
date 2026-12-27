# Cloudflare Pages deployment

Deploy the GitHub project to a Cloudflare Pages preview first. Connect the public domain only after checking the staged site. Keep the existing host and DNS export available until the new site has been verified.

## 1. Stay on Pages Free

Use an account on the Workers Free plan. Leave billing upgrades, R2, paid image processing and external email delivery disabled. Start with the assigned `.pages.dev` address. The site serves the photos as static files and opens the visitor's email app for quotes and trade inquiries. The default configuration does not require a payment method or a storage bucket. Check [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and [Functions usage](https://developers.cloudflare.com/pages/functions/pricing/) before publishing.

For this configuration, complete steps 2 and 4. Skip optional integrations and domain changes. Leave all form keys and `ENABLE_ATTACHMENTS` unset.

## 2. Connect GitHub

In Cloudflare **Workers & Pages**, create a **Pages** project from Git. Connect the repository [ricardosaracino/cc-drywall-modernization](https://github.com/ricardosaracino/cc-drywall-modernization). Use these settings.

| Setting             | Value                               |
| ------------------- | ----------------------------------- |
| Project name        | `cc-drywall-modernization`          |
| Production branch   | `main`                              |
| Framework preset    | None                                |
| Root directory      | Repository root                     |
| Runtime             | Node.js 24, npm 11                  |
| Build command       | `npm run check`                     |
| Output directory    | `dist/cc/browser`                   |
| Functions directory | `functions/` at the repository root |
| Compatibility date  | Read from `wrangler.jsonc`          |

Keep the dependency installation step enabled. The build needs development dependencies. The lockfile, .nvmrc and package manager field are checked in. Set `NODE_VERSION` to `24` if the build image selects a different major version. The Git integration includes the root Functions folder. Uploading just the static output through a dashboard file picker omits the form handlers.

## Automatic photo updates

Build the website from `cc-drywall-modernization`. The build uses Git to read the [media repository](https://github.com/ricardosaracino/cc-drywall-media) on `main` by default. There is no second Pages site to configure. Builds publish the images on the website's domain. GitHub never serves the gallery to site visitors.

1. In the [Cloudflare Pages project](https://dash.cloudflare.com/), open **Settings → Build → Add deploy hook**. Select the branch you want to rebuild and name the hook **C&C gallery**. Use a staging target until you are ready to publish.
2. Copy the hook URL into the media repository's [Actions secrets](https://github.com/ricardosaracino/cc-drywall-media/settings/secrets/actions) as `CLOUDFLARE_DEPLOY_HOOK`. Treat the entire URL as a secret. Do not put it in the app or its public build variables.
3. Open the [media workflow](https://github.com/ricardosaracino/cc-drywall-media/actions/workflows/refresh-site.yml) and run it on `main` to test the hook. A successful request starts a build. Confirm the final result in Pages and check the media revision printed in the build log.
4. When approved photos land on the media repository's `main` branch, the workflow requests a rebuild. Restrict write access to trusted contributors and review pull requests. Without the hook, GitHub saves the images and you can rebuild from the Pages dashboard.

To change where images come from, set the optional build variables `MEDIA_SOURCE` (a public HTTPS Git URL) and `MEDIA_BRANCH` (branch name) or update [the defaults](media/source.json). The source must provide `gallery/<project-slug>/`, `images/` and `website/`. For a different repository or publishing branch, move the hook configuration and update the workflow trigger there. Do not add credentials to a Git URL. [Cloudflare's deploy hook guide](https://developers.cloudflare.com/pages/configuration/deploy-hooks/) covers creation and replacement.

## 3. Optional server-side forms

Skip this section for the free contact-link deployment. Do not enable a paid subscription or metered service without separate approval.

1. Only if separately approved for file uploads, create private R2 buckets named `cc-drywall-inquiries` and `cc-drywall-inquiries-preview`. Leave public access, custom domains and public development URLs disabled. Configure an **object lifecycle rule** to delete uploaded objects after **7 days** on both buckets. The application checks age separately. Add the matching `UPLOADS` R2 bindings to [wrangler.jsonc](wrangler.jsonc) for production and preview. Set `ENABLE_ATTACHMENTS=true` only when these bindings are ready. Omit this step for text-only forms.
2. Create a managed Turnstile widget for `www.ccdrywallottawa.com`. Create a separate widget for the controlled preview hostname if testing submissions there. Register the exact host you will test. The server checks the returned hostname and the action `inquiry`.
3. Verify the sending domain in Mailtrap Email Sending. Configure the prescribed DNS authentication records without overwriting the existing mail routing or creating a second SPF policy. Obtain a sending token limited to the appropriate domain. Choose a verified From address and the monitored inbox that will receive both kinds of inquiries.
4. Confirm the business accepts the privacy text and retention schedule. Mailbox retention and already downloaded attachments are managed by the business separately from R2.

| Name                 | Where                              | Purpose                                                                                                     |
| -------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `TURNSTILE_SITE_KEY` | Public build variable              | Widget site key. Rebuild when changed. Leave blank to disable online submissions and offer phone and email. |
| `TURNSTILE_SECRET`   | Encrypted Pages Functions secret   | Turnstile verification for that widget                                                                      |
| `MAILTRAP_TOKEN`     | Encrypted Pages Functions secret   | Transactional sending token                                                                                 |
| `QUOTE_FROM`         | Pages Functions variable or secret | Verified sender email, with no display name                                                                 |
| `QUOTE_TO`           | Pages Functions variable or secret | One monitored recipient email                                                                               |
| `ENABLE_ATTACHMENTS` | Public build variable              | Leave unset to keep uploads disabled                                                                        |
| `UPLOADS`            | R2 binding                         | Environment-specific private bucket defined in Wrangler                                                     |

Configure the four runtime values under the Pages project’s settings for variables and secrets. Saving secrets requires a new deployment. Keep them out of build logs and Git. Set preview and production separately. Restrict preview builds with credentials to trusted branches, use a test recipient and keep production credentials out of previews. The default preview can run without submission credentials. Turnstile, email and the storage binding are required for the full flow.

## 4. Verify

Run from a fresh checkout using Node 24.

```sh
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
```

For manual local testing copy `.dev.vars.example` to the ignored `.dev.vars`. Use test-only runtime settings, set the public site key in the shell before building, then run `npm run preview`. When bound, the local preview emulates R2. The browser tests intercept external delivery. They do not require a live token.

After the Git build, check the project’s assigned Pages hostname before changing DNS.

- Check the logo, phone link, mobile menu, slideshow and Google reviews. Open a project, change photos, press Escape and confirm the link regains focus.
- Visit `/residential`, `/commercial`, `/our-services`, `/project-contactform` and `/worker-splashpage`. Expect a 200 without an extra slash. Verify that `/new-home` permanently redirects to `/` and an unknown path returns 404.
- Check `/sitemap.xml`, `/robots.txt`, canonicals, security headers and the preview’s noindex header. The public domain must remain indexable. Verify the widget loads on the final hostname.
- In the free configuration, check the quote and trade email links and confirm that no upload fields are shown.
- Only with a configured test inbox and private storage, submit a quote and trade inquiry. Confirm receipt, correct Reply-To and a working attachment link. Check that the file is private, that an invalid key returns 404 and that both R2 lifecycle rules are active. Check the inbox and spam folder. Never use real customer details in a test.
- The browser should retain the visitor's input if sending fails. A 403 can indicate an expired token, an origin mismatch or an unauthorized widget hostname. A 503 indicates unavailable configuration or a provider. A 502 calls for checking provider status, the verified sender and the R2 binding.

## 5. Cut over the domain

1. Save the old DNS values, TTLs, web redirects and Search Console verification. Export the previous 28 days of clicks, impressions, top landing pages and queries. Retain all MX, DKIM, SPF, DMARC, verification and other non-web records.
2. Add `www.ccdrywallottawa.com` through the Pages project's **Custom domains** flow. Use its DNS instructions for the assigned Pages hostname. Ensure the HTTPS certificate is active. For the apex domain use a permanent redirect to the preferred www HTTPS host that preserves the path and query. Avoid redirect chains.
3. Check the production URL headers, both inquiry flows, downloads, reviews and mail delivery. Confirm the site does not inherit preview noindex or a staging Turnstile key.
4. Keep the existing Search Console property. Submit [the sitemap](https://www.ccdrywallottawa.com/sitemap.xml), inspect representative URLs and monitor errors, image indexing and Core Web Vitals. A domain change is unnecessary.
5. Keep automatic deployment from main only when the business is ready to treat merges as releases.

## Rollback

If the new release fails, use **Deployments** to roll back to a known good production deployment. For an initial migration without a previous Pages release, restore the saved web records and forwarding rules to the old host. Leave mail records, the private bucket and the seven-day cleanup policy intact. Verify incoming inquiries and reconcile delivery logs before retrying a submission. If a photo caused the failure, revert its commit in the media repository. Otherwise roll back the Git change separately before the next automatic deployment.

## Provider references

- [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/), [Wrangler configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/) and [file routing](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Cloudflare custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) and [R2 lifecycle rules](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
- [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and [Mailtrap Email API](https://mailtrap.io/email-api/)
- [Google hosting migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes) and [image SEO guidance](https://developers.google.com/search/docs/appearance/google-images)
