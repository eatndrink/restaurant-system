# Self-Service Display Board

## Overview

Self-service counter experience for RFC POS: staff takes orders at counter, customer receives a token number, and an LCD display board shows real-time order statuses (Preparing vs Ready for Pickup). Standard fast-food counter model.

---

## Architecture Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Service Model | Display Board Only | Staff takes orders as usual; customer watches display for token |
| Token Format | Simple number (001) | Derived from `sessionSequence`, resets per business session |
| Display Layout | Two-column grid | "Preparing" / "Ready for Pickup" with highlighted ready tokens |
| Audio Notifications | Chime + text-to-speech | Browser Web Audio API + speechSynthesis |
| Workflow | New `SELF_SERVICE` template | CONFIRMED -> READY -> COMPLETED (3-step) |
| Display Auth | Dedicated Display PIN | Separate from user PINs, per-tenant, 30-day JWT session |
| Order Types on Display | TAKEAWAY + DINE_IN | DELIVERY orders excluded from display |
| Token Reset | Per business session | Uses existing `sessionSequence` field |

---

## Workflow: SELF_SERVICE Template

```
CONFIRMED ──→ READY ──→ COMPLETED
     │            │
     └──→ CANCELLED ←──┘
```

### Status → Display Mapping

| Internal Status | Display Column | Customer Meaning |
|---|---|---|
| CONFIRMED | "Preparing" | Order received, kitchen working |
| READY | "Ready for Pickup" | Food ready, go to counter |
| COMPLETED | (removed from display) | Customer picked up |
| CANCELLED | (removed from display) | Order cancelled |

---

## Display Board

### Access Flow
1. Admin enables `enableSelfServiceDisplay` in tenant settings
2. Admin sets a 4-6 digit `displayPin`
3. Staff opens `/display/login` on the LCD device's browser
4. Enters outlet code (existing `loginCode`) + display PIN
5. Display board loads, shows real-time order statuses via Socket.IO
6. Session persists 30 days (long-lived JWT cookie)

### LCD Hardware Setup
Any device that runs a web browser in kiosk mode:
- Fire TV Stick (~$30) + Silk browser
- Raspberry Pi (~$35) + Chromium in kiosk mode
- Android TV box (~$25) + browser
- Old laptop/PC + Chrome `--kiosk` flag
- Smart TV built-in browser

### Display Board Features
- Two-column layout: "Preparing" (left) | "Ready for Pickup" (right)
- Token numbers in large grid format
- Ready tokens highlighted/pulsing
- Flash-then-fade animation when order is picked up (COMPLETED)
- Chime sound + voice announcement when token moves to Ready
- Idle state when no business session is active
- Real-time via Socket.IO (reuses existing infrastructure)
- Dark theme optimized for TV screens

---

## Implementation Phases

### Phase 1: Schema & Workflow Foundation
- Add `SELF_SERVICE` to `WorkflowTemplate` enum
- Add `enableSelfServiceDisplay` and `displayPin` to `TenantSettings`
- Configure workflow transitions in constants
- Update types, validation schemas, auth service

### Phase 2: Display PIN Authentication
- Display types, validation, service, controller
- `withDisplayAuth` middleware (separate from user auth)
- API routes: `/api/display/login`, `/api/display/orders`, `/api/display/verify`
- Extend Socket.IO auth to accept display tokens

### Phase 3: Display Board Frontend
- `(display)` route group with minimal layout
- Display login page + display board page
- Display auth Zustand store
- Display-specific Socket.IO hook
- Sound utilities (chime + TTS)
- CSS animations (flash-fade, pulse)
- Token formatting utility

### Phase 4: Admin Settings UI
- Self-Service Display section in tenant settings
- Toggle + PIN configuration

### Phase 5: Integration & Polish
- End-to-end testing
- Middleware updates for display routes

---

## Technical Notes

### Reused Infrastructure
- **Socket.IO**: Display board joins tenant room, receives existing `order:created/updated/cancelled/payment` events
- **Session sequence**: `sessionSequence` on Order model already provides the token number
- **Workflow system**: Existing `WORKFLOW_TEMPLATES` lookup table pattern, just add new entry
- **JWT auth**: Display tokens use same JWT infrastructure with `type: 'display'`
- **Feature toggles**: Same pattern as `enableRealtimeOrders`, `enableTableManagement`

### New Infrastructure
- Display-specific auth (separate from user PIN auth)
- `(display)` route group (separate from `(protected)`, `(admin)`, `(auth)`)
- Display-specific Zustand store (separate from user auth store)
- Sound/TTS utilities for browser-based audio

### Key Constraint
Display board requires `enableRealtimeOrders: true` in tenant settings (Socket.IO events only emitted when this is enabled). The `enableSelfServiceDisplay` toggle should enforce this dependency.

---

## Phase 6: Token Printing & Estimated Wait Time

### Token Receipt
- Compact receipt with: outlet name, large token number, order type, estimated wait, brief items list, timestamp
- **Print Token** button in order card + order details drawer
- Logic: non-prepaid orders → suggest token print, prepaid orders → suggest bill print

### Estimated Wait Time

**Formula:**
```
baseTime = max(prepTime of all items in order)
queueOverhead = min(ordersAhead × queueIncrement, maxQueueAdd)
estimatedTime = min(baseTime + queueOverhead, maxWaitTime)
```

**Schema additions:**
- `Product.prepTime` — minutes, default 15
- `Order.estimatedPrepTime` — calculated at creation, stored in minutes
- `TenantSettings.defaultPrepTime` — fallback (default 15)
- `TenantSettings.queueIncrement` — minutes per order ahead (default 3)
- `TenantSettings.maxQueueAdd` — queue overhead cap (default 30)
- `TenantSettings.maxWaitTime` — absolute ceiling (default 45)

**Display board countdown:**
- `remaining = estimatedPrepTime - minutesSinceCreated`
- Updates every 60 seconds via `setInterval`
- Shows "Ready soon" when remaining ≤ 0
