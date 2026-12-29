# Portfolio identity: Resolution

Design work starts rough and ends sharp. The brand says that with one rule: **whatever has your attention sharpens.**

Reading this as: a software engineer's portfolio for employers and fellow engineers, elegant and typographic with a playful streak.
Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## The system

| Element | Decision | Reason |
| --- | --- | --- |
| Wordmark | The name set in Geist, coarse blocks on the left resolving to smooth curves on the right | It is the idea in one glance, and it works with any name. |
| Type | Geist Pixel and Geist, nothing else | One family in two resolutions, so a word can change from one to the other. |
| Links and titles | Pixel at rest, smooth on hover, focus or when current | Attention sharpens. |
| Images | Load as a mosaic and resolve when they enter the screen | Attention sharpens. |
| Page change | Large blocks cover the page, then break into smaller ones until it is clear | The same move at page scale. |
| Ink `#17171a` | Hero, footer, text | A neutral base stays quiet next to project images of any color. |
| Tomato `#ff5b3a` | Wordmark, buttons on ink, one full panel | One loud color, used in large areas or not at all. Chosen by the owner from seven pairs. |
| Copy | Taken word for word from the previous juandk.com | The owner asked for it; only layout and type changed. |
| Two-column spine, 7 to 5 | Titles left, supporting text on the same right edge from hero to footer | The eye learns one line and follows it down the page. |
| Eased wheel scroll (Lenis) | Mouse wheel only | Softens the jump between wheel steps; touch, keyboard and reduced motion stay native. |
| Article page | Contents stay beside the text and the current heading sharpens; a bar shows progress | Long technical posts need a sense of place. |
| Code blocks | Vesper theme, comments made opaque | Warm on ink like the palette; the stock comments fail WCAG AA. |
| Pointer squares | Four squares follow one after another, then frame the link under the pointer | Shows what has attention. The system cursor stays. |
| Scroll reveal | Headings uncover in blocks, text rises, images sharpen, once each | Three materials, three moves, one direction of travel: rough to sharp. |
| White page | Room for project images | Their colors vary, so the page stays neutral. |
| Square corners, no outlines, no shadows | Blocks are the only shape | A pixel is a square. |
| Text-led index pages, image-led home | Rhythm changes with the job of the page | Home persuades, indexes help you find something. |

## Where things live

The site in `../src` is the only place pages are built. It imports components, styles and effects from here through the `@ds` alias.
Components render to static HTML. Effects in `src/effects` are plain TypeScript with no framework, and the site starts them in `../src/scripts/site.ts`.
Only four components run React in the browser: HeroBlast, ExplorePanel, WorkPreview and LostTrail.

## Moodboard

Found through the Awwwards portfolio and blog galleries, December 2026.

| Site | What it teaches | What we do not take |
| --- | --- | --- |
| thefold.news | Type at poster size can replace a hero image | Newsprint color, serif, columns |
| konrad.design | A name across the full width, everything else quiet | Black and mono labels |
| noahcousineau.com | Two voices inside one sentence; dry humor | Collage objects, italic serif |
| adamperlis.com | One interactive object in empty space | Liquid metal |
| leonardopereira.com | Text that breaks into particles as you scroll | Tiny type |
| joncphillips.com | A plain first-person introduction | Dark cards |
| pixelence.me | A warning: pixels plus neon reads as gaming | All of it |

Earlier references (seelumi.dev, rbp-8-bit-template.vercel.app) no longer shape the layout, palette or components.
React Bits stays, as the owner asked: PixelBlast in the hero, PixelCard in the full-color panel, PixelTransition on the works index, PixelTrail on the 404.
