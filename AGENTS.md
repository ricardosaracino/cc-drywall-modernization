# Agent instructions for C&C Drywall

## Start here

[README](README.md) · [Privacy policy](PRIVACY.md) · [License](LICENSE) · [Changelog](CHANGES.md) · [Handoffs](handoffs/README.md)

Run `git status --short` and review the relevant diff before editing. Preserve unrelated changes.

| Task              | Where to start                                                                                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content and pages | Edit [site content](src/content.json) and follow the [style guide](STYLE_GUIDE.md). [Preparation](scripts/prepare.mjs) generates the page data, including privacy sections.                                |
| Photos and forms  | Check [media configuration](media/source.json) and [album processing](scripts/media.mjs) for galleries. For inquiries, compare [form logic](src/inquiry.ts) with the [deployment settings](DEPLOYMENT.md). |
| Verification      | See [verify changes](README.md#verify-changes). For site changes run `npm run check` and `npm run test:e2e`. Check mobile and desktop views and the prepared email flow.                                   |

Adapted from [Snap Copy Web](https://github.com/ricardosaracino/snap-copy-web/blob/main/AGENTS.md).
These instructions apply throughout this repository.

## Git permissions

- Leave edits unstaged for review by default. A request to commit authorizes staging and committing the requested work. A request to push also authorizes the necessary commit and a normal push to the requested branch, including `main` when specified.
- Apply permission only to the repositories and changes in the current request. For a multi-project request, check each repository separately. Preserve unrelated staged, unstaged and untracked work.
- Review the diff, run applicable checks and verify the destination before pushing. If the remote advances, inspect the new commits and revalidate the combined result. Verify the remote commit and report CI failures or pending checks.
- Get separate explicit authorization for history rewrites, force pushes, tags, releases, signing, store submissions and deployments. A Git push alone grants none of these permissions.

## Handoff lifecycle

Use the [handoff index](handoffs/README.md) as the source of status. Read the relevant brief and check the current branch before resuming work. Keep one row per brief and update it in the same change as the work.

- **Planned** records a proposal. **In progress** means work has started. **Blocked** names the dependency and what would unblock it.
- **Partial** separates working behaviour from outstanding scope. **Implemented** requires a link to the implementation or delivered document and verification evidence. Record release status separately.
- **Archived** retains the history of a retired or superseded item. Link its replacement or explain why it ended. Reopen the existing item if work resumes.

For a new brief, use `handoffs/<topic>.md`. Record the goal, owning component, current behaviour, remaining work, relevant files, checks and results, and the next concrete action. Keep secrets and personal data out of examples. Use the existing guide directly when it already covers the topic.

## Continuous integration

[CI](.github/workflows/verify.yml) runs on pull requests targeting `main`, pushes to `main` and manual dispatch. Run `python .github/check_docs.py` from the repository root with Python 3.10 or newer to check local file links, JSON examples and handoff coverage.

Use the Node.js version in `.nvmrc`. Run `npm ci`, `npm run check`, `npx playwright install --with-deps chromium` and `npm run test:e2e`. Check the local Pages preview without publishing it.

## Project scope

- Work in `cc-drywall-modernization` unless the request explicitly includes other repositories. Preserve unrelated edits and inspect the current Git state first.
- Limit work to the user's current request. A technical question calls for an answer and read-only investigation. Wait for a request to change files.
- A request to publish code to GitHub does not authorize changing DNS, contacting customers, publishing a release or deploying to the customer's production site.
- Keep the README architecture, proposal and deployment runbook consistent with changes to the stack, paths, dependencies and environment.

## Responsibilities

- Keep inquiry data in memory. Never put form values, attachments, keys or tokens into device storage, analytics, URLs or logs. Only public site settings belong in the browser bundle.
- Use one set of service names and upload constraints. Put shared rules in `src/inquiry.ts`. Validate all submissions in Pages Functions. Fail closed if configuration is missing. The client must show delivery errors and retain form input for retry.
- Keep API clients focused on HTTP. Return typed observables, preserve status codes, and keep view state with the owning feature. Use focused helpers for shared logic. Keep secrets and private storage on the server.
- Do not use Angular `@defer` or RxJS `defer()` as an optimization unless the user requests it explicitly.
- Keep all images in the separate `cc-drywall-media` repository. Use `media/source.json` for the default source, `MEDIA_SOURCE` for an override and `MEDIA_BRANCH` for a remote ref. Use the media preparation script to fetch a shallow snapshot or read a local folder. Keep GPS data, generated media, photo binaries, thumbnails and archives out of this repository. Preserve the media inventory and existing public URLs. Keep illustrations out of completed project albums.
- Preserve the original canonical URLs, descriptive headings, social previews, structured data and the image sitemap. Test direct navigation and meaningful 404s. Do not add invented claims, testimonials, ratings, locations or credentials.

## TypeScript changes

Whenever you create or edit a `.ts`, `.tsx`, `.mts`, or `.cts` file, run the following steps before handing back the work. Include tests and declaration files. Run commands from the owning package directory.

### Before editing

- Read `package.json`, the applicable `.editorconfig` files, and the project's Prettier and lint configurations. Use the project's package manager, local tools, plugins, and ignore rules.
- Resolve EditorConfig settings per file. Honour nested overrides, test exceptions, and `unset` values. Follow applicable JetBrains `ij_typescript_*` settings for imports, quotes, semicolons, and braces when writing code.

### After editing

1. **Format the changed files.** Run `npm exec --no -- prettier --write` followed by the quoted paths of the TypeScript files you changed. Keep EditorConfig support enabled. Avoid repository-wide writes.
2. **Lint the project.** Run `npm run lint`. If the script is missing, run the configured local linter on the changed files, preserving project flags such as `--type-aware`. Fix issues introduced by your changes. Use `lint:fix` only if it can limit writes to the intended files.
3. **Verify EditorConfig.** Run the project's EditorConfig check script if available, or use a locally installed `editorconfig-checker`. If neither exists, run a local Node.js check against the changed files using their resolved rules. Check encoding, indentation, line endings, trailing whitespace, final newlines, and any active line-length limit. Review IDE-specific rules separately.
4. **Verify formatting.** Run `npm run format:check`. If the script is missing or excludes any changed TypeScript files, run `npm exec --no -- prettier --check` with those paths.

Repeat the checks after any fixes. Review the diff and preserve unrelated edits. Do not weaken rules, add suppressions, or change project settings to make checks pass.

In the final response, briefly report which checks passed, failed, or could not run. Identify any pre-existing failures or conflicting rules separately.

## Project conventions

- Use Angular 22, TypeScript 6, RxJS, Tailwind 4 and SCSS. Use npm and commit dependency updates with the lockfile.
- The standalone shell, routes and metadata live directly in `src/app`. Put other components and templates together in the owning feature. Use shared cards and page introductions where applicable. Use the `app` prefix.
- `src/content.json` owns route and portfolio copy. Use stable cover filenames and derive file lists and counts from the media folders. `PRIVACY.md` supplies the published policy. Run `npm run prepare:site` after changing either. Never patch generated files.
- Keep Tailwind utilities in the templates and shared design tokens in the global stylesheet. Follow [the style guide](STYLE_GUIDE.md). Use complete utility names. Avoid duplicating equivalent CSS and component variants.
- Reuse the same form controls, submission flow, validation messages, loading feedback and error handling in quote and trade inquiries.

## UI consistency

- Follow the existing design system and visual conventions.
- Reference similar screens and components before implementing changes.
- Reuse existing components, styles, utilities, and design tokens.
- Maintain consistent colors, typography, spacing, sizing, alignment, borders, corner radii, shadows, and icons.
- Follow established layout, formatting, and interaction patterns.
- Match established CTA labels and their accessible names throughout the site.
- Preserve responsive behaviour, accessibility, and interactive states.
- Avoid hardcoded values, arbitrary styling, and unnecessary overrides.
- Do not introduce new visual conventions or redesign unrelated elements unless explicitly requested.
- Verify visual consistency and check for regressions before completing changes.

## Components and templates

- Use standalone components. Angular 22 defaults to standalone components and OnPush change
  detection, so omit redundant `standalone: true` and explicit OnPush declarations.
- Keep components focused on one responsibility. Follow this project's separate HTML and SCSS file
  convention, with template and style paths relative to the component TypeScript file.
- Use `input()` and `output()` for component contracts, and `model()` when two-way binding is needed.
- Use built-in `@if`, `@for`, and `@switch` control flow. Give `@for` a stable tracking key.
- Keep templates simple. Move complex transformations into TypeScript or computed signals.
- Use direct class and style bindings. Import only the directives and pipes a template needs.
- Declare host bindings and listeners in the decorator's `host` metadata.
- Lazy-load feature routes when adding independently navigable features.
- Use semantic HTML, labeled controls, keyboard interaction, visible focus, and appropriate contrast
  and ARIA attributes. Check accessibility when changing interactive UI.
- Use `NgOptimizedImage` where appropriate. For gallery thumbnails use native lazy loading, intrinsic dimensions and local WebP assets.

## State, services, and types

- Prefer signals for local state and `computed()` for derived values. Keep transformations pure and
  update state through `set()` or `update()` with new object or array values as needed.
- Use RxJS for asynchronous streams. Prefer the async pipe in templates; use `takeUntilDestroyed()`
  when a component or directive needs a manual subscription that outlives a single operation.
- Use `inject()` for dependency injection and keep services focused. Prefer Angular 22's `@Service`
  decorator for new application singleton services.
- Use native multipart forms with signal-based feedback for both inquiry types.
- Prefer type inference where the type is clear. Use explicit types at meaningful boundaries and
  `unknown` with narrowing for uncertain values instead of `any`.
- Preserve compiler checks. Treat stronger typing as a coding practice. Changes to compiler options
  should be part of the requested task.

## Testing and workflow

- Use UTF-8, LF, two spaces, a final newline, single quotes in TypeScript, semicolons, braces around control flow and sorted imports. Follow `.editorconfig` and `.prettierrc`. Keep intentional side-effect imports in execution order.
- Use `npm ci` then `npm run check` for the release checks. Verify that a local `MEDIA_SOURCE` works when offline. Add Vitest cases for validation and failure paths, configuration tests for route and media changes and Playwright tests for user interactions.
- After UI changes, run `npm run test:e2e` on the production build. Verify small and large screens, focus and keyboard operation, reduced motion, missing configuration and retries. Mock external submissions. Never send real mail during development.
- Verify changes to documentation with `npm run format:check`. Do not weaken checks to resolve a failure. Report tests and outstanding limitations.

## Documentation and handoff

- Keep the README introduction and navigation above the detailed sections. Preserve section anchors, examples and third-party notices. Keep each published privacy section to a level-two heading and plain prose.
- Check relative links, heading targets and the final diff. Keep policy wording and licensing terms intact during layout changes.
- Summarize the change, checks run, remaining risks and next step if work is unfinished. State which media source and inquiry mode were exercised.

## Commit messages

- Review `git status --short --untracked-files=all`, `git diff --cached`, `git diff` and any untracked files. Propose one commit message covering the pending work when handing off uncommitted changes.
- Use a concise imperative title. Use a blank line before optional bullets, group related changes and omit prefixes, emojis, trailing periods and attribution.

## Changelog

- Update `CHANGES.md` under `## Unreleased` during development. Consolidate duplicate entries, remove reverted work and preserve published history. Use Added, Improved, Fixed, Removed, Security, Breaking Changes or Technical Changes only where relevant.
- Do not invent versions or dates. Verify versions against `package.json` and the lockfile. Do not bump, tag or publish unless requested. This site has no app store releases.
