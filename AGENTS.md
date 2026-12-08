# Working on this portfolio

A guide for anyone (person or AI assistant) adding to Rohit Kumawat's portfolio. The layout
is already decided. Read this before changing anything, add content into the slots that
exist, and you should never need to design a new section from scratch.

## The ground rules

1. **Edit `src/`, never `index.html` directly.** `index.html` is generated. After any change run
   `sh build.sh`, which concatenates the parts in this order:
   `head.html, body.html, core.js, app.js, globe.js, app2.js, future.js, notepad.js, end.html`.
2. **Content is data.** Projects, artworks, posts, experiments, journey, honours and the reserved
   sections are arrays near the top of `src/core.js` or in `src/app2.js`. Add an entry and the
   page renders it. Don't hand-write card HTML.
3. **Reuse, don't invent.** New things use the existing classes and tokens below. A new section
   copies the section pattern exactly.
4. **Only real content.** Never invent quotes, testimonials, results, press or numbers. Leave a
   list empty rather than fill it with samples; empty reserved sections stay hidden.
5. **Test before pushing**: build, open the page in a browser (or Playwright), check both themes
   (dark is the default), a 1280px and a 390px width, and the console for errors.
6. **Push straight to `main`** on `github.com/kuro7109/portfolioRoku` (the owner asked for direct
   pushes). Copy new asset folders along with `index.html`.

## Architecture

A single static page with no framework and no build tooling beyond `build.sh`. It's hash-routed:
`#home`, `#work`, `#experiments`, `#arts`, `#blogs`, `#about`, `#resume`, `#book`. Deep links:
`#work/<project-id>` scrolls to a project, and `#arts/<collection>` opens an art collection.

| File | What lives there |
| --- | --- |
| `src/head.html` | `<head>`, fonts, design tokens, **all CSS** |
| `src/body.html` | All page markup, including the reserved sections and the app window |
| `src/core.js` | **Content data**, drafts and preview switches, icons (`IC`), haptics, loader |
| `src/app.js` | Theme, header, router (`PAGES`, `route()`), section rail, hero, weather, work page |
| `src/globe.js` | The revolving skills network on Home |
| `src/app2.js` | Experiments (`EXPS`), arts, about, chat, blogs (`POSTS`), book a call, footer |
| `src/future.js` | Reserved sections, auto section numbers, the app window (`APPS`), the preview badge |
| `src/notepad.js` | The Notepad app (`APPS.notepad`): spray pen, marker, eraser, select, paper, JPEG/PDF export |
| `src/end.html` | Closing `</script></body></html>` |

Helpers available everywhere: `$(sel)`, `$$(sel, root)`, `esc(text)` (always escape data put
into HTML), `svg(iconName)`, `hydrateIcons()`, `haptic("light")`, `live(item)`, `PREVIEW`.

## Design system

Use these tokens; never hard-code colours that should follow the theme.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#0a0a0a` | Page background |
| `--fg` | `#0a0a0a` | `#fafafa` | Text |
| `--muted-fg` | `#737373` | `#a1a1a1` | Secondary text |
| `--secondary` | `#f5f5f5` | `#262626` | Raised surfaces, hover rows |
| `--border` | `#e5e5e5` | `rgba(255,255,255,.1)` | Hairlines |
| `--brand` | `#adfa1d` | `#adfa1d` | The one accent (lime); use sparingly |

- Type: `--sans` (TikTok Sans) for everything, `--mono` (IBM Plex Mono) for labels, dates and
  kickers, and `--hand` (Reenie Beanie) only for the footer quote and sticky notes. Body text is 18px.
- Layout width: wrap sections in `<div class="frame">`. Separate sections with `<div class="hr"></div>`.
- Motion: `--ease-out` for entrances and `--spring` for presses. Add `class="rv"` to fade-and-rise
  on scroll. Respect `prefers-reduced-motion`.
- Icons: add an SVG path to `IC` in `core.js`, then use `<i data-ic="name"></i>` in markup or
  `svg("name")` in JS.
- Copy voice: plain, short and first person ("I"). Sentence case. Rohit's philosophy is minimal and
  functional: "design you barely notice, because it just works".
