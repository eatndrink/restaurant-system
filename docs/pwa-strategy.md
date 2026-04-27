# PWA Strategy — RFC POS

This document captures the multi-phase plan for turning RFC POS into a Progressive Web App. Phase 1 and 2A are implemented. Phase 2B and 2C are deferred and documented here so we know exactly what to do when the customer interface and campaign systems land.

## Why we're doing this

Two audiences benefit from PWA installability:

1. **Staff** — installs the POS to a tablet/desktop home screen for an app-like, full-screen experience. Updates ship instantly without an app store. No native app needed.
2. **Customers (upcoming)** — outlet-slug routes (e.g. `/o/<slug>`) where customers log in, browse the menu, place orders, and track status. PWA install gives them a home-screen icon and (later) push notifications for campaigns and promos.

We are intentionally **not** building a separate Expo/React Native app. The Next.js app already has the routing, auth, and realtime stack; a PWA reuses all of it.

## How a PWA differs from a native app

A PWA is still HTML/CSS/JS running in a sandboxed browser window. It is **not** compiled to Kotlin/Swift, **not** distributed via stores, and **not** installed as a binary. The OS just stores a shortcut and renders the site without browser chrome.

| Aspect       | PWA                                  | Expo / React Native          |
| ------------ | ------------------------------------ | ---------------------------- |
| Runtime      | Browser engine (V8 / JavaScriptCore) | Native runtime + JS bridge   |
| Distribution | URL → "Install" prompt               | App Store / Play Store       |
| Native APIs  | Limited (Web APIs only)              | Full native access           |
| Updates      | Instant on refresh                   | Store review (or EAS Update) |
| Cost         | Free                                 | $99/yr Apple + $25 Google    |

## Phase 1 — Installability (DONE)

Goal: the app becomes installable on Android, iOS (Add-to-Home-Screen), and desktop, with branded icons and theme color.

Implemented:

- Web manifest with brand color `#FFCA2E`, standalone display, all required icons → [app/manifest.ts](../app/manifest.ts)
- Apple web app metadata, theme color, and icon links → [app/layout.tsx](../app/layout.tsx)
- Branded icon set → [public/icons/android/](../public/icons/android), [public/icons/ios/](../public/icons/ios)
- Install banner UX (Android `beforeinstallprompt` + iOS Add-to-Home guidance) → [components/common/PWAInstallPrompt.tsx](../components/common/PWAInstallPrompt.tsx)
- Reusable lifecycle hook for install state → [lib/client/hooks/pwa/usePWAInstall.ts](../lib/client/hooks/pwa/usePWAInstall.ts)
- Service worker registration hook → [lib/client/hooks/pwa/useServiceWorkerRegistration.ts](../lib/client/hooks/pwa/useServiceWorkerRegistration.ts)

### Install lifecycle policy

