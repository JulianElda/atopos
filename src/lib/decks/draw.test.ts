import fc from "fast-check";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import type { Card } from "./deck.types.ts";

import { scripted, seeded } from "../../test/seeded.ts";
import { readDeck } from "./deck.data.ts";
import {
  draw,
  drawCardIndex,
  pickKeywords,
  pickOne,
  pickQuestion,
} from "./draw.ts";

const deck = readDeck(
  "rws-major",
  readFileSync("data/rws-major/cards.csv", "utf8"),
  readFileSync("data/rws-major/questions.csv", "utf8"),
  { cardCount: 22, poolSize: 5 },
);

test("p1: for any seed, a draw returns one of the 22 cards", () => {
  fc.assert(
    fc.property(fc.integer(), (seed) => {
      const result = draw(deck, seeded(seed));

      expect(result.cardIndex).toBeGreaterThanOrEqual(0);
      expect(result.cardIndex).toBeLessThan(22);
    }),
  );
});

test("p2: the draw takes no previous card, and every card comes up over many seeds", () => {
  expect(drawCardIndex).toHaveLength(2);
  const seen = new Set<number>();
  for (let seed = 0; seed < 2000; seed += 1) {
    seen.add(drawCardIndex(deck, seeded(seed)));
  }

  expect(seen.size).toBe(22);
});

test("p3: the keyword line is adjective, noun, verb from the card's own pools, in order", () => {
  fc.assert(
    fc.property(fc.integer(), fc.integer({ max: 21, min: 0 }), (seed, c) => {
      const card = deck.cards[c] as Card;
      const [adjective, noun, verb] = pickKeywords(card, seeded(seed));

      expect(card.adjectives).toContain(adjective);
      expect(card.nouns).toContain(noun);
      expect(card.verbs).toContain(verb);
    }),
  );
});

test("p4: every combination of three different words is reachable, for every card", () => {
  for (const card of deck.cards) {
    const lines = new Set<string>();
    for (const a of [0, 1, 2, 3, 4]) {
      for (const n of [0, 1, 2, 3, 4]) {
        for (const v of [0, 1, 2, 3, 4]) {
          lines.add(
            pickKeywords(
              card,
              scripted([(a + 0.5) / 5, (n + 0.5) / 5, (v + 0.5) / 5]),
            ).join(" "),
          );
        }
      }
    }

    expect(lines.size).toBe(125);
  }
});

test("p4: a word shared between pools never repeats in a line, and every other line is reachable", () => {
  const card: Card = {
    adjectives: ["open", "quiet"],
    name: "Test",
    nouns: ["open", "calm"],
    numeral: "I",
    questions: {},
    verbs: ["open", "calm", "wait"],
  };
  const lines = new Set<string>();
  for (let seed = 0; seed < 3000; seed += 1) {
    const line = pickKeywords(card, seeded(seed));
    expect(new Set(line).size).toBe(3);
    lines.add(line.join(" "));
  }

  expect([...lines].toSorted()).toStrictEqual([
    "open calm wait",
    "quiet calm open",
    "quiet calm wait",
    "quiet open calm",
    "quiet open wait",
  ]);
});

test("p10: the question shown is the card's question for one of the three keywords shown", () => {
  fc.assert(
    fc.property(fc.integer(), (seed) => {
      const result = draw(deck, seeded(seed));
      const card = deck.cards[result.cardIndex] as Card;

      expect(result.keywords.map((word) => card.questions[word])).toContain(
        result.question,
      );
    }),
  );
});

test("pickQuestion can pick the question of each of the three keywords", () => {
  const card = deck.cards[0] as Card;

  expect(
    [0.1, 0.5, 0.9].map((r) =>
      pickQuestion(card, ["fresh", "journey", "leap"], scripted([r])),
    ),
  ).toStrictEqual([
    "What part of your usual day would look different if you saw it with fresh eyes tomorrow?",
    "If this season of your life were a journey, what would you pack, and what would you leave behind?",
    "Where are you waiting for certainty before you leap?",
  ]);
});

test("pickOne stays in range when the random source returns exactly 1", () => {
  expect(pickOne(["a", "b", "c"], () => 1)).toBe("c");
});
