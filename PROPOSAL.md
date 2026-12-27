# C&C Drywall Ottawa website modernization

## Recommendation

Give homeowners and general contractors a quick way to see relevant Ottawa projects, understand the work involved and ask for an estimate. Use the company’s existing domain, logo, phone number and service names. Keep the company’s mailbox and its Google Business Profile in place when the hosting changes.

## Visitor experience

The first screen pairs the existing slogan with a drywall finishing scene. A visitor can call, get a quote or browse previous work. The industrial design uses close-up photography, high contrast and cobalt accents. The crew and job photos in the portfolio come from C&C’s published material. The first hero is illustrative and can be replaced with a commissioned photograph.

| Visitor                        | Example journey                                                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Homeowner finishing a basement | Open residential projects, review framing and insulation, then choose a service to preselect it on the quote form.    |
| General contractor             | Browse commercial projects, inspect an installation at full size, then submit site details, schedule and one drawing. |
| Trade professional             | Choose Work with us, list available trades, experience and pay preferences, then send an inquiry to the team.         |

## Delivery scope

- Build dedicated pages for seven services and 16 project galleries. Publish the imported photos locally with small previews and keyboard, touch and full-size viewing.
- Load the existing Google reviews feed automatically as visitors approach it and link directly to the business on Google Maps. Third-party availability stays outside C&C’s control.
- On Pages Free, offer phone links and let visitors prepare their inquiry in the form and send it from their own email app. If the business later enables server-side forms, send inquiries to the configured company inbox with a reply address for the visitor. The visitor sees a confirmation after the email service accepts the request. An optional attachment is available through a private seven-day link.
- Preserve the 17 original sitemap destinations through 16 matching pages and a permanent redirect from the duplicate homepage. Include crawlable links, a photo sitemap, canonical metadata and descriptive content for local searches.
- Give trusted contributors access to [the separate media repository](https://github.com/ricardosaracino/cc-drywall-media). Adding approved photos to an existing project folder updates its gallery on the next build. An optional Cloudflare deploy hook can start the build after a media change. Google Photos remains a record of the initial source.

## Launch plan

1. **Review.** Check the site on a phone and desktop. Confirm the logo, project names, photographs, service descriptions, public contact details, privacy policy and delivery inbox. Confirm the business still wants to show all photographs, especially site plans and identifiable job locations.
2. **Stage.** Connect Cloudflare Pages Free. Check both email links, the phone number, the review feed and direct links to a sample of existing pages. If server-side submissions are enabled later, test with a controlled inbox and isolated preview settings.
3. **Switch.** Export the existing DNS and Search Console baselines. Move only the web records after the staging checks. Keep the previous host available for rollback. Follow the [deployment checklist](DEPLOYMENT.md).
4. **Measure.** Compare the first 7 and 28 days with the pre-launch period. Review unexpected 404s, coverage of canonical pages, image indexing, mobile performance, inquiry volume and delivery failures. Rankings may fluctuate during recrawling.

## Ownership and operating costs

C&C controls the domain, hosting account, email sender and inbox, review widget and Google Business Profile. The maintainer handles code, media updates and releases. Use Pages Free for the initial site and leave paid add-ons disabled. Future costs depend on optional private storage, email volume and the existing reviews subscription. Review provider limits before launch. The project does not require a dedicated server, a database or a separate CMS.

The website and media are delivered as two GitHub repositories. Production credentials, changes to public DNS, production email tests and domain launch are separate operational steps.
