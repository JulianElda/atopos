export interface Card {
  adjectives: string[];
  /** Tarot name, e.g. "The Fool". Unique within a deck. */
  name: string;
  nouns: string[];
  /** Roman numeral as text: "0" for The Fool, never a number (R9.4). */
  numeral: string;
  /** One question per keyword of the three pools (R11.6). */
  questions: Record<string, string>;
  verbs: string[];
}

export interface Deck {
  cards: Card[];
  id: string;
}

export interface Draw {
  cardIndex: number;
  keywords: KeywordLine;
  question: string;
}

/** One keyword per pool, always in this order (R4.2). */
export type KeywordLine = [adjective: string, noun: string, verb: string];

export type PoolName = "adjectives" | "nouns" | "verbs";
