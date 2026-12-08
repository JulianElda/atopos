// What the service worker caches on install (Q-3, R2.5). Pure, so it can be
// tested without a worker: see src/service-worker/index.ts.

export interface ManifestEntry {
  path: string;
}

// enhanced-img writes each card in AVIF, WebP and JPEG, and fontsource ships
// woff2 with a woff fallback. Every browser Atopos supports (Q-7) picks AVIF
// and woff2, so the fallbacks are left for the network.
const NOT_NEEDED = /\.(?:jpe?g|png|webp|woff)$/;

/**
 * The URLs to precache, relative to the worker. `$app/manifest` paths are
 * relative to the base path, which is where the worker script lives, so they
 * resolve as they are, except the root page: its path is "", and a request
 * for "" resolves to the worker script itself. "./" is the base path.
 */
export function precachePaths(
  immutable: readonly ManifestEntry[],
  assets: readonly ManifestEntry[],
  prerendered: readonly ManifestEntry[],
): string[] {
  return [
    ...immutable
      .map(({ path }) => path)
      .filter((path) => !NOT_NEEDED.test(path)),
    ...assets.map(({ path }) => path),
    ...prerendered.map(({ path }) => (path === "" ? "./" : path)),
  ];
}
