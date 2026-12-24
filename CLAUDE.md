@AGENTS.md

# atopos

## Project overview

Atopos (ἄτοπος, "out of place") is a single-page webapp: a table spread with a
deck in the middle; click it to draw one Rider–Waite–Smith major arcana card,
read its name, a three-word keyword line and a question, then click again to
shuffle it back. No accounts, no backend, no runtime requests after the first
visit.

The spec lives outside the repo, in three claude.ai artifacts:

- **Requirements** (R1–R11, quality Q-1–Q-9, properties P1–P11, tech spec):
  https://claude.ai/artifact/5EPgc4qavskCsh61CTqGQg
- **Design canvas**, frame `MainQuestion` ("Prototype — with question") is the
  reference for layout, timings and colours:
  https://claude.ai/artifact/W914eEaFEFSpWx64Yecy5J
- **Card sheet** (Major Arcana + Questions tabs), source of `data/`:
  https://claude.ai/artifact/9saue6EBzNkXnundSt2Ebr

Code comments cite requirement ids (`R6.4`, `Q-3`, `P8`); look them up there.

See [AGENTS.md](AGENTS.md) for coding conventions.

## Tech stack

- **SvelteKit 3** + **Svelte 5** (runes), **TypeScript**, prerendered with
  `@sveltejs/adapter-static` and hosted on Vercel at
  <https://atopos.julianelda.io/> (the canonical URL in `src/app.html`)
- **Bun** — package manager and runtime; the primary branch is `master`
- **@sveltejs/enhanced-img** — card art as AVIF/WebP/JPEG at 384px
- **@fontsource** — Cormorant Garamond 600, Cinzel 600, EB Garamond 400 and 400 italic, latin
  subsets only (Q-8: no third-party requests)
- **Zod** — card data validation, at build time only
- **Vitest + fast-check** — unit and property tests, node environment
- **oxlint + eslint, oxfmt** — via the shared `@julianelda/lexis` preset

## SvelteKit 3 differences that bite

- `$lib` is gone. Import from `#lib/...` (a subpath import in `package.json`
  `imports`), with the file extension: `#lib/decks/draw.ts`.
- `tsconfig.json` extends `$app/tsconfig`, which `svelte-kit sync` writes to
  `node_modules/$app/tsconfig.json`. Run `bunx svelte-kit sync` after a fresh
  install with `--ignore-scripts` (CI does).
- `$service-worker` is gone: `immutable`, `assets`, `prerendered` come from
  `$app/manifest`, `version` from `$app/env`. The service worker is a folder,
  `src/service-worker/`, with its own tsconfig extending
  `$app/tsconfig/service-worker`; svelte-check skips it, so `bun run check`
  also runs `tsc -p src/service-worker`.
- SvelteKit config is passed to `sveltekit({...})` in `vite.config.ts`; there is
  no `svelte.config.js`.

## Card data

- `data/<deck>/cards.csv` and `data/<deck>/questions.csv` are the card sheet's
  two tabs, exported as CSV. To change a word or a question, edit the sheet,
  download both tabs as CSV over these files, and rebuild (Q-9). No code
  change.
- `src/lib/decks/deck.vite.ts` is a Vite plugin serving `virtual:deck/<id>` as
  JSON. It runs `readDeck()` (`deck.data.ts`), which throws a `DeckDataError`
  naming every bad card and field: that fails `vite build` and shows the error
  overlay in `vite dev` (R9.3, R11.7). Zod never reaches the client.
- `DECKS` in `deck.vite.ts` lists each deck with its rules (22 cards, pools of
  5 for `rws-major`). A second deck (R10) is a new folder in `data/`, a new
  entry there, and its art; `draw.ts` knows nothing deck-specific (R9.6).
- Numerals are text; the sheet stores The Fool as `'0` and `readDeck` strips the
  apostrophe (R9.4).

## Card art

- `src/lib/decks/<deck>/art/<nn>-<slug>.jpg`, matched to a card by the slug of
  its tarot name (`artFor()` in `art.ts`), not by position. A card with no file
  shows its numeral and name (R9.5).
- The scans are Pamela Colman Smith's 1909 Rider–Waite–Smith illustrations
  (public domain), taken from the design canvas's assets.
- The service worker precaches only the AVIF of each card (and woff2 fonts):
  every supported browser picks those, so the fallbacks stay on the network.

## How the table works

- `src/lib/stage/stage.ts` is a pure state machine: a `Stage` name plus the
  current `Draw`. `DRAW_TIMELINE` and `GATHER_TIMELINE` are the prototype's
  timer steps. `table.svelte` runs the timers and derives every transform from
  the stage.
- Everything moves by `transform` only (Q-1). Positions are in container-query
  units (`cqw`/`cqh` on `main`, `container-type: size`) so they stay centred on
  resize (R1.5).
- Input is ignored unless the stage is `table` or `shown` (R6.1). A hidden tab
  jumps the running timeline to its end with transitions off (R6.4).
- Reduced motion zeroes the timeline delays and movement, and cuts fades to
  150 ms (R6.3).
- Theme: `src/app.html` sets `html[data-theme]` before first paint from
  localStorage (`atopos.theme`) or `prefers-color-scheme`. Tokens are CSS custom
  properties in `src/routes/layout.css`; gradients and fonts that cannot
  transition are drawn twice and cross-fade (R7.3).
- The visible name, keywords and question are `aria-hidden`; one visually
  hidden polite live region announces them once per reveal (R3.5).

## Decisions taken where prototype and spec differ

- Decor dims to 18% opacity during a reveal (R3.4) rather than vanishing as in
  the prototype.
- The candle ignores clicks while a draw or reshuffle animates (R6.1).
- R6.2's 1.5 s is read as "text starts to appear": the stage reaches `shown`
  at 1250 ms, and the text then fades in over 500 ms.
- The Ink & paper theme and the prototype's "fly" reshuffle are not built.

## Commands

```
just            # list recipes
just dev        # vite dev server
just build      # validate data/, prerender to build/
just test       # vitest run (unit + fast-check properties)
just check      # svelte-check + service worker tsc
just lint       # oxlint && eslint
just format     # oxfmt
just ci         # everything CI runs, in CI's order
```

The flake (`.envrc`: `use flake`) provides bun, node and just.
