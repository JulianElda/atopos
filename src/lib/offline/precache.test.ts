import { expect, test } from "vitest";

import { precachePaths } from "./precache.ts";

test("q-3: the root page is precached as the site root, not as the worker script", () => {
  const paths = precachePaths([], [], [{ path: "" }]);

  expect(
    paths.map(
      (path) =>
        new URL(path, "https://atopos.julianelda.io/service-worker.js").href,
    ),
  ).toStrictEqual(["https://atopos.julianelda.io/"]);
});

test("q-3: precache paths resolve against the worker to the files the manifest names", () => {
  const paths = precachePaths(
    [{ path: "_app/immutable/entry/start.js" }],
    [{ path: "favicon.svg" }],
    [{ path: "about" }],
  );

  expect(
    paths.map(
      (path) =>
        new URL(path, "https://atopos.julianelda.io/service-worker.js").href,
    ),
  ).toStrictEqual([
    "https://atopos.julianelda.io/_app/immutable/entry/start.js",
    "https://atopos.julianelda.io/favicon.svg",
    "https://atopos.julianelda.io/about",
  ]);
});

test("q-7: only AVIF art and woff2 fonts are precached, not their fallbacks", () => {
  const paths = precachePaths(
    [
      { path: "_app/immutable/assets/fool.avif" },
      { path: "_app/immutable/assets/fool.webp" },
      { path: "_app/immutable/assets/fool.jpg" },
      { path: "_app/immutable/assets/cinzel.woff2" },
      { path: "_app/immutable/assets/cinzel.woff" },
      { path: "_app/immutable/entry/app.js" },
    ],
    [],
    [],
  );

  expect(paths).toStrictEqual([
    "_app/immutable/assets/fool.avif",
    "_app/immutable/assets/cinzel.woff2",
    "_app/immutable/entry/app.js",
  ]);
});
