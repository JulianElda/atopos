<script lang="ts">
  import type { Picture } from "@sveltejs/enhanced-img";

  import type { Card } from "#lib/decks/deck.types.ts";

  interface CardFaceProps {
    art: Picture | undefined;
    card: Card;
  }

  const { art, card }: CardFaceProps = $props();
</script>

<!--
  The face shows Pamela Colman Smith's 1909 art, whose own numeral and name
  are part of the picture (R3.2). A card with no art yet shows the numeral and
  name as text instead (R9.5).
-->
<div class="face">
  {#if art}
    <enhanced:img
      alt="{card.name} ({card.numeral}), Pamela Colman Smith's 1909 illustration"
      class="art"
      sizes="192px"
      src={art} />
  {:else}
    <div class="plain">
      <span class="numeral">{card.numeral}</span>
      <span class="name">{card.name}</span>
    </div>
  {/if}
</div>

<style>
  .face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border: 1px solid var(--card-border);
    border-radius: 12px;
    background: var(--card-front);
    box-shadow: 0 24px 40px var(--shadow);
    color: var(--card-ink);
    transition:
      background-color var(--theme-fade) ease,
      box-shadow var(--theme-fade) ease;
  }

  .art,
  .plain {
    position: absolute;
    top: 14px;
    left: 8px;
    width: 192px;
    height: 320px;
    border-radius: 3px;
    box-shadow: 0 0 0 1px var(--frame-line);
  }

  .art {
    display: block;
    object-fit: cover;
  }

  .plain {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 18px 12px;
    font-family: "Cormorant Garamond", serif;
    font-weight: 600;
    text-align: center;
  }

  .numeral {
    font-size: 28px;
  }

  .name {
    font-size: 22px;
  }
</style>
