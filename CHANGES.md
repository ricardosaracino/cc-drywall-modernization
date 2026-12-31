# Changelog

## Unreleased

### Added

- Introduce a mobile-friendly homepage with direct quote and call actions, service previews and C&C’s Google reviews.
- Browse completed projects by category and view local photographs with keyboard and touch controls.
- Fill out a quote or trade form and prepare an email. Sites with delivery configured can accept online submissions and optional attachments.
- Publish homeowner guidance, frequently asked questions and a privacy policy.

### Improved

- Find all seven services and featured projects on the homepage. Jump directly to questions, homeowner tips, reviews or company information from the main menu.
- Reach C&C Drywall on Instagram, Facebook and TikTok from the header. The free quote button remains on the homepage.
- The footer’s About us link opens the full story on the homepage, with the phone, email and quote links grouped under Contact us.
- See the framing crew on the second slide and read Google reviews without an extra click.
- Show sharper project covers and larger photo previews in every album.

### Security

- Verify Turnstile, consent, size, type and file signatures on the server.
- Use private download links with a seven-day access window and restrict inline scripts to build-generated hashes.

### Technical Changes

- Clarify Git permissions, track [handoff status](handoffs/README.md) and extend [continuous integration](.github/workflows/verify.yml) for documentation alongside the website checks.
- Align README navigation and privacy formatting. Add [agent instructions](AGENTS.md#start-here) for content, media and inquiry checks.
- Keep the website clone small by storing photos in a separate repository. A build can use a different Git remote or a local directory.
- Accept JPEG, PNG and WebP uploads in each project folder. Generate image names, counts, covers and sitemap entries automatically.
- Prerender service and project pages with stable paths, social metadata, business data and an image sitemap.
- Run on Pages Free without any R2 binding. Support automatic rebuilds after approved media changes.
- Configure the bindings, lifecycle rules and email provider in the deployment guide before accepting inquiries.
