# Portfolio identity: Resolution

Design work starts rough and ends sharp. The brand says that with one rule: **whatever has your attention sharpens.**

Reading this as: a software engineer's portfolio for employers and fellow engineers, elegant and typographic with a playful streak.
Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## The system

| Element | Decision | Reason |
| --- | --- | --- |
| Wordmark | The name set in Geist, coarse blocks on the left resolving to smooth curves on the right | It is the idea in one glance, and it works with any name. |
| Navigation sign | `{ j }`, the sign from the favicon, as plain text in Geist Pixel | The full name is already across the hero and footer; the small spot needs a small mark. |
| Hero portrait | One-tone photo in ink to dim tomato behind all the text, dithered in small pixels. Slow noise opens and closes blocks around it. It stays still while the text scrolls over it. The About page opens the same way, with the portrait on the right | A person behind the name, quiet enough that the words lead and stay readable. |
| Type | Geist Pixel and Geist, nothing else | One family in two resolutions, so a word can change from one to the other. |
| Links and titles | Pixel at rest, smooth on hover, focus or when current | Attention sharpens. |
| Images | Load as a mosaic and resolve when they enter the screen | Attention sharpens. |
| Page change | Large blocks cover the page, then break into smaller ones until it is clear | The same move at page scale. |
| Ink `#17171a` | Hero, footer, text | A neutral base stays quiet next to project images of any color. |
| Tomato `#ff5b3a` | Wordmark, navigation sign, hero portrait, buttons on ink, one full panel | One loud color, used in large areas or not at all. Chosen by the owner from seven pairs. |
| Copy | Taken word for word from the previous juandk.com | The owner asked for it; only layout and type changed. |
| Two-column spine, 7 to 5 | Titles left, supporting text on the same right edge from hero to footer | The eye learns one line and follows it down the page. |
| Eased wheel scroll (Lenis) | Mouse wheel only | Softens the jump between wheel steps; touch, keyboard and reduced motion stay native. |
| Article page | Contents stay beside the text and the current heading sharpens; a bar shows progress | Long technical posts need a sense of place. |
| Code blocks | Vesper theme, comments made opaque | Warm on ink like the palette; the stock comments fail WCAG AA. |
| Pointer squares | Four squares follow one after another, then frame the link under the pointer | Shows what has attention. The system cursor stays. |
| Scroll reveal | Headings uncover in blocks, text rises, images sharpen, once each | Three materials, three moves, one direction of travel: rough to sharp. |
| Slides | A post can be told as a pinned deck. Scroll moves the story, then blocks wipe to the next slide | The page transition again, driven by the reader's hand. |
| Diagrams | Filled blocks and square lines. The block with attention turns to ink and sharpens; a tomato packet carries the step | One rule for words, images and diagrams. |
| Diagram tips | One short sentence per movement, always clear of the blocks | The movement shows what happens, the tip says why. |
| White page | Room for project images | Their colors vary, so the page stays neutral. |
| Square corners, no outlines, no shadows | Blocks are the only shape | A pixel is a square. |
| Text-led index pages, image-led home | Rhythm changes with the job of the page | Home persuades, indexes help you find something. |

## Where things live

The site in `../src` is the only place pages are built. It imports components, styles and effects from here through the `@ds` alias.
Components render to static HTML. Effects in `src/effects` are plain TypeScript with no framework, and the site starts them in `../src/scripts/site.ts`.
Only four components run React in the browser: HeroBlast, ExplorePanel, WorkPreview and LostTrail.

## Diagrams and slides

A diagram is Mermaid source. Two comments that Mermaid ignores carry the story, so the same source still renders on GitHub:

```mermaid
flowchart LR
  user([Request]) --> cache{Cached?}
  %% tip: Every request asks the cache first.
  cache --> reply([Reply])
  %% step user->cache: Lists steps by hand when the order differs, or an arrow is used twice.
```

- `<Diagram code title controls />` works in any post. It draws at build time and plays when it enters the screen.
- `<Deck>` with `<Slide id title caption layout tone>` makes slides. A page may hold several decks with text between them; set `format: deck` in the post for that layout. A diagram inside a slide is moved by scroll and needs no controls. The up and down buttons in the bar skip a whole deck.
- `<CodeSteps code steps />` explains code a few lines at a time. Scroll moves through its steps like a diagram.
- `<MathSteps tex steps />` does the same for equations in LaTeX. `\at{2}{...}` marks the terms that step 2 is about. KaTeX draws them at build time.
- `<Chunking title store steps />` shows a document being cut into chunks, turned into vectors and stored as rows.
- `<FileSplit title source parts added steps />` shows one long file being divided into a file per job, then a new file joining them.
- `<Plot title shapes steps />` draws points, lines and areas on a plane. Shapes are data, so a post can calculate them; `at` says which steps they belong to.
- `<Compare title sides rows />` puts two options next to each other, one question per row.
- `<Tape text at />` highlights characters in step with the diagram next to it.
- `<Trace text steps code tree />` runs a parser or a generator in front of the reader. Each step names the text it takes, and the build stops if that text does not come next. Tomato is text being taken, ink is text only looked at. `tree` rows name the running parser first and the finished node after it; `mode="write"` lets the text appear instead.
- Supported: `flowchart` and `graph` (LR, TD), `stateDiagram-v2`, `sequenceDiagram` with participants and messages. Subgraphs, notes, `loop` and `alt` stop the build with the line number.
- Reduced motion and no script get a plain page: finished diagrams, each with its steps written out.
- On a phone an LR graph runs down, the tip docks under it, and the view follows the packet.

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
