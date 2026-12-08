import fc from "fast-check";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import type { Card, Deck } from "./deck.types.ts";

import { DeckDataError, readDeck, writeDeck } from "./deck.data.ts";

const rules = { cardCount: 22, poolSize: 5 };

// A valid deck: 22 cards, 15 different letter-only words each, one question
// per word. Words carry the card index so no card repeats one (R11.6).
const validDeck = fc
  .array(fc.stringMatching(/^[a-z]{1,8}$/), { maxLength: 15, minLength: 15 })
  .chain((stems) =>
    fc
      .tuple(
        fc.uniqueArray(fc.stringMatching(/^[A-Z][a-z ]{0,12}[a-z]$/), {
          maxLength: 22,
          minLength: 22,
        }),
        fc.array(
          fc.string({ minLength: 1 }).filter((s) => s.trim() === s && s !== ""),
          {
            maxLength: 15,
            minLength: 15,
          },
        ),
      )
      .map(([names, questions]): Deck => ({
        cards: names.map((name, c): Card => {
          const words = stems.map(
            (stem, w) => `${stem}${"x".repeat(c + 1)}${"y".repeat(w + 1)}`,
          );
          return {
            adjectives: words.slice(0, 5),
            name,
            nouns: words.slice(5, 10),
            numeral: c === 0 ? "0" : `${"I".repeat(Math.min(c, 3))}`,
            questions: Object.fromEntries(
              words.map((word, w) => [word, questions[w] ?? ""]),
            ),
            verbs: words.slice(10, 15),
          };
        }),
        id: "test",
      })),
  );

function problemsOf(cardsCsv: string, questionsCsv: string): string {
  try {
    readDeck("test", cardsCsv, questionsCsv, rules);
  } catch (error) {
    if (error instanceof DeckDataError) {
      return error.message;
    }
    throw error;
  }
  throw new Error("readDeck accepted invalid data");
}

test("the shipped rws-major data has 22 cards and 330 questions", () => {
  const deck = readDeck(
    "rws-major",
    readFileSync("data/rws-major/cards.csv", "utf8"),
    readFileSync("data/rws-major/questions.csv", "utf8"),
    rules,
  );

  expect(deck.cards).toHaveLength(22);
  expect(
    deck.cards.flatMap((card) => Object.keys(card.questions)),
  ).toHaveLength(330);
  expect(deck.cards[0]).toMatchObject({ name: "The Fool", numeral: "0" });
  expect(deck.cards[21]).toMatchObject({ name: "The World", numeral: "XXI" });
});

test("p8: writing a valid deck as the sheet exports it and reading it back gives the same deck", () => {
  fc.assert(
    fc.property(validDeck, (deck) => {
      const { cardsCsv, questionsCsv } = writeDeck(deck);

      expect(readDeck("test", cardsCsv, questionsCsv, rules)).toStrictEqual(
        deck,
      );
    }),
    { numRuns: 30 },
  );
});

test("p9: a pool without exactly 5 words fails and names the card and field", () => {
  fc.assert(
    fc.property(
      validDeck,
      fc.integer({ max: 9, min: 0 }),
      fc.integer({ max: 21, min: 0 }),
      (deck, size, c) => {
        fc.pre(size !== 5);
        const card = deck.cards[c] as Card;
        card.nouns = Array.from(
          { length: size },
          (_, i) => `extra${"z".repeat(i + 1)}`,
        );
        for (const word of card.nouns) {
          card.questions[word] = "Why?";
        }
        const { cardsCsv, questionsCsv } = writeDeck(deck);

        expect(problemsOf(cardsCsv, questionsCsv)).toContain(
          `card "${card.name}", field Nouns: expected 5 words, found ${size}`,
        );
      },
    ),
    { numRuns: 30 },
  );
});

test("p9: a card count other than 22 fails", () => {
  fc.assert(
    fc.property(validDeck, fc.integer({ max: 21, min: 1 }), (deck, keep) => {
      const { cardsCsv, questionsCsv } = writeDeck({
        ...deck,
        cards: deck.cards.slice(0, keep),
      });

      expect(problemsOf(cardsCsv, questionsCsv)).toContain(
        `expected 22 cards, found ${keep}`,
      );
    }),
    { numRuns: 30 },
  );
});

test("p9: a keyword that is not letters only fails and names the card and field", () => {
  fc.assert(
    fc.property(
      validDeck,
      fc.constantFrom("two words", "ice-cream", "x1", "naïve!"),
      (deck, bad) => {
        const card = deck.cards[3] as Card;
        card.verbs[2] = bad;
        card.questions[bad] = "Why?";
        const { cardsCsv, questionsCsv } = writeDeck(deck);

        expect(problemsOf(cardsCsv, questionsCsv)).toContain(
          `card "${card.name}", field Verbs: "${bad}" is not one word of letters only`,
        );
      },
    ),
    { numRuns: 20 },
  );
});

test("a repeated tarot name fails", () => {
  fc.assert(
    fc.property(validDeck, (deck) => {
      (deck.cards[5] as Card).name = (deck.cards[4] as Card).name;
      const { cardsCsv, questionsCsv } = writeDeck(deck);

      expect(problemsOf(cardsCsv, questionsCsv)).toContain(
        `card "${(deck.cards[4] as Card).name}", field Card: tarot name repeats`,
      );
    }),
    { numRuns: 10 },
  );
});

test("p11: a keyword with no question fails and names the card and keyword", () => {
  fc.assert(
    fc.property(validDeck, fc.integer({ max: 21, min: 0 }), (deck, c) => {
      const card = deck.cards[c] as Card;
      const { cardsCsv, questionsCsv } = writeDeck(deck);
      const word = card.adjectives[1] as string;
      const without = questionsCsv
        .split("\n")
        .filter((line) => !line.includes(`,Adjective,${word},`))
        .join("\n");

      expect(problemsOf(cardsCsv, without)).toContain(
        `card "${card.name}", keyword "${word}" (Adjectives): no question`,
      );
    }),
    { numRuns: 30 },
  );
});

test("p11: an empty question fails and names the card and keyword", () => {
  const { cardsCsv, questionsCsv } = writeDeck(
    readDeck(
      "rws-major",
      readFileSync("data/rws-major/cards.csv", "utf8"),
      readFileSync("data/rws-major/questions.csv", "utf8"),
      rules,
    ),
  );
  const emptied = questionsCsv.replace(
    /^'0,The Fool,Noun,journey,.*$/m,
    "'0,The Fool,Noun,journey,",
  );

  expect(problemsOf(cardsCsv, emptied)).toContain(
    'card "The Fool", keyword "journey": empty question',
  );
});

test("p11: a word repeated across a card's pools fails and names the card and keyword", () => {
  fc.assert(
    fc.property(validDeck, (deck) => {
      const card = deck.cards[7] as Card;
      card.verbs[0] = card.adjectives[0] as string;
      const { cardsCsv, questionsCsv } = writeDeck(deck);

      expect(problemsOf(cardsCsv, questionsCsv)).toContain(
        `card "${card.name}", keyword "${card.adjectives[0]}": repeats across its pools`,
      );
    }),
    { numRuns: 10 },
  );
});

test("r9.4: the numeral is read as text, with the sheet's leading apostrophe removed", () => {
  const deck = readDeck(
    "rws-major",
    readFileSync("data/rws-major/cards.csv", "utf8"),
    readFileSync("data/rws-major/questions.csv", "utf8"),
    rules,
  );

  expect(deck.cards.map((card) => card.numeral).slice(0, 3)).toStrictEqual([
    "0",
    "I",
    "II",
  ]);
});
