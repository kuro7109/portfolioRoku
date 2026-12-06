# Rohit Kumawat · Portfolio

Personal portfolio of Rohit Kumawat, product designer and product manager in Delhi.

A single static page: no framework and no build step needed to run it. Open `index.html` or serve the folder with any static host (GitHub Pages, Vercel, Netlify).

## Pages
Hash-routed: `#home`, `#work`, `#experiments`, `#arts`, `#blogs`, `#about`, `#resume`, `#book`. Deep links like `#work/tickai` scroll to a project and `#arts/lens` opens an art collection.

## Editing
Everything is assembled from `src/`; run `sh build.sh` after any change to regenerate `index.html`.

**Before adding anything, read [AGENTS.md](AGENTS.md).** It covers the file map, design tokens, the
section pattern, how to add projects, artworks, posts and experiments, the reserved sections that
are already built but hidden (Kind words, Now, Honours, Featured & talks), the full-screen app
window with the Notepad (src/notepad.js) and a slot reserved for the Rubik's cube, drafts, and preview mode (`?preview`).

## Fonts
TikTok Sans, IBM Plex Mono and Reenie Beanie, all under the SIL Open Font License, in `fonts/`.
