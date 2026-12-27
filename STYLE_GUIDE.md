# C&C Drywall style guide

## Design direction

Lead with the work. Use a single wide photograph behind a short, left-aligned message. Keep people, the blade and wall details visible to the right. Put the primary quote action beside a less prominent work link. Continue with white sections and a grid of square-corner photographs.

## Shared tokens

The source of truth is [src/styles.scss](src/styles.scss). Use a shared token when a colour or measurement recurs.

| Role          | Value     | Use                                                                 |
| ------------- | --------- | ------------------------------------------------------------------- |
| Brand blue    | `#0057F5` | Primary actions, link text, section labels and headline punctuation |
| Night         | `#07101B` | Header, footer and gallery backdrop                                 |
| Ink           | `#080D14` | Headings and primary body copy                                      |
| Muted         | `#49576B` | Supporting paragraphs                                               |
| Paper         | `#F3F6FA` | Intro sections and alternating surfaces                             |
| Line          | `#D8DFE9` | Section separators                                                  |
| Focus         | `#FFB51C` | Visible 3px keyboard outline with 4px offset                        |
| Corner radius | 4px       | Buttons, form controls and fields                                   |

## Typography and spacing

- Use the self-hosted Anton face for the three-line home headline. Set the rest in Inter. Use 16px as the body baseline, a 1.55 line height and fluid headings.
- Use one H1 on each page. Keep section headings short, use blue uppercase kickers for context and preserve the original wordmark without retyping it.
- Use the shared `.wrap` and `.section` classes. The desktop content width is 92.5%, capped at 1,584px. On phones use 90%. Use the shared gap and section variables and 4px increments within components.
- Above 900px, arrange the seven service photographs in rows of three and four. At smaller widths, lead with one wide photo and pair the remaining services. Project cards use three columns on desktop, two on tablets and one at 620px or below. Individual project galleries use two to four columns.
- Keep controls in reading order. At compact widths, move the primary navigation into a menu. Keep the phone and labelled social icons visible in the header.

## Components and content

- Reuse `.btn` for a filled action, `.social` for header profile links, `.ghost` on dark photos, `.link` on light surfaces and `.circle` for photo controls. Preserve the visible label in the accessible name.
- Use real project photographs in galleries. Crop grid previews with object-fit cover and display full photographs with contain. Keep dark overlays under white captions. Check contrast on every slide.
- Slides advance on request. Support keyboard operation and Escape, restore focus when closing the gallery, respect reduced motion, and verify touch targets on small phones.
- Use Canadian English. Explain the job, scope and finish. Include a neighbourhood or project name when relevant. Avoid unsupported superlatives, review counts and delivery promises.
- Keep form labels visible. Mark optional inputs. Explain the file limit and privacy terms before submission. Keep entered details after failures and show success only after the server confirms acceptance.

## Review

Check a 320px phone, a 390px phone, a tablet and a desktop. Inspect long project names, both themes of header, fallback fonts, empty and filled inputs, disabled states, errors, missing provider settings, keyboard navigation and the gallery at both ends.