- **First visit**: show banner once browser fires `beforeinstallprompt` (Android/desktop) or always on iOS Safari.
- **"Later"**: hide for 7 days via `localStorage["pwa-install-dismissed-at"]`.
- **Install accepted**: persist `localStorage["pwa-installed"] = "true"` on the `appinstalled` event; never auto-prompt again on this browser.
- **Currently running standalone**: hide banner (we're already an installed PWA).
- **Uninstalled later**: the next page load fires `beforeinstallprompt` again because the browser only fires it for installable (i.e. not-installed) origins. Our hook treats that event as proof of uninstall and clears `pwa-installed` automatically — no stuck state.
- **Future Settings page**: import `usePWAInstall()` and render an "Install on home screen" button bound to `promptInstall()` / iOS instructions. Use `resetDismissal()` if you want to bypass the cool-down.

## Phase 2A — App shell & static asset caching (DONE)

Goal: launch the installed PWA instantly even on flaky networks. Cache only assets that change with a deploy. **Do not** cache any API routes or mutations.

Implemented with [Serwist](https://serwist.pages.dev/) (the maintained successor to `next-pwa`, compatible with Next 15 + Turbopack):

- `@serwist/next` integration in [next.config.js](../next.config.js)
- Service worker source in [app/sw.ts](../app/sw.ts) (compiled to `public/sw.js` at build time, gitignored)
- Update detection: when a new SW is waiting, the user gets a "New version available — Refresh to load the latest update." toast and the page reloads automatically once the new SW takes control.

### Cache rules in effect

| Pattern                                                       | Strategy                                                | Why                                             |
| ------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| Next.js precache manifest (build output, hashed JS/CSS/fonts) | Precache                                                | Hashes change on deploy; safe to cache forever. |
| `/icons/**`                                                   | CacheFirst, 30d                                         | PWA icons. Deploy-busted.                       |
| `/sounds/**`                                                  | CacheFirst, 30d                                         | Notification sounds. Rarely change.             |
| Everything else (API, HTML, mutations, auth)                  | Network-only (Serwist `defaultCache` + browser default) | Staff POS behavior unchanged.                   |

### Why this is safe for the staff POS

- All `POST` / `PUT` / `PATCH` / `DELETE` requests are never cached. Mutations always hit the network or fail loudly.
- All `/api/**` routes go to network. Live order data, sessions, cash book, auth tokens are never served stale.
- Realtime sockets are unaffected — the SW does not intercept WebSocket traffic.
- Worst-case failure mode: a stale JS bundle is served exactly once, then the update toast triggers a reload.

### How to verify after deploy

1. Build: `bun run build` (Serwist generates `public/sw.js`).
2. Serve: `bun run start`.
3. Open Chrome DevTools → Application → Service Workers; confirm `sw.js` is activated.
4. Application → Manifest; confirm name, icons, theme color, "Installable: yes".
5. Lighthouse → PWA audit; should pass with installable + offline-ready.
6. On Android Chrome, the install banner / address-bar icon should appear.
7. On iOS Safari, our in-app banner instructs the user to use Share → Add to Home Screen.

---

## Phase 2B — Customer route caching (DEFERRED)

**When to implement:** after the customer-facing routes (`/o/<outlet-slug>/...`) are scaffolded.

**Goal:** make the customer browse experience feel instant on weak networks, without compromising data integrity.

### Proposed cache rules

| Customer route / pattern                                             | Strategy                                     | Rationale                                                                                |
| -------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /api/tenants/:slug/public` (outlet info)                        | StaleWhileRevalidate, 1h                     | Changes rarely; instant load is more important than freshness.                           |
| `GET /api/menu?tenantId=...` (public menu)                           | StaleWhileRevalidate, 15m                    | Customer browse feels instant; sockets push live updates if a price changes mid-session. |
| Cloudinary product images (`res.cloudinary.com/...`)                 | StaleWhileRevalidate, 30d                    | Images are versioned; safe to keep around.                                               |
| Customer HTML pages (`/o/:slug`, `/o/:slug/menu`, `/o/:slug/orders`) | NetworkFirst (3s timeout), fallback to cache | Always try fresh; if offline, show last-seen page instead of blank.                      |
| `GET /api/orders?customerId=me` (own orders)                         | NetworkFirst (3s timeout), fallback to cache | Same as above; sockets will push live status when reconnected.                           |

### What we will explicitly **never** cache (defense in depth)

- All staff POS routes: `/dashboard`, `/orders`, `/tables`, `/inventory`, `/settings`, `/admin/**`, `/cash-book`, `/history`.
- All `/api/auth/**`, `/api/sessions/**`, `/api/cash-book/**`.
- Any non-GET HTTP method.
- Any request with an `Authorization` header (catch-all).

### Optional: Background Sync for customer order placement

If a customer taps "Place Order" while offline, queue the request in IndexedDB and replay when the network returns. **This applies to customer routes only.** Staff POS must always fail loudly on offline mutations to avoid duplicate orders / financial inconsistencies.

### Decision points to confirm before implementing 2B

1. Final URL shape for customer routes (e.g. `/o/<slug>` vs `/customer/<slug>`).
2. How customer auth differs from staff JWT (cookie? scoped token?).
3. Whether to support fully offline menu browsing or keep it network-first only.

---

## Phase 2C — Web Push Notifications (DEFERRED)

**When to implement:** alongside the campaign / promo system (after customer auth is in place).

**Goal:** send notifications like "50% off ends tonight — use code `WEEKEND50`" and per-customer order updates, even when the app is closed.

### Required pieces

1. **VAPID keypair** (server-side, env-managed). Generated once with `web-push generate-vapid-keys`.
2. **Service worker push handler** in [app/sw.ts](../app/sw.ts):
   - `push` event → `self.registration.showNotification(...)`
   - `notificationclick` event → focus existing window or open a deep link
3. **Subscription endpoint:** `POST /api/push/subscribe` accepting `PushSubscription` JSON, persisting per-customer in a new `PushSubscription` table (tenant-scoped).
4. **Permission UX:** ask only after the customer signals interest (e.g. after they place their first order or opt in on a settings page). **Never** ask on first page load — guarantees a "Block" click.
5. **Broadcast service:** server-side helper that fans out a campaign payload to all valid subscriptions for a tenant, pruning expired subscriptions on 410 Gone responses.
6. **Admin UI:** simple campaign composer (title, body, deep-link URL, schedule). Reuses existing admin layout.

### Platform notes

- Android Chrome / Edge: full support, ask-after-engagement is best practice.
- iOS Safari: only works on **iOS 16.4+** AND the user must have **installed the PWA** to home screen. Always installed-first, push second.
- Desktop Chrome / Edge: full support.

### Database sketch (when implementing)

```prisma
model PushSubscription {
  id          String   @id @default(cuid())
  tenantId    String
  userId      String   // customer
  endpoint    String   @unique
  p256dh      String
  auth        String
  userAgent   String?
  createdAt   DateTime @default(now())
  lastSentAt  DateTime?
  failureCount Int     @default(0)

  tenant      Tenant   @relation(...)
  user        User     @relation(...)

  @@index([tenantId, userId])
}
```

### Privacy / safety

- Customer must explicitly opt in.
- Provide a clear "Manage notifications" toggle in customer settings.
- Never send marketing pushes to staff accounts.
- Respect quiet hours and rate limits per tenant.

---

## Maintenance

- After each deploy, the SW auto-updates and shows the refresh toast. No manual cache busting.
- To force-clear caches in dev: DevTools → Application → Service Workers → Unregister, then hard reload.
- If `app/sw.ts` is changed, rebuild to regenerate `public/sw.js`.
- Re-run `npx repocards index` after large changes to keep the agent guide current.
