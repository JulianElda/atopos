<script lang="ts">
  import type { Flicker } from "./flicker.ts";

  interface CandleProps {
    flicker: Flicker;
    label: string;
    onflickerend: () => void;
    onflickerstart: () => void;
    ontoggle: () => void;
  }

  const {
    flicker,
    label,
    onflickerend,
    onflickerstart,
    ontoggle,
  }: CandleProps = $props();
</script>

<!-- The candle switches the theme (R8.2) and flickers while hovered (R8.3). -->
<button
  aria-label={label}
  class="candle"
  onblur={onflickerend}
  onclick={ontoggle}
  onfocus={onflickerstart}
  onmouseenter={onflickerstart}
  onmouseleave={onflickerend}
  type="button">
  <span
    aria-hidden="true"
    class="jar"></span>
  <span
    aria-hidden="true"
    class="wax"></span>
  <span
    aria-hidden="true"
    class="flame"
    style:transform="translate(-50%, -50%) translate({flicker.x}px, {flicker.y}px)
    scale({flicker.sx}, {flicker.sy})"></span>
</button>

<style>
  .candle {
    position: relative;
    width: 150px;
    height: 150px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: none;
    cursor: pointer;
  }

  .jar {
    position: absolute;
    top: 21px;
    left: 21px;
    width: 108px;
    height: 108px;
    border-radius: 50%;
    background: var(--jar);
    box-shadow:
      inset 0 0 0 3px var(--jar-rim),
      0 16px 28px var(--shadow);
    transition:
      background-color var(--theme-fade) ease,
      box-shadow var(--theme-fade) ease;
  }

  .wax {
    position: absolute;
    top: 31px;
    left: 31px;
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: radial-gradient(
      circle at 50% 50%,
      #fff6dc 0%,
      var(--wax) 38%,
      var(--wax-edge) 100%
    );
    box-shadow: inset 0 4px 10px rgba(120, 80, 30, 0.25);
  }

  .flame {
    position: absolute;
    top: 75px;
    left: 75px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: radial-gradient(
      circle at 50% 50%,
      #ffffff 0%,
      #fff6d0 22%,
      #ffd77a 48%,
      rgba(255, 160, 60, 0.75) 72%,
      rgba(255, 140, 40, 0) 100%
    );
    box-shadow:
      0 0 16px 6px rgba(255, 196, 96, 0.55),
      0 0 44px 16px var(--glow);
    transition: transform 110ms ease-out;
  }
</style>
