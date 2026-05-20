import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";

import { defaultCache } from "@serwist/next/worker";
import { CacheFirst, ExpirationPlugin, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Phase 2A — App shell & static asset caching only.
 *
 * Strategy summary:
 * - Precache build output (Next.js bundles, hashed assets) so installed PWA
 *   launches instantly even on flaky networks.
 * - CacheFirst for our PWA icons and notification sounds (long-lived, deploy-busted).
 * - Everything else falls through to network-only via runtimeCaching defaults.
 *
 * IMPORTANT: API routes, mutations, auth, and order placement are NOT cached.
 * Staff POS behavior is identical to non-PWA. See Phase 2B in
 * docs/pwa-strategy.md for the customer-portal cache plan (deferred).
 */
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: /^\/icons\/.*\.(?:png|svg|webp)$/i,
      handler: new CacheFirst({
        cacheName: "pos-icons",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          }),
        ],
      }),
    },
    {
      matcher: /^\/sounds\/.*\.(?:mp3|wav|ogg)$/i,
      handler: new CacheFirst({
        cacheName: "pos-sounds",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 8,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          }),
        ],
      }),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