- The site is designed on laptops and desktops (the loader still says "Best viewed on a laptop or
  desktop", and the owner wants that note kept), but it is fully responsive. See "Phones, tablets and
  touch" below before changing any layout.

### Phones, tablets and touch

The owner's rule: **1280px and wider must stay exactly as it is.** Every mobile change lives in the
"PHONES AND TABLETS" block at the end of the stylesheet in `src/head.html`, inside a max-width query,
so desktop never changes. Check desktop with a before/after layout comparison, not by eye.

- Breakpoints: 760px and below is a phone (header icons only, one-column grids, full-screen chat).
  374px and below is a small phone (the top bar shares the width evenly). 761px to about 1200px is a
  tablet, small laptop or sideways phone: `fitBar()` in `src/app.js` measures a hidden copy of the
  full top bar, and if it would run off the screen it adds `.tight` so the compact icon bar stays on
  even at the top of the page. Wider screens behave exactly as before.
- Hover effects go inside `@media (hover:hover){...}` so they never stick on after a tap. Keep
  `:focus-visible` styles outside that query for keyboard users.
- Tap targets are at least 40px on phones and touch-first devices
  (`@media (max-width:760px), (pointer:coarse)`). Text links get a taller invisible `::before` hit area
  so their look doesn't change.
- Inputs use 16px+ text so iPhones don't zoom in when you tap them.
- Arts: on phones the hub's preview fan sits in the top-right of each card above the title, and the
  collection fly-through narrows its sideways spread (`spread()` in `src/app2.js`) so artworks stay on
  screen.
- Arts hints: every collection shows "Scroll down to walk through" under its title on all screens
  (`.art-scroll`; it fades with the title as you scroll in; photostory folders are inserted above it).
  "Scroll over a collection to step inside" becomes "Tap a collection to step inside" on phones and
  touch tablets (`.h-wheel` / `.h-tap` spans). On phones the hub's hint sits just under the top bar.
- Skills globe on phones (under 600px, `drawPhone()` in `src/globe.js`): "one group at a time". Only
  the six group names are labelled; the group facing you also shows its skills and links, the rest
  stays faint, and tapping a group spins it to the front. A "Tap a group to see its skills" tip sits
  under it (`.net-tip`). Laptops, desktops and tablets draw the full graph, pixel-identical to before.
- Never give an element that scripts hide with the `hidden` attribute a `display` value in CSS without
  `:not([hidden])`, or it will stop hiding (this hid nothing on the Arts hub once and showed it above
  every collection).
- Chat on phones is a full-screen sheet that follows the on-screen keyboard (`--vvh`/`--vvt` from
  `visualViewport`), locks the page behind it and doesn't open the keyboard by itself. The chat button
  slides away while scrolling down and comes back on scroll up or when scrolling stops.
- The hero snow reads touch events, so a finger swipe flicks the snow even while the page scrolls.
- Before shipping a layout change, check 320, 360, 375, 390 and 430px wide, a sideways phone
  (844x390), a tablet (768 and 1024) and 1280/1440/1920 on desktop: no sideways scrolling, nothing
  cut off, no overlapping text, no script errors.

### The section pattern

Every section looks like this. Copy it; don't restyle it.

```html
<div class="hr"></div>
<div class="frame">
  <section class="sec" data-rail="Short label" aria-labelledby="x-h">
    <div class="shead"><div>
      <p class="kick"><b>00</b> Kicker</p>
      <h2 class="h2" id="x-h">Plain part <em>muted part</em></h2>
    </div></div>
    <!-- content -->
  </section>
</div>
```

- `data-rail` adds the section to the ruler on the left.
- A two-digit number in `.kick b` is renumbered automatically, in page order (`future.js`), so
  write `00` and let it count.
- Lists of rows (journey, honours, featured) use `.rows` > `.rowi` with four cells:
  `<b>title<small>sub</small></b><span class="co">org</span><span>detail</span><span class="y">year</span>`.

## Drafts and preview mode

- `DRAFT_PAGES` (core.js) hides whole pages from the nav, footer and router.
- `draft:true` on a project, artwork, post or experiment hides that item.
- **Preview mode**: open the live site with `?preview` (for example
  `https://<domain>/?preview#experiments`). Every draft shows with an orange "Draft" tag, empty
  reserved sections show as dashed outlines that say which list feeds them, and a badge in the
  corner lets you exit. `?preview=off` turns it off. It's remembered only in that browser, so
  visitors never see drafts.

Current drafts: the Resume page (the CV is offered as Download/View buttons at the top of About); the Spotify Redesign and Specter projects; the Jab We Met and HIMYM artworks;
the "Product management" post; and the Rubik's cube experiment.

## How to add things

### A project (Work page and Home)
Add an object to `PROJECTS` in `core.js`:
`{id, n, type, f:["product"|"uiux"|"brand"], yr, client, c:[3 hex colours for the cover], d, role?, live?, cs?}`.
For a case-study deck, export the slides as `case-studies/<id>/part-1.jpg …` and set
`cs:{dir:"case-studies/<id>", w:1440, h:Array(N).fill(810), deck:true}`. The order of the array
is the order on the site.

### An artwork
Pick a collection in `ART_SETS` (Sketchbook `ARTS`, Digital Canvas `DIGITAL`, Through the Lens
`LENS`, Caricatures `CARICATURES`) and add `{src, w, h, t, pos?}`. Resize images to at most 1600px
on the long side, as progressive JPEG at quality 82 to 86. `peek:[titles]` on a collection picks
its three preview cards. `pos:"x% y%"` sets the crop focus of a preview.

### A blog post
Add to `POSTS` in `app2.js`: `{t, tag, date:"Mon YYYY", min, c:[colours], ex, body:[...], img?, imgAlt?}`.
The first post is the featured card. `body` blocks:

| Block | Renders |
| --- | --- |
| `"text"` | A paragraph |
| `{h:"Heading"}` | A sub-heading |
| `{ul:[["Bold lead","text"], …]}` | A bullet list with bold leads |
| `{fig:"path.png", alt, cap}` | An image on a white panel with a caption |
| `{sw:["#hex", …], cap}` | Colour swatches |
| `{note:"text"}` | A highlighted box (helplines, disclaimers) |
| `{src:[["Title","url"], …]}` | A numbered sources list (always add one for factual posts) |

**Blog rules (from the owner; follow them for every post):**
- First person ("I"), in Rohit's voice.
- Very simple English, the way a 10th-class student would write and understand it. Short sentences; explain every term in plain words, with an everyday comparison.
- Explain concepts in detail, not just name them: what it is, why it happens, an example.
- Tell it as a story. Paragraphs must connect: each section picks up a thread from the one before (a recurring character, a question, a moment), so the post reads as one journey, not a list of facts.
- Never invent personal experiences for Rohit. For a story, use a clearly labelled composite character ("she's a mix of many people I know").
- Facts must be real and sourced; end factual posts with a `{src:[...]}` list. Skip ads and sponsor segments from any source material.
- Paraphrase source material in your own words; never copy book or video text.
- Cards show the date only (no read time). Card format: `t` is just the topic name ("Jakob's Law", "AI psychosis"); `ex` is ONE short, simple line, usually starting with "Why" or "How" ("Why your product should feel familiar"). No long descriptions, no topic tags on cards.
Put post images in `blogs/`.

### An experiment
Add an entry to `EXPS` in `app2.js`: `{t, tag, d, stage:"<div class='stage'>…</div>", cta?, big?, draft?, app?}`,
then list its id in `EXP_HOME` and/or `EXP_ALL` (just below `EXPS`), in display order. Live
previews (canvas animations) are wired per id in the `$$(".exp").forEach(...)` block.

### A full-screen tool or game (the app window)
For anything bigger than a card, such as the **Notepad** (built) and the **Rubik's cube** (reserved):

1. Keep the card in `EXPS` with a button `data-app="<id>"` (both reserved cards already have one).
2. In `src/future.js` (or a new file added to `build.sh` before `end.html`), register:

```js
APPS.notepad={ title:"Notepad", mount(body, tools, close){
  // build the tool inside `body` (fills the screen under the top bar)
  // put buttons in `tools` (the centre of the top bar)
  return ()=>{ /* cleanup: stop loops, remove listeners */ };
}};
```

3. Remove `draft:true` from the card, build and test. Until `APPS.<id>` exists, the window
   shows "Coming soon", so the card can never break.

Specs the owner asked for:
- **Notepad** (built, `src/notepad.js`): spray pen (P), marker (M), eraser (E), select (S), 10 colours plus
  a colour picker, size slider (`[` `]`), undo/redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z), clear, and paper (plain, ruled,
  dotted; light or dark). Strokes are stored as vectors (spray dots included) in `S.strokes`, so exports are redrawn
  sharply at any size. Export: whole page or the selected box, as JPEG or PDF, in shapes Original, A4, A4 landscape,
  A5, 1:1, 4:5, 16:9, 9:16, at Small 1080 / Medium 2160 / Large 3840 px on the long side. The PDF comes from a tiny
  built-in writer (one page, one JPEG), so there is no library to load. To add a tool, add it to `TOOLS`, `SIZES`,
  `renderStrokes` and the pointer handlers.
