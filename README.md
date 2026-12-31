# C&C Drywall Ottawa

Residential and commercial drywall services, a project gallery and two inquiry pages for Ottawa and the surrounding Valley.

**[Run locally](#run-locally)** · [Proposal](PROPOSAL.md) · [Technology](TECH_STACK.md) · [Cloudflare Pages](#cloudflare-pages-free) · [Deployment](DEPLOYMENT.md) · [Style guide](STYLE_GUIDE.md) · [Add photos](https://github.com/ricardosaracino/cc-drywall-media#add-photos) · [Media inventory](https://github.com/ricardosaracino/cc-drywall-media/blob/main/INVENTORY.md)

[Privacy policy](PRIVACY.md) · [MIT license](LICENSE) · [Agent guide](AGENTS.md) · [Changelog](CHANGES.md)

The homepage brings together all seven services, featured projects, common questions, homeowner tips, Google reviews and company information. The site builds 34 static pages and serves its own images and fonts. Visitors can browse 16 project albums, request a quote, ask about trade work or read Google reviews. The homepage follows the first design concept with C&C’s original logo, blue accents and the company’s “Done right. On time. On budget.” slogan.

![C&C Drywall homepage with the quote link](https://raw.githubusercontent.com/ricardosaracino/cc-drywall-media/main/previews/desktop.png)

[View the mobile homepage](https://github.com/ricardosaracino/cc-drywall-media/blob/main/previews/mobile.png)

## Cloudflare Pages Free

[Open Cloudflare Pages setup](https://dash.cloudflare.com/?to=/:account/workers-and-pages/create/pages), choose **Import an existing Git repository** and connect GitHub. Select only [ricardosaracino/cc-drywall-modernization](https://github.com/ricardosaracino/cc-drywall-modernization).

If you see **Deploy command** or **Preview command**, you're in the Workers setup. Return to **Workers & Pages** and choose **Pages**. The Pages form asks for a **Build output directory**.

| Setting                          | Value                      |
| -------------------------------- | -------------------------- |
| Project name                     | `cc-drywall-modernization` |
| Production branch                | `main`                     |
| Framework preset                 | **None**                   |
| Build command                    | `npm run check`            |
| Build output directory           | `dist/cc/browser`          |
| Root directory (advanced)        | Leave blank                |
| Environment variables (advanced) | Leave blank                |

Click **Save and Deploy**. Once the build succeeds, open the assigned `pages.dev` address. Check the gallery at `/projects` and the quote form at `/project-contactform` before making any DNS changes.

**Photos.** Each build downloads the latest snapshot of [cc-drywall-media](https://github.com/ricardosaracino/cc-drywall-media) from `main` and publishes the optimized images with the site. Visitors load them from the site's domain. After a photo-only update, start a new Pages build or [enable automatic rebuilds](DEPLOYMENT.md#automatic-photo-updates).

**Inquiries.** The free setup displays the quote and trade forms. Visitors can prepare a message, copy it into their email app and attach files there before sending. Server-side email delivery and file uploads stay disabled. No R2 bucket or Mailtrap account is required. See the [deployment guide](DEPLOYMENT.md) for verification steps and optional integrations.

## Run locally

Use Git, Node.js 24 and npm 11 from the repository root. A normal clone contains only the web app, configuration and documentation.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200). The default build fetches the current snapshot of [the media repository](https://github.com/ricardosaracino/cc-drywall-media) and creates the gallery under `generated-media/`. See [local media](#local-media) to reuse an existing folder without a network request. The Angular development server supports browsing and layout work. Use the Cloudflare preview for the Functions, redirects, headers and real HTTP 404 behaviour.

```sh
npm run check
npm run preview
```

Open [localhost:8788](http://localhost:8788). The [free preview](DEPLOYMENT.md) offers phone links and prepares email text in the browser. It needs no database, storage subscription or mail service. Server-side delivery is optional. File uploads have a separate opt-in and are disabled by default.

## Add photos

Open the [media repository's project list](https://github.com/ricardosaracino/cc-drywall-media#project-folders), choose **Upload photos**, add approved JPEG, PNG or WebP files and commit them to `main`. Anyone without write access can submit a pull request. Use a unique filename per photo. The next site build updates the count, thumbnails, gallery pages and sitemap. [Enable automatic rebuilds](DEPLOYMENT.md#automatic-photo-updates) or start a new Pages build manually.

For a new project, create a folder at `gallery/<slug>/` in the media repository, then add a project to `src/content.json` in this repository. Use the same slug, a descriptive heading and body, the category and a cover filename such as `001.webp`. The cover refers to the published WebP name. The site falls back to the first image if that file is removed. Keep existing slugs and filenames stable to preserve public URLs.

## Local media

To preview changes before pushing, clone the media repository once beside the website, then set `MEDIA_SOURCE` to that folder. A local folder is also useful for repeated builds and offline development.

```sh
git clone --depth 1 https://github.com/ricardosaracino/cc-drywall-media.git ../cc-drywall-media
MEDIA_SOURCE=../cc-drywall-media npm start
```

In PowerShell, run `$env:MEDIA_SOURCE = '../cc-drywall-media'` before `npm start`. A local folder includes your uncommitted photo edits. Pull new changes in that folder when needed. Restart the server after adding or removing photos.

To switch providers, set `MEDIA_SOURCE` to another public HTTPS Git URL with the same folders or to a local directory. Set `MEDIA_BRANCH` for another remote branch. Change [media/source.json](media/source.json) for permanent defaults. No submodule setup, archive extraction or runtime connection to GitHub is required.

## Architecture

| Path                           | What it does                                                                                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `src/content.json`             | Supplies service copy, route metadata, project descriptions, cover filenames and original source links                       |
| `media/source.json`            | Sets the default media repository and branch                                                                                 |
| `scripts/media.mjs`            | Reads a local folder or shallow clone, validates uploads and generates WebP files, previews and per-project counts           |
| `scripts/prepare.mjs`          | Prepares the project register, fonts, sitemap and privacy content                                                            |
| `src/app/`                     | Renders Angular routes and adds navigation, slides, the photo viewer and forms                                               |
| `functions/api/inquiry.ts`     | Verifies submissions, puts optional files in R2 and sends the inquiry through Mailtrap                                       |
| `functions/api/files/[key].ts` | Allows a private file download for seven days using the link in the inquiry email                                            |
| `scripts/verify.mjs`           | Verifies built pages and images, keeps original paths without a trailing slash and adds script hashes to the security policy |

## Verify changes

| Command                           | Coverage                                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                   | Formatting, EditorConfig, linting, Functions type checks, configuration tests, Vitest, production build and output verification |
| `npm run build`                   | A static site under `dist/cc/browser` with headers and redirects                                                                |
| `npx playwright install chromium` | One-time browser setup for end-to-end tests                                                                                     |
| `npm run test:e2e`                | Starts its own Pages preview on port 8788 against the previous build. Stop a manual preview first.                              |
| `npm run format:check`            | Checks source and documentation formatting                                                                                      |

For browser tests with the form enabled, build with a local placeholder value for `TURNSTILE_SITE_KEY`. The delivery test intercepts verification and submission requests. Clear the placeholder and rebuild before publishing.

## Updating content

Keep service and project slugs stable. Edit the public policy in [PRIVACY.md](PRIVACY.md), using a level-two heading followed by plain prose per section. Restart the dev server after changing media, configuration or policy text.

<a id="license-and-media"></a>

## License

[MIT License](LICENSE) · Copyright © 2026 Ricardo Saracino

The license covers the software and accompanying technical documentation.

C&C Drywall’s identity, logo, project media, business copy, customer reviews and third-party assets remain with their respective owners. This site has permission to use C&C’s public material. Reusers must supply their own assets or obtain permission. The first hero is an illustration generated for this design. The service photos and project galleries use C&C’s material. Inter and Anton are distributed under their SIL Open Font Licenses, copied to the published fonts directory.
