<!--
  The card back of both themes, stacked: the sun for Oak desk, the moon for
  Night linen. The theme fades one into the other (R7.3).
-->
<svg
  aria-hidden="true"
  class="card-back"
  fill="none"
  height="100%"
  stroke="currentColor"
  viewBox="0 0 210 350"
  width="100%">
  <rect
    height="332"
    rx="8"
    stroke-width="1.5"
    width="192"
    x="9"
    y="9" />
  <rect
    height="316"
    rx="5"
    stroke-width="0.75"
    width="176"
    x="17"
    y="17" />
  <path
    d="M105 34 L111 48 L105 62 L99 48 Z M105 288 L111 302 L105 316 L99 302 Z"
    stroke-width="1" />
  <circle
    cx="36"
    cy="36"
    fill="currentColor"
    r="2"
    stroke="none" />
  <circle
    cx="174"
    cy="36"
    fill="currentColor"
    r="2"
    stroke="none" />
  <circle
    cx="36"
    cy="314"
    fill="currentColor"
    r="2"
    stroke="none" />
  <circle
    cx="174"
    cy="314"
    fill="currentColor"
    r="2"
    stroke="none" />

  <g class="sun">
    <circle
      cx="105"
      cy="175"
      fill="currentColor"
      fill-opacity="0.07"
      r="62"
      stroke-opacity="0.4"
      stroke-width="0.75" />
    <circle
      cx="67"
      cy="137"
      fill="currentColor"
      fill-opacity="0.09"
      r="5"
      stroke="none" />
    <circle
      cx="140"
      cy="210"
      fill="currentColor"
      fill-opacity="0.09"
      r="6"
      stroke="none" />
    <circle
      cx="130"
      cy="122"
      fill="currentColor"
      fill-opacity="0.09"
      r="4"
      stroke="none" />
    <circle
      cx="62"
      cy="192"
      fill="currentColor"
      fill-opacity="0.09"
      r="5"
      stroke="none" />
    <path
      d="M105.0 149.0 L105.0 129.0 M114.9 151.0 L118.8 141.7 M123.4 156.6 L137.5 142.5 M129.0 165.1 L138.3 161.2 M131.0 175.0 L151.0 175.0 M129.0 184.9 L138.3 188.8 M123.4 193.4 L137.5 207.5 M114.9 199.0 L118.8 208.3 M105.0 201.0 L105.0 221.0 M95.1 199.0 L91.2 208.3 M86.6 193.4 L72.5 207.5 M81.0 184.9 L71.7 188.8 M79.0 175.0 L59.0 175.0 M81.0 165.1 L71.7 161.2 M86.6 156.6 L72.5 142.5 M95.1 151.0 L91.2 141.7"
      stroke-linecap="round"
      stroke-width="1.25" />
    <circle
      cx="105"
      cy="175"
      r="21"
      stroke-width="0.75" />
    <circle
      cx="105"
      cy="175"
      fill="currentColor"
      r="16"
      stroke="none" />
  </g>

  <g class="moon">
    <path
      d="M105.0 123.0 L105.0 117.0 M118.5 124.8 L120.0 119.0 M131.0 130.0 L134.0 124.8 M141.8 138.2 L146.0 134.0 M150.0 149.0 L155.2 146.0 M155.2 161.5 L161.0 160.0 M157.0 175.0 L163.0 175.0 M155.2 188.5 L161.0 190.0 M150.0 201.0 L155.2 204.0 M141.8 211.8 L146.0 216.0 M131.0 220.0 L134.0 225.2 M118.5 225.2 L120.0 231.0 M105.0 227.0 L105.0 233.0 M91.5 225.2 L90.0 231.0 M79.0 220.0 L76.0 225.2 M68.2 211.8 L64.0 216.0 M60.0 201.0 L54.8 204.0 M54.8 188.5 L49.0 190.0 M53.0 175.0 L47.0 175.0 M54.8 161.5 L49.0 160.0 M60.0 149.0 L54.8 146.0 M68.2 138.2 L64.0 134.0 M79.0 130.0 L76.0 124.8 M91.5 124.8 L90.0 119.0"
      stroke-linecap="round"
      stroke-opacity="0.5"
      stroke-width="0.75" />
    <circle
      cx="105"
      cy="175"
      r="46"
      stroke-width="1" />
    <circle
      cx="105"
      cy="175"
      r="40"
      stroke-opacity="0.6"
      stroke-width="0.5" />
    <path
      d="M104.36 146.99 A28 28 0 1 0 130.08 187.44 A24 24 0 1 1 104.36 146.99 Z"
      fill="currentColor"
      stroke="none" />
    <circle
      cx="122"
      cy="160"
      fill="currentColor"
      r="1.6"
      stroke="none" />
    <circle
      cx="128"
      cy="176"
      fill="currentColor"
      r="1.1"
      stroke="none" />
  </g>
</svg>

<style>
  .card-back {
    display: block;
  }

  .sun,
  .moon {
    transition: opacity var(--theme-fade) ease;
  }

  :global(:root[data-theme="oak"]) .moon,
  :global(:root[data-theme="linen"]) .sun {
    opacity: 0;
  }
</style>
