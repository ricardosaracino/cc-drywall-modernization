# Technology and data flow

| Layer           | Choice                                                          | Responsibility                                                                        |
| --------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Public pages    | Angular 22, TypeScript 6, RxJS                                  | Standalone components, build-time rendering, route data, signals and hydration        |
| Design          | Tailwind CSS 4, SCSS, Anton, Inter                              | Shared responsive layout, brand tokens and self-hosted type                           |
| Media           | Git, WebP, Sharp                                                | Build local galleries from an external Git repository or folder                       |
| Hosting         | Cloudflare Pages                                                | Static HTML, scripts, styles, local gallery assets, redirects and security headers    |
| API             | Cloudflare Pages Functions on Workers                           | Same-origin form submission, validation, outbound email and time-limited downloads    |
| Verification    | Cloudflare Turnstile                                            | Widget on enabled forms and server verification of the token, hostname and action     |
| Private storage | Cloudflare R2                                                   | One optional inquiry file and a seven-day deletion rule                               |
| Messaging       | Mailtrap Email API                                              | Transactional mail to the configured business inbox with a customer reply address     |
| Reviews         | Existing SociableKIT Google reviews embed                       | Loads automatically near the reviews section. A Google Maps link works independently. |
| Quality         | ESLint, angular-eslint, Stylelint, Prettier, Vitest, Playwright | Formatting, accessibility rules, route coverage, server behaviours and browser checks |

## Photo publishing

[The media repository](https://github.com/ricardosaracino/cc-drywall-media) contains the project photos, service assets, logo, hero and README previews. The app repository contains the routing, copy, cover filenames and [media defaults](media/source.json). The public URLs stay on C&C's domain.

The build reads the local folder specified by `MEDIA_SOURCE` or takes a temporary shallow clone from a public HTTPS Git remote. It reads the chosen `MEDIA_BRANCH`, validates each configured album and derives URL-safe WebP names. JPEG and PNG uploads are rotated and converted. Optimized, metadata-free WebP images up to 1,600 pixels on the long edge pass through unchanged. Sharp crops project covers to 760 × 460 pixels and album previews to 800 × 600 pixels without enlarging smaller sources. High-density screens can load the full WebP for project covers. The build publishes selected service photos and the two brand assets under their original URLs. The screenshots and unused website collection stay out of the deployment.

The site rebuilds the file list, covers, counts and sitemap together. The generated media directory is replaced after successful conversion. Unavailable sources, missing or empty project folders, duplicate output filenames and unsupported uploads stop the build. The last successful Pages deployment remains available. A new media commit can request a Pages rebuild using an optional secret in the media repository.

## Request paths

Without a Turnstile site key, both forms prepare a message locally. Visitors copy it and send it in their own email app. The email link includes only the business address and a fixed subject. The default Pages configuration has no R2 bindings. Server-side submissions need separate configuration and attachments also require `ENABLE_ATTACHMENTS=true` and a private R2 binding.

A visitor can open any public page directly. Angular produces HTML at build time. The browser hydrates controls for navigation, galleries and inquiry forms. Links to albums and full-size images remain usable without client-side navigation. A top-level 404 page keeps unknown paths from returning a successful home page.

When enabled, both forms send multipart data to `POST /api/inquiry`. The function checks the origin, configuration, size, consent, service allowlist and fields before contacting Turnstile. It checks type and file signature before writing a JPEG, PNG, WebP or PDF to private storage. The maximum attachment size is 20 MiB. The signature check is a format check only. Treat downloaded files as untrusted.

The email contains the inquiry text and an optional link to `GET /api/files/{random-key}`. The sender and recipient come from configuration. A visitor controls the reply address only. A successful response means the mail service accepted the request. The browser displays a confirmation. There is no visitor auto-reply or persistent inquiry database.

If delivery fails after an upload, the function attempts to delete the file. A lost network response can leave the final delivery uncertain. Check Mailtrap logs before resending. The application denies downloads after seven days even if the storage lifecycle job has not yet run. The unique URL grants access to whoever has it. Do not put these URLs into public logs, monitoring dashboards or support tickets.

## SEO decisions

- The preferred origin is `https://www.ccdrywallottawa.com`. Each page gets a unique title, a description, a canonical URL, Open Graph metadata and structured data. The service-area business uses its real public contact details. No invented street address, rating or review markup is included.
- The original sitemap paths are recorded in `media/legacy-paths.json`. The tests require an equivalent route or a 301. The production build converts nested index files to flat HTML paths to keep existing URLs without trailing slashes.
- The image sitemap associates each full-size asset with its project. Native lazy loading keeps off-screen gallery images out of the initial request. Album pages link directly to larger images and the gallery can be navigated with a keyboard or touch.
- Third-party image hosting and runtime server rendering are unnecessary. The review widget and live submission providers still require network access. Search Console verification can use DNS without adding analytics scripts.

## Development boundaries

Build-time values are visible in static assets. Never put a secret in `src/`, a public variable, a client request URL or the Wrangler file. Keep visitor information out of Git. Only approved public files belong in the media repository. Update the privacy page and review consent before adding tracking, persistent storage or additional providers.
