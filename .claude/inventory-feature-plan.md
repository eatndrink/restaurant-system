# Inventory Feature — Implementation Plan

## Overview

The Inventory feature replaces the old "Menu" placeholder and provides two sub-modules:
- **Products** — manage the restaurant's product catalog (menu items with prices, categories, availability)
- **Ingredients** — track raw ingredients, stock levels, supplier information, and unit conversions

---

## Phase 1 — Structure & Placeholders (COMPLETED)

- Route renamed from `/menu` to `/inventory`
- Navigation updated: icon `PackageIcon`, label "Inventory", permission `products.read`
- Inventory page with sub-tabs (Products / Ingredients)
- Products tab: fetches real product data via existing API, card grid with category/availability filters
- Ingredients tab: placeholder DataTable with custom `topContent` filters
- Drawer components for both products and ingredients (view/edit/create modes)
- Form components with React Hook Form
- Permission constants for products and ingredients
- Constants for availability labels, stock levels, units
- `PermissionResource` type extended with `'ingredients'`

---

## Phase 2 — Schema + Ingredient CRUD (CURRENT)

### Design Decisions

#### 1. Unit Conversion System (Purchase vs Usage)

Each ingredient has:
- `intakeUnit` — what you buy it in (pack, box, kg, crate)
- `usageUnit` — what recipes measure in (pieces, grams, ml)
- `conversionRate` — 1 intakeUnit = N usageUnits (e.g., 1 pack = 12 pieces)

**All internal stock is stored in `usageUnit`**. When restocking, the user enters intake units and the backend converts exactly: `quantityInUsageUnit = quantityInIntakeUnit x conversionRate`.

Example flow:
1. Create ingredient: "Chicken" — intake=pack, usage=pieces, rate=12
2. Restock: Manager enters "2 packs" -> system adds 24 pieces to currentStock
3. Recipe: Burger uses 1 piece of chicken -> `ProductIngredient.quantityNeeded = 1`
4. Order completed (3 burgers) -> deduct 3 pieces from currentStock
5. Display: "Current stock: 21 pieces (~1.75 packs)"

#### 2. Stock Deduction Timing

Deduct on `COMPLETED` status only:
- PENDING/CONFIRMED/PREPARING/READY — stock unchanged
- COMPLETED — deduct all ingredients for all items in the order
- CANCELLED — no restoration needed (nothing was deducted)

#### 3. Daily Business Day

Manual "End Day" approach. Manager taps "End Day" when closing (even at 2am on festive nights). The system snapshots DailyInventory at that moment. Default view shows "today's activity since last close". The `closedAt` timestamp marks when the day was closed, and `closedById` tracks who did it.

#### 4. No Ingredient Categories

User decided categorization is unnecessary.

#### 5. Daily Demand/Requisition

At day start, one person validates which things need to be restocked. Creates a demand list in the system, prints it, employee goes out to buy items. When they return, the demand is fulfilled and stock is restocked.

### Schema Changes (COMPLETED)

Added to `prisma/schema.prisma`:
- 2 enums: `InventoryLogType`, `DemandStatus`
- 6 models: `Ingredient`, `ProductIngredient`, `InventoryLog`, `DailyInventory`, `DailyDemand`, `DailyDemandItem`
- Relations added to: `Tenant`, `Product`, `UserProfile`
- Database synced via `db:generate` + `db:push`

### Implementation Steps

| Step | Status | Description |
|------|--------|-------------|
| Schema Migration | DONE | Added models, enums, relations to Prisma |
| Shared Types | TODO | `ingredient.types.ts` with Ingredient, Create/Update/Restock/Adjust requests |
| Route Constants | TODO | Add INGREDIENTS to API_ROUTES |
| Validation Schemas | TODO | Zod schemas for all ingredient operations |
| Server Service | TODO | `ingredient.service.ts` with CRUD + restock + adjustStock |
| Server Controller | TODO | `ingredient.controller.ts` wrapping service calls |
| API Routes | TODO | 4 route files: base, [id], [id]/restock, [id]/adjust |
| Client Service | TODO | `ingredient.service.ts` following table pattern |
| Query Hooks | TODO | TanStack Query hooks for all operations |
| Seed Permissions | TODO | Add 4 ingredient permissions to seed |
| Verify | TODO | lint + build |

### Key Files

| Purpose | File |
|---------|------|
| Schema | `prisma/schema.prisma` |
| Shared types | `lib/shared/types/ingredient.types.ts` |
| Route constants | `lib/shared/constants/routes.ts` |
| Validation | `lib/server/validations/ingredient.schema.ts` |
| Server service | `lib/server/services/ingredient.service.ts` |
| Server controller | `lib/server/controllers/ingredient.controller.ts` |
| API routes | `app/api/ingredients/route.ts`, `app/api/ingredients/[id]/route.ts`, `.../restock/route.ts`, `.../adjust/route.ts` |
| Client service | `lib/client/services/ingredient.service.ts` |
| Query hooks | `lib/client/queries/ingredient.query.ts` |
| Seed data | `prisma/seeds/permissions.ts` |

---

## Phase 3 — Product CRUD + Recipe Management (FUTURE)

- Full product create/update/delete API (currently only read exists)
- ProductIngredient CRUD — link ingredients to products with quantities
- Wire inventory frontend: IngredientsTable, IngredientDrawer, IngredientForm consuming real data
- Remove Phase 1 placeholder constants (IngredientCategory)

## Phase 4 — Order-Inventory Integration (FUTURE)

- Hook into order status workflow: on COMPLETED, deduct ingredients via ProductIngredient recipes
- InventoryLog entries of type USAGE with orderId reference
- Low stock alerts after deduction
- Availability check before order creation (optional)

## Phase 5 — Daily Operations (FUTURE)

- "Start Day" / "End Day" workflow
- DailyInventory snapshot generation from InventoryLog aggregation
- Daily demand list CRUD + print
- Stock count reconciliation (compare system vs actual)
- Daily expenses (separate feature, not part of inventory schema)
