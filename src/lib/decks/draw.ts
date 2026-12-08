// The draw (R2.1, R2.2), keyword line (R4) and question (R11.1). Plain
// functions over an injected random source, so tests can seed them (P1–P4, P10).
// Nothing here knows which deck it draws from (R9.6).

import type { Card, Deck, Draw, KeywordLine } from "./deck.types.ts";

/** Returns a float in [0, 1), like Math.random. */
export type Random = () => number;

export function draw(deck: Deck, random: Random): Draw {
  const cardIndex = drawCardIndex(deck, random);
  const card = deck.cards[cardIndex] as Card;
  const keywords = pickKeywords(card, random);
  return {
    cardIndex,
    keywords,
    question: pickQuestion(card, keywords, random),
  };
}

/** Any card, uniformly, whatever came before: there is no previous-card input. */
export function drawCardIndex(deck: Deck, random: Random): number {
  return pickOne(
    deck.cards.map((_, i) => i),
    random,
  );
}

/**
 * One word from each pool, uniformly. A word that repeats an earlier slot is
 * re-picked from the rest of its pool (R4.4): drawing from the pool without
 * the clashing words gives the same odds as re-picking until it differs, and
 * always ends.
 */
export function pickKeywords(card: Card, random: Random): KeywordLine {
  const adjective = pickOne(card.adjectives, random);
  const noun = pickOne(
    card.nouns.filter((word) => word !== adjective),
    random,
  );
  const verb = pickOne(
    card.verbs.filter((word) => word !== adjective && word !== noun),
    random,
  );
  return [adjective, noun, verb];
}

export function pickOne<T>(items: readonly T[], random: Random): T {
  if (items.length === 0) {
    throw new Error("Cannot pick from an empty list");
  }
  // `random` stays below 1, but a seeded source may round up to it.
  const index = Math.min(Math.floor(random() * items.length), items.length - 1);
  return items[index] as T;
}

/** The question of one of the three keywords, picked uniformly (R11.1). */
export function pickQuestion(
  card: Card,
  keywords: KeywordLine,
  random: Random,
): string {
  const word = pickOne(keywords, random);
  const question = card.questions[word];
  if (question === undefined) {
    throw new Error(`No question for "${word}" on ${card.name}`);
  }
  return question;
}
