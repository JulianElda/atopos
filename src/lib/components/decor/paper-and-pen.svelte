<!--
  Not interactive yet (R8.4 comes later): hidden from assistive tech (R8.6).
  Becomes the deck prop once there is a second deck (R10.1).
-->
<div
  aria-hidden="true"
  class="paper-and-pen">
  <div class="paper">
    <div
      class="line"
      style:width="70%">
    </div>
    <div
      class="line"
      style:width="85%">
    </div>
    <div
      class="line"
      style:width="45%">
    </div>
  </div>
  <div class="pen">
    <div class="nib"></div>
    <div class="clip"></div>
  </div>
</div>

<style>
  .paper-and-pen {
    position: absolute;
    right: 7%;
    bottom: 9%;
    width: 240px;
    height: 180px;
  }

  .paper {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 34px 26px;
    border-radius: 3px;
    background-color: var(--paper);
    background-image: repeating-linear-gradient(
      180deg,
      transparent 0 22px,
      var(--paper-line) 22px 23px
    );
    background-position: 0 16px;
    box-shadow: 0 12px 24px var(--shadow);
    transform: rotate(-6deg);
    transition:
      background-color var(--theme-fade) ease,
      box-shadow var(--theme-fade) ease;
  }

  .line {
    height: 2px;
    border-radius: 1px;
    background: var(--paper-ink);
  }

  .pen {
    position: absolute;
    top: 120px;
    left: 40px;
    width: 200px;
    height: 10px;
    border-radius: 5px;
    background: var(--pen);
    box-shadow: 0 8px 12px var(--shadow);
    transform: rotate(-28deg);
    transition: background-color var(--theme-fade) ease;
  }

  .nib {
    position: absolute;
    top: 2px;
    left: -10px;
    width: 14px;
    height: 6px;
    border-radius: 3px 0 0 3px;
    background: var(--pen-tip);
  }

  .clip {
    position: absolute;
    top: -3px;
    right: 30px;
    width: 50px;
    height: 4px;
    border-radius: 2px;
    background: var(--pen-tip);
  }
</style>
