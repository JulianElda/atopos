declare module "virtual:deck/*" {
  import type { Deck } from "#lib/decks/deck.types.ts";

  const deck: Deck;
  export default deck;
}