- **Rubik's cube**: a 3D cube you can turn with mouse or touch and the keyboard, with scramble,
  solve or reset, a move counter and a timer. CSS 3D or three.js from cdnjs, pinned to an exact version.

### Reserved sections (built, hidden until they have content)
Every page has at least one. Fill the list in `core.js` and the section appears in its place,
numbered automatically. Use `?preview` to see where each one sits.

| Page | Section | List in core.js | Entry shape |
| --- | --- | --- | --- |
| Home | Kind words (after Experiments) | `KIND_WORDS` | `{q:"quote", n:"Name", r:"Role, Company", url?}` (real, attributed quotes only) |
| Home | Writing (latest 3 posts) | `HOME_WRITING` | `true` to show; uses `POSTS` |
| Work | Process | `PROCESS` | `{t:"step", d:"one or two lines"}` in order |
| Work | In progress | `WIP` | `{t, d, y, url?}` |
| Experiments | Lab notes | `LAB` | `{t, d, status:"Exploring"\|"Building"\|"Paused", y?}` |
| Arts | Exhibitions | `SHOWS` | `{t, org, kind:"Exhibition"\|"Print"\|"Commission", y, url?}` |
| Blogs | Bookshelf | `BOOKS` | `{t:"title", a:"author", note?, url?}` |
| About | Now | `NOW` and `NOW_UPDATED` | `{t, d}`; `NOW_UPDATED:"Jan 2027"` |
| About | Honours | `HONOURS` | `{t, org, res, y}`; an entry shows once `res` no longer contains "xyz" |
| About | Featured & talks | `FEATURED` | `{t, org, kind:"Talk"\|"Article"\|"Podcast"\|"Workshop", y, url?}` |
| Resume | Certifications | `CERTS` | `{t, org, y, url?}` |
| Book a call | FAQ | `FAQ` | `{q, a}` (renders as an accordion) |

