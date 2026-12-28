<script lang="ts">
  import { prefersReducedMotion } from "svelte/motion";
  import deck from "virtual:deck/rws-major";

  import type { Flicker } from "#lib/components/decor/flicker.ts";
  import type { StageState, Step } from "#lib/stage/stage.ts";
  import type { Theme } from "#lib/theme/theme.ts";

  import CardBack from "#lib/components/card-back/card-back.svelte";
  import CardFace from "#lib/components/card-face/card-face.svelte";
  import Candle from "#lib/components/decor/candle.svelte";
  import { nextFlicker, STILL } from "#lib/components/decor/flicker.ts";
  import Mug from "#lib/components/decor/mug.svelte";
  import PaperAndPen from "#lib/components/decor/paper-and-pen.svelte";
  import { artFor } from "#lib/decks/art.ts";
  import { draw } from "#lib/decks/draw.ts";
  import {
    acceptsInput,
    advance,
    endOf,
    INITIAL_STATE,
    isRiffle,
    pressCard,
    pressDeck,
  } from "#lib/stage/stage.ts";
  import { isTheme, otherTheme, THEME_KEY } from "#lib/theme/theme.ts";

  // Where things sit, as transforms from the table's top-left corner. The deck
  // and card are 210 × 350; the numbers are the prototype's. Moving them only
  // by transform keeps every animation on the compositor (Q-1).
  const CENTRE =
    "translate(calc(50cqw - 105px), calc(50cqh - 191px)) rotate(-4deg) scale(1)";
  const REVEAL =
    "translate(calc(50cqw - 105px), calc(50cqh - 221px)) rotate(0deg) scale(1.04)";
  const PEEK = "translate(36px, -4px) rotate(9deg)";
  const REST = "translate(0px, 0px) rotate(0deg)";
  const EASE = "var(--ease-out)";

  let current = $state<StageState>(INITIAL_STATE);
  let hovered = $state(false);
  let theme = $state<Theme>("oak");
  let flicker = $state<Flicker>(STILL);
  let flickering = $state(false);
  // Drops every transition for a frame: a hidden tab or a resize jumps
  // straight to where things should be (R1.5, R6.4).
  let instant = $state(false);

  let timers: ReturnType<typeof setTimeout>[] = [];
  let running: readonly Step[] | undefined;
  let flickerTimer: ReturnType<typeof setInterval> | undefined;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;

  const motion = $derived(prefersReducedMotion.current ? 0 : 1);
  const stage = $derived(current.stage);
  const card = $derived(
    current.draw ? deck.cards[current.draw.cardIndex] : undefined,
  );
  const art = $derived(card ? artFor(deck.id, card) : undefined);

  const riffle = $derived(isRiffle(stage));
  const riffleOut = $derived(stage === "riffle1" || stage === "riffle3");
  const shown = $derived(stage === "shown");
  const decorOn = $derived(
    !["drawn", "flipped", "lift", "shown"].includes(stage) ||
      (shown && hovered),
  );

  const deckTransform = $derived.by(() => {
    if (stage === "meet" || riffle) {
      return REVEAL;
    }
    if (stage === "table" || stage === "lift" || stage === "settle") {
      return CENTRE;
    }
    const lifted = shown && hovered;
    return `translate(64px, calc(100cqh - ${lifted ? 214 : 88}px)) rotate(-10deg) scale(0.82)`;
  });

  const cardTransform = $derived(
    stage === "lift"
      ? `${CENTRE} ${PEEK}`
      : `${REVEAL} ${riffleOut ? "translate(-118px, 8px) rotate(-9deg)" : REST}`,
  );

  const peekTransform = $derived(
    stage === "table" && hovered
      ? PEEK
      : riffleOut
        ? "translate(118px, -6px) rotate(8deg)"
        : REST,
  );

  // Reduced motion: no movement, and fades cut to 150 ms (R6.3, R11.4).
  const fade = $derived(motion ? 500 : 150);
  const textTransition = $derived(
    `opacity ${fade}ms ease, transform ${fade}ms ease`,
  );
  const questionDelay = $derived(shown ? 280 * motion : 0);

  const deckLabel = $derived(
    shown ? "Shuffle the card back into the deck" : "Draw a card",
  );
  const candleLabel = $derived(
    theme === "linen"
      ? "Candle: switch to the light theme"
      : "Candle: switch to the dark theme",
  );
  const announcement = $derived(
    shown && card && current.draw
      ? `${card.name}. ${current.draw.keywords.join(", ")}. ${current.draw.question}`
      : "",
  );

  $effect(() => {
    const saved = document.documentElement.dataset.theme;
    if (isTheme(saved)) {
      theme = saved;
    }
    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
      clearInterval(flickerTimer);
      clearTimeout(resizeTimer);
    };
  });

  function finish() {
    for (const timer of timers) {
      clearTimeout(timer);
    }
    timers = [];
    running = undefined;
  }

  function handleCard() {
    const { state, timeline } = pressCard(current);
    if (timeline) {
      start(state, timeline);
    }
  }

  function handleDeck() {
    const { state, timeline } = pressDeck(current, draw(deck, Math.random));
    if (timeline) {
      start(state, timeline);
    }
  }

  function handleFlickerEnd() {
    clearInterval(flickerTimer);
    flickerTimer = undefined;
    flickering = false;
    flicker = STILL;
  }

  function handleFlickerStart() {
    if (flickerTimer !== undefined || !motion) {
      return;
    }
    flickering = true;
    flicker = nextFlicker(Math.random);
    flickerTimer = setInterval(() => {
      flicker = nextFlicker(Math.random);
    }, 110);
  }

  function handleResize() {
    // A running animation retargets on its own; at rest, nothing should glide.
    if (running) {
      return;
    }
    instant = true;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => (instant = false), 150);
  }

  function handleToggleTheme() {
    if (!acceptsInput(stage)) {
      return;
    }
    theme = otherTheme(theme);
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Private mode or storage off: the theme still applies for this visit.
    }
  }

  function handleVisibilityChange() {
    if (document.hidden && running) {
      current = advance(current, endOf(running));
      finish();
      instant = true;
    } else if (!document.hidden && instant) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => (instant = false)),
      );
    }
  }

  function start(next: StageState, timeline: readonly Step[]) {
    current = next;
    hovered = false;
    running = timeline;
    const end = endOf(timeline);
    for (const [at, step] of timeline.slice(1)) {
      timers.push(
        setTimeout(() => {
          current = advance(current, step);
          if (step === end) {
            finish();
          }
        }, at * motion),
      );
    }
  }
