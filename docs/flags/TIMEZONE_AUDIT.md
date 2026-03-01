# Timezone Audit Report - RFC POS

**Date:** 2026-02-28
**Context:** Server deployed on Vercel (UTC), operations in Pakistan (UTC+5)
**Verdict:** DEPLOYMENT BLOCKER - 4 critical issues, 3 high, 4 medium

---

## TL;DR

Every `new Date()` on Vercel runs in UTC. Pakistan is UTC+5. This means **5 hours every night** (midnight–5 AM PKT), the server thinks it's "yesterday". Order numbers get wrong dates, daily reports split at the wrong boundary, and inventory logs land in the wrong business day.

---

## CRITICAL Issues

### 1. Order Number Gets Wrong Date

**File:** `lib/server/services/order.service.ts` (lines ~100-126)

```typescript
const today = new Date()
today.setHours(0, 0, 0, 0)  // Midnight UTC, not midnight PKT

const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
const orderNumber = `ORD-${dateStr}-${(orderCount + 1).toString().padStart(3, '0')}`
```

**Problem:** Order created at 11:30 PM PKT (Feb 28) → server sees 6:30 PM UTC (Feb 28) → OK.
But order at 1:00 AM PKT (Mar 1) → server sees 8:00 PM UTC (Feb 28) → order number says `ORD-20260228-XXX` instead of `ORD-20260301-XXX`.

The daily order count also resets at midnight UTC (5 AM PKT) instead of midnight PKT, so numbering restarts at the wrong time.

---

### 2. Inventory Daily Reports Split at Wrong Boundary

**File:** `lib/server/services/inventory-log.service.ts` (lines ~26-31, 70, 146)

```typescript
// "Today" is UTC date
return new Date().toISOString().split('T')[0]

// Day boundaries are hardcoded UTC
const start = new Date(`${dateStr}T00:00:00.000Z`)
const end = new Date(`${dateStr}T23:59:59.999Z`)
```

**Problem:** A stock adjustment at 2 AM PKT (9 PM UTC previous day) lands in **yesterday's** daily report. Opening/closing stock calculations are wrong. Stock audits won't reconcile.

---

### 3. "Today's Orders" Query Returns Wrong Orders

**File:** `lib/server/services/order.service.ts` (lines ~114, 169-170)

```typescript
// Server-side: "today" starts at midnight UTC = 5 AM PKT
prisma.order.count({
  where: { tenantId, createdAt: { gte: today } }
})
```

**File:** `lib/client/queries/order.query.ts` (lines ~33-41)

```typescript
// Client-side: "today" starts at midnight PKT = 7 PM UTC previous day
const today = new Date()
today.setHours(0, 0, 0, 0)
startDate: filters?.startDate || today.toISOString()  // "2026-02-27T19:00:00.000Z"
```

**Problem:** Client sends PKT-based range, server has UTC timestamps. Orders from midnight–5 AM PKT are fetched inconsistently depending on which code path runs.

---

### 4. History Page Date Range Off by 5 Hours

**File:** `lib/client/hooks/history/useHistoryPage.ts` (lines ~12-21)

```typescript
function dateValueToISO(date: DateValue, endOfDay = false): string {
  const d = new Date(date.year, date.month - 1, date.day)
  if (endOfDay) d.setHours(23, 59, 59, 999)  // 11:59 PM PKT
  else d.setHours(0, 0, 0, 0)                 // Midnight PKT
  return d.toISOString()  // Converts to UTC, losing 5 hours
}
```

