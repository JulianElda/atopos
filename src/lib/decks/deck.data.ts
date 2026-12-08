// Reads a deck from the two CSV files the card sheet exports, and checks it
// (R9.1–R9.4, R11.6, R11.7). Runs at build time only: see deck.vite.ts.

import { z } from "zod";

import type { CsvRow } from "../csv.utils.ts";
import type { Card, Deck, PoolName } from "./deck.types.ts";

import { parseCsv, stringifyCsv } from "../csv.utils.ts";

export interface DeckRules {
  cardCount: number;
  poolSize: number;
}

export const POOLS: { column: string; pool: PoolName; type: string }[] = [
  { column: "Adjectives", pool: "adjectives", type: "Adjective" },
  { column: "Nouns", pool: "nouns", type: "Noun" },
  { column: "Verbs", pool: "verbs", type: "Verb" },
];

const CARD_HEADER = ["#", "Card", "Adjectives", "Nouns", "Verbs"];
const QUESTION_HEADER = ["#", "Card", "Type", "Keyword", "Question"];

const cardRow = z.object({
  "#": z.string(),
  Adjectives: z.string(),
  Card: z.string(),
  Nouns: z.string(),
  Verbs: z.string(),
});

const questionRow = z.object({
  "#": z.string(),
  Card: z.string(),
  Keyword: z.string(),
  Question: z.string(),
  Type: z.string(),
});

const keyword = z.string().regex(/^\p{L}+$/u);

export class DeckDataError extends Error {
  constructor(deckId: string, problems: string[]) {
    super(
      `Card data for deck "${deckId}" is invalid:\n${problems.map((p) => `  - ${p}`).join("\n")}`,
    );
    this.name = "DeckDataError";
  }
}

/**
 * Builds a deck from the sheet's two CSV exports, or throws a DeckDataError
 * that names every bad card and field.
 */
export function readDeck(
  id: string,
  cardsCsv: string,
  questionsCsv: string,
  rules: DeckRules,
): Deck {
  const problems: string[] = [];
  const cards = readCards(parseCsv(cardsCsv), rules, problems);
  attachQuestions(cards, parseCsv(questionsCsv), problems);

  if (cards.length !== rules.cardCount) {
    problems.unshift(
      `expected ${rules.cardCount} cards, found ${cards.length}`,
    );
  }
  if (problems.length > 0) {
    throw new DeckDataError(id, problems);
  }
  return { cards, id };
}

/** The inverse of readDeck: the deck as the sheet would export it (P8). */
export function writeDeck(deck: Deck): {
  cardsCsv: string;
  questionsCsv: string;
} {
  const cardRows = deck.cards.map((card) => ({
    "#": exportNumeral(card.numeral),
    Adjectives: card.adjectives.join(", "),
    Card: card.name,
    Nouns: card.nouns.join(", "),
    Verbs: card.verbs.join(", "),
  }));
  const questionRows = deck.cards.flatMap((card) =>
    POOLS.flatMap(({ pool, type }) =>
      card[pool].map((word) => ({
        "#": exportNumeral(card.numeral),
        Card: card.name,
        Keyword: word,
        Question: card.questions[word] ?? "",
        Type: type,
      })),
    ),
  );
  return {
    cardsCsv: stringifyCsv(CARD_HEADER, cardRows),
    questionsCsv: stringifyCsv(QUESTION_HEADER, questionRows),
  };
}

function attachQuestions(
  cards: Card[],
  rows: CsvRow[],
  problems: string[],
): void {
  const byName = new Map(cards.map((card) => [card.name, card]));

  for (const [i, raw] of rows.entries()) {
    const parsed = questionRow.safeParse(raw);
    if (!parsed.success) {
      problems.push(
        `questions row ${i + 2}: missing column ${columnsOf(parsed.error)}`,
      );
      continue;
    }
    const row = parsed.data;
    const card = byName.get(row.Card.trim());
    const word = row.Keyword.trim();
    const label = `card "${row.Card.trim()}", keyword "${word}"`;
    const pool = POOLS.find((p) => p.type === row.Type.trim())?.pool;

    if (card === undefined) {
      problems.push(
        `${label}: question for a card that is not in the cards sheet`,
      );
    } else if (pool === undefined || !card[pool].includes(word)) {
      problems.push(
        `${label}: question for a ${row.Type.trim() || "keyword"} the card does not have`,
      );
    } else if (Object.hasOwn(card.questions, word)) {
      problems.push(`${label}: more than one question`);
    } else if (row.Question.trim() === "") {
      problems.push(`${label}: empty question`);
    } else {
      card.questions[word] = row.Question.trim();
    }
  }

  for (const card of cards) {
    for (const { column, pool } of POOLS) {
      for (const word of card[pool]) {
        if (
          !Object.hasOwn(card.questions, word) &&
          !rowsMention(rows, card, word)
        ) {
          problems.push(
            `card "${card.name}", keyword "${word}" (${column}): no question`,
          );
        }
      }
    }
  }
}

function columnsOf(error: z.ZodError): string {
  return error.issues.map((issue) => issue.path.join(".")).join(", ");
}

function exportNumeral(numeral: string): string {
  return /^\d+$/.test(numeral) ? `'${numeral}` : numeral;
}

function readCards(
  rows: CsvRow[],
  rules: DeckRules,
  problems: string[],
): Card[] {
  const names = new Set<string>();
  const cards: Card[] = [];

  for (const [i, raw] of rows.entries()) {
    const parsed = cardRow.safeParse(raw);
    if (!parsed.success) {
      problems.push(
        `cards row ${i + 2}: missing column ${columnsOf(parsed.error)}`,
      );
      continue;
    }
    const row = parsed.data;
    const name = row.Card.trim();
    const label = `card "${name || `row ${i + 2}`}"`;

    if (name === "") {
      problems.push(`${label}, field Card: empty tarot name`);
    } else if (names.has(name)) {
      problems.push(`${label}, field Card: tarot name repeats`);
    }
    names.add(name);

    const card: Card = {
      adjectives: [],
      name,
      nouns: [],
      numeral: readNumeral(row["#"]),
      questions: {},
      verbs: [],
    };
    for (const { column, pool } of POOLS) {
      const words = splitPool(row[column as keyof typeof row]);
      if (words.length !== rules.poolSize) {
        problems.push(
          `${label}, field ${column}: expected ${rules.poolSize} words, found ${words.length}`,
        );
      }
      for (const word of words) {
        if (!keyword.safeParse(word).success) {
          problems.push(
            `${label}, field ${column}: "${word}" is not one word of letters only`,
          );
        }
      }
      card[pool] = words;
    }
    const seen = new Set<string>();
    for (const word of [...card.adjectives, ...card.nouns, ...card.verbs]) {
      if (seen.has(word)) {
        problems.push(`${label}, keyword "${word}": repeats across its pools`);
      }
      seen.add(word);
    }
    cards.push(card);
  }
  return cards;
}

/** The sheet stores The Fool's numeral as '0 so it stays text (R9.4). */
function readNumeral(value: string): string {
  return value.trim().replace(/^'/, "");
}

/** True when a question row names this keyword, even if it was rejected above. */
function rowsMention(rows: CsvRow[], card: Card, word: string): boolean {
  return rows.some(
    (row) => row.Card?.trim() === card.name && row.Keyword?.trim() === word,
  );
}

function splitPool(value: string): string[] {
  return value
    .split(",")
    .map((word) => word.trim())
    .filter((word) => word !== "");
}