To add another reserved section anywhere: copy a `<div class="slot" data-slot="key" hidden>…</div>`
block in `body.html`, add its list to `core.js`, and add one `fill("key", LIST, render, "LIST")`
line in `future.js`.

### Arts: collections and photostories
- `ART_SETS` holds the collections. The hub lays out any number on one screen (2 columns up to
  4, then 3 columns; a short last row stretches), so a fifth collection needs only a new entry:
  `{k:"key", t:"Title", items:[...], peek?:[3 titles]}`.
- A **photostory** is a folder inside a collection: add it to that set's `stories:[...]` as
  `{k:"key", t:"Title", d:"one-line story", peek:[3 titles], items:[{src,w,h,t,cap?}, ...]}`. It
  gets its own fly-through at `#arts/<key>`, a folder card under the collection title, a card in
  "Keep exploring", and a back button to its collection. Keep the frames in story order in their own
  folder, for example `lens/back-to-the-strings/`. Mark a story `draft:true` to hide it.

### A new page
1. Add `<div class="page" data-page="name" hidden><div class="frame"><section class="sec ptop" data-rail="…">…</section></div></div>`
   to `body.html`, next to the other pages.
2. Add `"name"` to `PAGES` in `app.js`.
3. Add a nav link in `body.html`, `<a class="ni" href="#name" data-p="name"><i data-ic="icon"></i><span class="lbl">Label</span></a>`,
   and the same entry in the footer menu list in `app2.js` (`$("#fMenu")`).
4. To build it hidden first, add `"name"` to `DRAFT_PAGES`.

The nav has room for about two more items at 1280px. Past that, merge pages rather than shrinking
the nav.

### The resume
Replace `resume/Rohit_Kumawat_CV.pdf`, then regenerate `resume/cv.png` from it (render at about 230
dpi, quantised PNG) and update the link hotspots in the Resume page markup. They are percentages
taken from the PDF's link annotations.

### The chat (Gemini)
Not built yet. **Never put an API key in client code.** Put it in a Vercel environment variable
`GEMINI_API_KEY` behind a serverless function `/api/chat`, and have the existing chat UI call that.
Decide first with the owner whether it speaks as Rohit or about him.

## Deploying

The site is static. On Vercel, import the GitHub repo with framework **Other** and no build
command. GitHub Pages also works. The claude.ai artifact preview blocks file downloads, so the
resume's Download button only works on the real host.

## Still to build (the owner wants reminding)
- Rubik's cube game (reserved: `rubik`)