**Problem:** User selects "Feb 28" → range becomes `Feb 27 19:00 UTC` to `Feb 28 18:59 UTC`. Orders from 7–11:59 PM PKT on Feb 28 are **missing** from the results (they're past midnight UTC = Mar 1 in UTC).

---

## HIGH Issues

### 5. Order `completedAt` Timestamp

**File:** `lib/server/services/order.service.ts` (lines ~305, 358, 459)

```typescript
completedAt: new Date()  // UTC time
```

Order completed at 11:30 PM PKT → stored as 6:30 PM UTC → same day, but daily revenue aggregation by date will be wrong for late-night orders.

---

### 6. Stock Logs "Today" Tab

**File:** `lib/client/hooks/inventory/useStockLogsTab.ts` (lines ~8-9)

```typescript
function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]  // Browser converts to UTC first
}
```

After midnight PKT but before 5 AM, the stock logs tab shows **yesterday's** logs.

---

### 7. `businessDate` Field Population

**File:** `prisma/schema.prisma` (line ~467)

```prisma
businessDate  DateTime   @db.Date
```

When populated with `new Date()` on the server, a 1 AM PKT stock event gets business date of the **previous day** (8 PM UTC → previous calendar day in some edge cases with date-only fields).

---

## MEDIUM Issues

### 8. PIN Expiration Timing

**File:** `lib/server/services/auth.service.ts` (lines ~64-65)

```typescript
pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
```

Not technically broken (24h is 24h regardless of timezone), but `lastLoginAt` shows UTC time, which could confuse admin reports about user activity hours.

---

### 9. Date Display in UI Components

**Files:**
- `components/pos/history/components/columns.tsx`
- `components/pos/history/components/OrderBillDrawer.tsx`
- `components/pos/inventory/components/StockLogsColumns.tsx`

```typescript
new Date(order.createdAt).toLocaleString('en-US', { ... })
```

Displays correctly in user's browser timezone (PKT), but the underlying data is associated with the wrong business day in the database.

---

### 10. Token Blacklist Cleanup

**File:** `lib/server/services/token-blacklist.service.ts`

Date comparisons for expired token cleanup use `new Date()` (UTC). Minor issue — only affects cleanup timing, not correctness.

---

### 11. Unused `timezone` Field in Tenant Settings

**File:** `lib/shared/types/tenant.types.ts` (line ~18)

```typescript
timezone: string  // Exists in type but never used anywhere
```

The infrastructure for per-tenant timezone is partially there but not implemented.

---

## Root Cause Summary

| Location | What Happens | Timezone Used |
|----------|-------------|---------------|
| `new Date()` on Vercel | Server timestamp | UTC |
| `new Date()` in browser | Client timestamp | PKT (UTC+5) |
| `@default(now())` in Prisma | Database timestamp | UTC (Vercel Postgres) |
| `.toISOString()` | Always converts to | UTC |
| `.toLocaleString()` | Displays in | Browser timezone |

The 5-hour gap between UTC and PKT means every date boundary operation is wrong from midnight to 5 AM PKT.

---

## Recommended Fix: Centralized Timezone Utility

### Step 1: Create server-side date utility

```typescript
// lib/server/utils/timezone.ts
const PAKISTAN_TZ = 'Asia/Karachi'

/** Get "now" in Pakistan timezone as a Date */
export function nowPKT(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: PAKISTAN_TZ }))
}

/** Get start of today in Pakistan timezone */
export function startOfTodayPKT(): Date {
  const now = nowPKT()
  now.setHours(0, 0, 0, 0)
  return now
}

/** Get today's date string (YYYY-MM-DD) in Pakistan timezone */
export function todayDateStrPKT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: PAKISTAN_TZ })
  // 'en-CA' gives YYYY-MM-DD format
}

/** Get start/end of a business day in UTC (for Prisma queries) */
export function businessDayRangeUTC(dateStr: string): { start: Date; end: Date } {
  // dateStr is a Pakistan business date like "2026-02-28"
  // Convert midnight PKT → UTC by subtracting 5 hours
  const start = new Date(`${dateStr}T00:00:00+05:00`)
  const end = new Date(`${dateStr}T23:59:59.999+05:00`)
  return { start, end }
}
```

### Step 2: Replace all `new Date()` date-boundary logic

- Order number generation → use `todayDateStrPKT()`
- Daily inventory grouping → use `businessDayRangeUTC()`
- "Today's orders" → use `startOfTodayPKT()` converted to UTC
- `completedAt` → `new Date()` is fine (it's a point in time), but aggregation queries need timezone-aware ranges

### Step 3: Fix client-side date range conversion

```typescript
// When sending date ranges to API, include timezone offset
function dateValueToISO(date: DateValue, endOfDay = false): string {
  const pad = (n: number) => n.toString().padStart(2, '0')
  const dateStr = `${date.year}-${pad(date.month)}-${pad(date.day)}`
  return endOfDay
    ? `${dateStr}T23:59:59.999+05:00`
    : `${dateStr}T00:00:00.000+05:00`
}
```

### Step 4: Future-proof with tenant timezone

Use the existing `timezone` field from tenant settings instead of hardcoding `Asia/Karachi`, so the system is ready for multi-timezone if ever needed.

---

## Files Requiring Changes

### Critical (fix before production):
| File | Changes Needed |
|------|---------------|
| `lib/server/services/order.service.ts` | Order number date, today query, date range filters, completedAt aggregation |
| `lib/server/services/inventory-log.service.ts` | Business day calculation, date range boundaries |
| `lib/client/queries/order.query.ts` | Default date range with timezone offset |
| `lib/client/hooks/history/useHistoryPage.ts` | Date picker → ISO conversion with offset |

### High (fix soon after):
| File | Changes Needed |
|------|---------------|
| `lib/client/hooks/inventory/useStockLogsTab.ts` | "Today" date calculation |
| `lib/server/utils/timezone.ts` | **New file** — centralized timezone utilities |

### Medium (fix when convenient):
| File | Changes Needed |
|------|---------------|
| `lib/server/services/auth.service.ts` | `lastLoginAt` display consideration |
| Display components | Already correct (browser timezone), but data integrity depends on above fixes |

---

## Testing Checklist After Fix

- [ ] Create order at 11:55 PM PKT → order number has today's date
- [ ] Create order at 12:05 AM PKT → order number has new day's date
- [ ] Query "today's orders" at 12:30 AM PKT → shows only today's orders
- [ ] Select date range "Feb 28" in history → includes orders up to 11:59 PM PKT
- [ ] Stock log at 2 AM PKT → appears in correct business day
- [ ] Daily inventory close at 11 PM PKT → uses correct business date
- [ ] Deploy to Vercel with TZ=UTC → all above still pass
