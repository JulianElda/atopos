// Serves `virtual:deck/<id>` from data/<id>/{cards,questions}.csv. A deck that
// fails readDeck() throws here, which fails `vite build` and shows the error
// overlay in `vite dev` (R9.3, R11.7). Zod and the CSV reader stay out of the
// client bundle: the page imports plain JSON.

import type { Plugin } from "vite";

import { readFileSync } from "node:fs";
import path from "node:path";

import type { DeckRules } from "./deck.data.ts";

import { readDeck } from "./deck.data.ts";

const PREFIX = "virtual:deck/";
const RESOLVED = `\0${PREFIX}`;

/** Every deck the app ships, with the shape its data must have. */
export const DECKS: Record<string, DeckRules> = {
  "rws-major": { cardCount: 22, poolSize: 5 },
};

export function deckData(dataDir = "data"): Plugin {
  return {
    load(id) {
      if (!id.startsWith(RESOLVED)) {
        return;
      }
      const deckId = id.slice(RESOLVED.length);
      const rules = DECKS[deckId];
      if (rules === undefined) {
        throw new Error(`Unknown deck "${deckId}"`);
      }

      const cardsPath = path.resolve(dataDir, deckId, "cards.csv");
      const questionsPath = path.resolve(dataDir, deckId, "questions.csv");
      this.addWatchFile(cardsPath);
      this.addWatchFile(questionsPath);

      const deck = readDeck(
        deckId,
        readFileSync(cardsPath, "utf8"),
        readFileSync(questionsPath, "utf8"),
        rules,
      );
      return `export default ${JSON.stringify(deck)};`;
    },
    name: "atopos:deck-data",
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : undefined;
    },
  };
}
