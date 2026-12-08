// The table's state machine, as in the prototype: a stage name drives every
// position and fade, and timers step through a fixed timeline (R2.3, R5.6).
// Pure functions; the timers live in the component.

import type { Draw } from "../decks/deck.types.ts";

export type Stage =
  | "drawn"
  | "flipped"
  | "gather"
  | "lift"
  | "meet"
  | "riffle1"
  | "riffle2"
  | "riffle3"
  | "riffle4"
  | "settle"
  | "shown"
  | "table";

export interface StageState {
  draw: Draw | undefined;
  stage: Stage;
}

export type Step = readonly [atMs: number, stage: Stage];

/** Click to card face up and text in: 1250 ms (R6.2: under 1.5 s). */
export const DRAW_TIMELINE: readonly Step[] = [
  [0, "lift"],
  [40, "drawn"],
  [700, "flipped"],
  [1250, "shown"],
];

/** Text out, deck to card, riffle, back to the centre: 2600 ms (R6.2: under 3 s). */
export const GATHER_TIMELINE: readonly Step[] = [
  [0, "gather"],
  [600, "meet"],
  [1280, "riffle1"],
  [1480, "riffle2"],
  [1680, "riffle3"],
  [1880, "riffle4"],
  [2100, "settle"],
  [2600, "table"],
];

export const INITIAL_STATE: StageState = { draw: undefined, stage: "table" };

/** Only the table spread and a revealed card take input (R6.1). */
export function acceptsInput(stage: Stage): boolean {
  return stage === "table" || stage === "shown";
}

/** Moves to a timeline step. Reaching the table drops the draw (P5). */
export function advance(state: StageState, stage: Stage): StageState {
  return stage === "table" ? INITIAL_STATE : { ...state, stage };
}

/** The stage a running timeline ends on: where a hidden tab jumps to (R6.4). */
export function endOf(timeline: readonly Step[]): Stage {
  const last = timeline.at(-1);
  if (last === undefined) {
    throw new Error("Empty timeline");
  }
  return last[1];
}

export function isRiffle(stage: Stage): boolean {
  return stage.startsWith("riffle");
}

/** The revealed card was clicked: reshuffle (R5.1). */
export function pressCard(state: StageState): {
  state: StageState;
  timeline: readonly Step[] | undefined;
} {
  if (state.stage === "shown") {
    return { state: { ...state, stage: "gather" }, timeline: GATHER_TIMELINE };
  }
  return { state, timeline: undefined };
}

/**
 * The deck was clicked. On the table it draws `next`; on a revealed card it
 * starts the reshuffle (R5.1); mid-animation it does nothing (R6.1).
 */
export function pressDeck(
  state: StageState,
  next: Draw,
): { state: StageState; timeline: readonly Step[] | undefined } {
  if (state.stage === "table") {
    return { state: { draw: next, stage: "lift" }, timeline: DRAW_TIMELINE };
  }
  return pressCard(state);
}
