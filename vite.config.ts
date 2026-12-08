import adapter from "@sveltejs/adapter-static";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

import { deckData } from "./src/lib/decks/deck.vite.ts";

export default defineConfig({
  plugins: [
    // Turns data/<deck>/*.csv into `virtual:deck/<deck>`, and fails the build
    // on bad card data (R9.3, R11.7).
    deckData(),
    // Must come before sveltekit(): it rewrites <enhanced:img> before Svelte compiles it.
    enhancedImages(),
    sveltekit({
      adapter: adapter(),
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
    }),
  ],
  test: {
    environment: "node",
    expect: { requireAssertions: true },
    include: ["src/**/*.{test,spec}.ts"],
  },
});