</script>

<svelte:document onvisibilitychange={handleVisibilityChange} />
<svelte:window onresize={handleResize} />

<main class:instant>
  <h1 class="visually-hidden">Atopos</h1>

  <div
    aria-hidden="true"
    class="surface oak"></div>
  <div
    aria-hidden="true"
    class="surface linen"></div>

  <div
    aria-hidden="true"
    class="glow"
    style:opacity={decorOn ? flicker.glow : 0}
    style:transform="translate(-50%, -50%) scale({flicker.glowScale})"
    style:transition={
      flickering && decorOn
        ? "opacity 120ms ease, transform 120ms ease"
        : `opacity ${fade}ms ease, transform 120ms ease`
    }></div>

  <div
    class="decor"
    class:dimmed={!decorOn}
    style:transition="opacity {fade}ms ease">
    <div class="candle-spot">
      <Candle
        {flicker}
        label={candleLabel}
        onflickerend={handleFlickerEnd}
        onflickerstart={handleFlickerStart}
        ontoggle={handleToggleTheme} />
    </div>
    <Mug />
    <PaperAndPen />
  </div>

  <button
    aria-label={deckLabel}
    class="deck"
    class:idle={acceptsInput(stage)}
    onblur={() => (hovered = false)}
    onclick={handleDeck}
    onfocus={() => (hovered = true)}
    onmouseenter={() => (hovered = true)}
    onmouseleave={() => (hovered = false)}
    style:transform={deckTransform}
    style:transition="transform {650 * motion}ms {EASE}, background-color
    var(--theme-fade) ease, color var(--theme-fade) ease, box-shadow
    var(--theme-fade) ease"
    type="button">
    <CardBack />
    <span
      aria-hidden="true"
      class="peek"
      class:lifted={(stage === "table" && hovered) || riffleOut}
      class:visible={stage === "table" || riffle}
      style:transform={peekTransform}
      style:transition={
        riffle
          ? `transform ${190 * motion}ms ease-in-out, box-shadow ${190 * motion}ms ease`
          : stage === "table"
            ? `transform ${260 * motion}ms cubic-bezier(0.3, 0.7, 0.2, 1), box-shadow ${260 * motion}ms ease`
            : "none"
      }>
      <CardBack />
    </span>
  </button>

  <div
    class="card"
    class:hidden={stage === "table" || stage === "settle"}
    class:under={stage === "riffle2" || stage === "riffle3"}
    style:transform={cardTransform}
    style:transition={
      riffle
        ? `transform ${190 * motion}ms ease-in-out`
        : `transform ${600 * motion}ms ${EASE}`
    }>
    <div
      class="flip"
      style:transform="rotateY({stage === 'flipped' || shown ? 180 : 0}deg)"
      style:transition="transform {650 * motion}ms cubic-bezier(0.3, 0.7, 0.2,
      1)">
      <div class="back"><CardBack /></div>
      <div class="front">
        {#if card}
          <CardFace
            {art}
            {card} />
        {/if}
      </div>
    </div>
  </div>

  {#if shown}
    <button
      aria-label="Shuffle the card back into the deck"
      class="card-hit"
      onclick={handleCard}
      type="button"></button>
  {/if}

  <!-- One polite announcement per reveal (R3.5); the visible text is decorative. -->
  <p
    aria-live="polite"
    class="visually-hidden">
    {announcement}
  </p>

  {#if card && current.draw}
    <p
      aria-hidden="true"
      class="name"
      style:opacity={shown ? 1 : 0}
      style:transform="translateY({shown ? 0 : 10}px)"
      style:transition={textTransition}>
      <span class="name-oak">{card.name}</span>
      <span class="name-linen">{card.name}</span>
    </p>
    <div
      aria-hidden="true"
      class="words">
      <p
        class="keywords"
        style:opacity={shown ? 1 : 0}
        style:transform="translateY({shown ? 0 : 10}px)"
        style:transition={textTransition}>
        {current.draw.keywords.join(" · ")}
      </p>
      <p
        class="question"
        style:opacity={shown ? 1 : 0}
        style:transform="translateY({shown ? 0 : 10}px)"
        style:transition="opacity {fade}ms ease {questionDelay}ms, transform {fade}ms
        ease {questionDelay}ms">
        {current.draw.question}
      </p>
    </div>
  {/if}
</main>

<style>
  main {
    position: relative;
    width: 100%;
    height: 100vh;
    min-height: 680px;
    overflow: hidden;
    container-type: size;
  }

  .instant,
  .instant :global(*) {
    transition: none !important;
  }

  /* The two table surfaces cross-fade, since gradients cannot (R7.3). */
  .surface {
    position: absolute;
    inset: 0;
    transition: opacity var(--theme-fade) ease;
  }

  .surface.oak {
    background:
      repeating-linear-gradient(
        90deg,
        transparent 0 238px,
        rgba(130, 90, 45, 0.07) 238px 240px
      ),
      repeating-linear-gradient(
        90.6deg,
        rgba(160, 115, 60, 0.035) 0 1px,
        transparent 1px 6px,
        rgba(255, 252, 244, 0.1) 6px 8px,
        transparent 8px 15px
      ),
      repeating-linear-gradient(
        89.4deg,
        transparent 0 31px,
        rgba(170, 125, 70, 0.03) 31px 34px,
        transparent 34px 57px
      ),
      linear-gradient(180deg, #ead9ba, #dfc8a2);
  }

  .surface.linen {
    background:
      radial-gradient(
          circle at 50% 50%,
          rgba(214, 180, 110, 0.14) 0 2px,
          transparent 2.5px
        )
        0 0 / 36px 36px,
      radial-gradient(
          circle at 0 0,
          rgba(150, 130, 210, 0.12) 0 6px,
          transparent 6.5px
        )
        0 0 / 36px 36px,
      radial-gradient(
          circle at 100% 100%,
          rgba(150, 130, 210, 0.12) 0 6px,
          transparent 6.5px
        )
        0 0 / 36px 36px,
      #1e1b2d;
  }

  :global(:root[data-theme="oak"]) .surface.linen,
  :global(:root[data-theme="linen"]) .surface.oak {
    opacity: 0;
  }

  .glow {
    position: absolute;
    top: calc(5% + 75px);
    left: calc(5% + 75px);
    width: 640px;
    height: 640px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--glow) 0%, transparent 62%);
    pointer-events: none;
  }

  .decor {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* While a card is revealed the decor steps back (R3.4). */
  .decor.dimmed {
    opacity: 0.18;
  }

  .candle-spot {
    position: absolute;
    top: 5%;
    left: 5%;
    pointer-events: auto;
  }

  .deck,
  .card {
    position: absolute;
    top: 0;
    left: 0;
    width: 210px;
    height: 350px;
  }

  .deck {
    z-index: 2;
    padding: 0;
    border: 1px solid var(--card-border);
    border-radius: 12px;
    background: var(--card-back);
    box-shadow:
      1px 1px 0 var(--edge),
      2px 2px 0 var(--edge-2),
      3px 3px 0 var(--edge),
      4px 4px 0 var(--edge-2),
      5px 5px 0 var(--edge),
      0 22px 36px var(--shadow);
    color: var(--back-ink);
    cursor: default;
  }

  .deck.idle {
    cursor: pointer;
  }

  .peek {
    position: absolute;
    inset: -1px;
    border: 1px solid var(--card-border);
    border-radius: 12px;
    background: var(--card-back);
    color: var(--back-ink);
    opacity: 0;
  }

  .peek.visible {
    opacity: 1;
  }

  .peek.lifted {
    box-shadow: 0 10px 18px var(--shadow);
  }

  .card {
    z-index: 3;
    perspective: 1400px;
    pointer-events: none;
  }

  .card.hidden {
    visibility: hidden;
  }

  /* Mid-riffle the card tucks under the deck, then comes back on top. */
  .card.under {
    z-index: 1;
  }

  .flip {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
  }

  .back,
  .front {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    backface-visibility: hidden;
  }

  .back {
    border: 1px solid var(--card-border);
    background: var(--card-back);
    box-shadow: 0 24px 40px var(--shadow);
    color: var(--back-ink);
    transition:
      background-color var(--theme-fade) ease,
      color var(--theme-fade) ease;
  }

  .front {
    transform: rotateY(180deg);
  }

  .card-hit {
    position: absolute;
    top: calc(50% - 46px);
    left: 50%;
    z-index: 4;
    width: 210px;
    height: 350px;
    padding: 0;
    border: none;
    border-radius: 12px;
    background: none;
    cursor: pointer;
    transform: translate(-50%, -50%) scale(1.04);
  }

  .name {
    position: absolute;
    top: calc(50% - 308px);
    right: 0;
    left: 0;
    display: grid;
    margin: 0;
    padding: 0 24px;
    line-height: 1.1;
    text-align: center;
    pointer-events: none;
  }

  /* Each theme sets the name in its own face; the two cross-fade (R7.3). */
  .name-oak,
  .name-linen {
    grid-area: 1 / 1;
    transition: opacity var(--theme-fade) ease;
  }

  .name-oak {
    font-family: "Cormorant Garamond", serif;
    font-size: 56px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .name-linen {
    font-family: "Cinzel", serif;
    font-size: 42px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    align-self: center;
  }

  :global(:root[data-theme="oak"]) .name-linen,
  :global(:root[data-theme="linen"]) .name-oak {
    opacity: 0;
  }

  .words {
    position: absolute;
    top: calc(50% + 158px);
    left: 50%;
    width: min(620px, calc(100% - 48px));
    text-align: center;
    transform: translateX(-50%);
    pointer-events: none;
  }

  .keywords {
    margin: 0;
    font-size: 22px;
    font-style: italic;
    letter-spacing: 0.04em;
    line-height: 1.55;
  }

  /* Upright, larger than the keywords, balanced lines (R11.2). */
  .question {
    margin: 14px 0 0;
    font-size: 26px;
    line-height: 1.35;
    text-wrap: balance;
  }
</style>
