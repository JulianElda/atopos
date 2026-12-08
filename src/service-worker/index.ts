// Caches the whole app on the first visit, so a draw, reveal, reshuffle or
// theme change never needs the network again (Q-3, R2.5).

import { version } from "$app/env";
import { assets, immutable, prerendered } from "$app/manifest";
import { self } from "$app/service-worker";

const CACHE = `atopos-${version}`;

// enhanced-img writes each card in AVIF, WebP and JPEG, and fontsource ships
// woff2 with a woff fallback. Every browser Atopos supports (Q-7) picks AVIF
// and woff2, so the fallbacks are left for the network.
const NOT_NEEDED = /\.(?:jpe?g|png|webp|woff)$/;

const PRECACHE = [
  ...immutable.map(({ path }) => path).filter((path) => !NOT_NEEDED.test(path)),
  ...assets.map(({ path }) => path),
  ...prerendered.map(({ path }) => path),
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (
    request.method !== "GET" ||
    new URL(request.url).origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request, {
        ignoreSearch: request.mode === "navigate",
      });
      if (cached) {
        return cached;
      }

      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        // Offline and not cached: a navigation still gets the table.
        const page =
          request.mode === "navigate" ? await cache.match("/") : undefined;
        if (page) {
          return page;
        }
        throw error;
      }
    })(),
  );
});
