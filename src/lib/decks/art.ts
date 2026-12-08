// Card art, one file per card at src/lib/decks/<deck>/art/<nn>-<slug>.jpg,
// matched to a card by the slug of its tarot name, not by position, so
// reordering the sheet cannot put the wrong picture on a card. The number only
// sorts the folder. enhanced-img builds AVIF and WebP at 384px wide: twice the
// 192px the face shows.

import type { Picture } from "@sveltejs/enhanced-img";

import type { Card } from "./deck.types.ts";

const pictures = import.meta.glob<Picture>("./*/art/*.jpg", {
  eager: true,
  import: "default",
  query: "?enhanced&w=384",
});

/** The card's art, or undefined when it has none yet (R9.5). */
export function artFor(deckId: string, card: Card): Picture | undefined {
  const suffix = `-${slugOf(card.name)}.jpg`;
  const path = Object.keys(pictures).find(
    (key) => key.startsWith(`./${deckId}/art/`) && key.endsWith(suffix),
  );
  return path === undefined ? undefined : pictures[path];
}

export function slugOf(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(/[^a-z]+/g, "-")
    .replaceAll(/^-|-$/g, "");
}
