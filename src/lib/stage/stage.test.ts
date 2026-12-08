import fc from "fast-check";
import { expect, test } from "vitest";

import type { Draw } from "../decks/deck.types.ts";
import type { Stage, StageState } from "./stage.ts";

import {
  acceptsInput,
  advance,
  DRAW_TIMELINE,
  endOf,
  GATHER_TIMELINE,
  INITIAL_STATE,
  pressCard,
  pressDeck,
} from "./stage.ts";

const someDraw: Draw = {
  cardIndex: 3,
  keywords: ["ripe", "harvest", "share"],
  question: "Why?",
};

const animating = fc.constantFrom<Stage>(
  ...[...DRAW_TIMELINE, ...GATHER_TIMELINE]
    .map(([, stage]) => stage)
    .filter((s) => !acceptsInput(s)),
);

function play(
  state: StageState,
  timeline: readonly (readonly [number, Stage])[],
): StageState {
  let current = state;
  for (const [, stage] of timeline) {
    current = advance(current, stage);
  }
  return current;
}

test("p5: from the table, draw then reshuffle returns to the state on open", () => {
  fc.assert(
    fc.property(fc.integer({ max: 21, min: 0 }), (cardIndex) => {
      const drawn = pressDeck(INITIAL_STATE, { ...someDraw, cardIndex });
      expect(drawn.timeline).toBe(DRAW_TIMELINE);
      const shown = play(drawn.state, DRAW_TIMELINE);
      expect(shown).toStrictEqual({
        draw: { ...someDraw, cardIndex },
        stage: "shown",
      });

      const gathered = pressCard(shown);
      expect(gathered.timeline).toBe(GATHER_TIMELINE);
      expect(play(gathered.state, GATHER_TIMELINE)).toStrictEqual(
        INITIAL_STATE,
      );
    }),
  );
});

test("p5: reshuffling from the corner deck also returns to the state on open", () => {
  const shown = play(pressDeck(INITIAL_STATE, someDraw).state, DRAW_TIMELINE);
  const gathered = pressDeck(shown, { ...someDraw, cardIndex: 9 });

  expect(gathered.timeline).toBe(GATHER_TIMELINE);
  expect(play(gathered.state, GATHER_TIMELINE)).toStrictEqual(INITIAL_STATE);
});

test("p6: a press on the deck or card during an animation leaves the state unchanged", () => {
  fc.assert(
    fc.property(animating, (stage) => {
      const state: StageState = { draw: someDraw, stage };

      expect(pressDeck(state, { ...someDraw, cardIndex: 0 })).toStrictEqual({
        state,
        timeline: undefined,
      });
      expect(pressCard(state)).toStrictEqual({ state, timeline: undefined });
      expect(acceptsInput(stage)).toBe(false);
    }),
  );
});

test("a press on the card while the table spread is shown does nothing", () => {
  expect(pressCard(INITIAL_STATE)).toStrictEqual({
    state: INITIAL_STATE,
    timeline: undefined,
  });
});

test("r6.2: a draw shows its text within 1.5 s and a reshuffle ends within 3 s", () => {
  expect(DRAW_TIMELINE.at(-1)?.[0]).toBeLessThanOrEqual(1500);
  expect(GATHER_TIMELINE.at(-1)?.[0]).toBeLessThanOrEqual(3000);
});

test("r6.4: a hidden tab jumps to the end of the running timeline", () => {
  expect(endOf(DRAW_TIMELINE)).toBe("shown");
  expect(endOf(GATHER_TIMELINE)).toBe("table");
});
