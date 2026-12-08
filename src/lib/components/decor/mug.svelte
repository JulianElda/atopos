<!-- Not interactive yet (R8.4 comes later): hidden from assistive tech (R8.6). -->
<div
  aria-hidden="true"
  class="mug">
  <div class="handle"></div>
  <div class="cup"></div>
  <div class="coffee"></div>
</div>

<style>
  .mug {
    position: absolute;
    top: 11%;
    right: 9%;
    width: 150px;
    height: 110px;
  }

  .handle {
    position: absolute;
    top: 30px;
    right: 0;
    width: 54px;
    height: 50px;
    border: 11px solid var(--mug);
    border-radius: 50%;
    box-shadow: 0 10px 18px var(--shadow);
  }

  .cup {
    position: absolute;
    top: 0;
    left: 0;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background: var(--mug);
    box-shadow: 0 14px 26px var(--shadow);
  }

  .coffee {
    position: absolute;
    top: 14px;
    left: 14px;
    width: 82px;
    height: 82px;
    border-radius: 50%;
    background: var(--coffee);
    box-shadow:
      inset 0 0 0 4px var(--crema),
      inset 0 6px 14px rgba(0, 0, 0, 0.35);
  }

  .handle,
  .cup,
  .coffee {
    transition:
      background-color var(--theme-fade) ease,
      border-color var(--theme-fade) ease,
      box-shadow var(--theme-fade) ease;
  }
</style>
