import type {
  AssignableOrderStaff,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  TokenTenantSettings,
  OrderChanges,
  OrderItemChange,
  OrderFieldChange,
} from "@/lib/shared/types";
import type { Prisma } from "@prisma/client";

import { workflowService } from "./workflow.service";

import {
  CreateOrderInput,
  CreateOrderWithPaymentInput,
  UpdateOrderStatusInput,
  UpdateOrderItemsInput,
  UpdateOrderMetadataInput,
  UpdateOrderResponsibleUserInput,
  ProcessPaymentInput,
  type OrderQueryInput,
} from "@/lib/server/validations/order.schema";
import { prisma } from "@/lib/server/prisma";
import { AppError } from "@/lib/server/errors/app-error";
import {
  formatDisplayOrderNumber,
  formatInternalOrderNumber,
  getVisibleOrderNumber,
} from "@/lib/server/utils/order-number";
import {
  getBusinessDayRange,
  getDateStrInTimezone,
} from "@/lib/server/utils/timezone";
import { isOrderLockedForChanges } from "@/lib/shared/utils/workflow.utils";
import { calculateEstimatedPrepTime } from "@/lib/shared/utils/wait-time.utils";
import {
  amountToCents,
  calculateOrderPricing,
  getDeliveryChargeValidationError,
  getDiscountValidationError,
  normalizeCurrencyAmount,
  normalizeDiscountReason,
} from "@/lib/shared/utils/order-pricing";

const INCLUDE_LEGACY_NULL_SESSION_DATA = true;

// ============================================================================
// Transform Functions - Map Prisma results to frontend types
// ============================================================================

function calculateOrderProgress(status: string): number {
  const progressMap: Record<string, number> = {
    CONFIRMED: 25,
    PREPARING: 50,
    READY: 75,
    SERVED: 90,
    COMPLETED: 100,
    CANCELLED: 0,
  };
  return progressMap[status] ?? 0;
}

function toOrderItem(prismaItem: any): OrderItem {
  return {
    id: prismaItem.id,
    productVariantId: prismaItem.productVariantId,
    productName: prismaItem.productName ?? "Unknown Product",
    variantName: prismaItem.variantName ?? "Default",
    sku: prismaItem.productVariant?.sku ?? null,
    excludeFromKOT: prismaItem.productVariant?.product?.excludeFromKOT ?? false,
    quantity: prismaItem.quantity,
    price: prismaItem.unitPrice,
    notes: prismaItem.notes ?? undefined,
  };
}

function toOrder(prismaOrder: any): Order {
  const responsibleUser = prismaOrder.responsibleUser;

  return {
    id: prismaOrder.id,
    sessionId: prismaOrder.sessionId ?? null,
    orderNumber: getVisibleOrderNumber(prismaOrder) ?? prismaOrder.orderNumber,
    type: prismaOrder.type,
    status: prismaOrder.status as OrderStatus,
    customerName: prismaOrder.customerName ?? undefined,
    customerPhone: prismaOrder.customerPhone ?? undefined,
    customerAddress: prismaOrder.customerAddress ?? undefined,
    tableNumber:
      prismaOrder.tableNumber ?? prismaOrder.table?.number ?? undefined,
    tableId: prismaOrder.tableId ?? undefined,
    items: prismaOrder.items?.map(toOrderItem) ?? [],
    subtotal: prismaOrder.subtotal,
    taxAmount: prismaOrder.taxAmount,
    serviceCharge: prismaOrder.serviceCharge,
    deliveryCharge: prismaOrder.deliveryCharge ?? 0,
    discount: prismaOrder.discount ?? 0,
    discountReason: prismaOrder.discountReason ?? undefined,
    total: prismaOrder.total,
    paymentStatus: prismaOrder.paymentStatus,
    paymentMethod: prismaOrder.paymentMethod ?? undefined,
    paidAmount: prismaOrder.paidAmount ?? undefined,
    createdById: prismaOrder.createdById ?? undefined,
    createdByName: prismaOrder.createdBy?.name ?? undefined,
    responsibleUserId: responsibleUser?.id ?? undefined,
    responsibleUserName: responsibleUser?.name ?? undefined,
    responsibleUserAvatar: responsibleUser?.avatar ?? null,
    responsibleUserStaffCode: responsibleUser?.staffCode ?? null,
    sessionSequence: prismaOrder.sessionSequence ?? undefined,
    estimatedPrepTime: prismaOrder.estimatedPrepTime ?? undefined,
    createdAt: prismaOrder.createdAt.toISOString(),
    updatedAt: prismaOrder.updatedAt.toISOString(),
    completedAt: prismaOrder.completedAt?.toISOString() ?? undefined,
    progress: calculateOrderProgress(prismaOrder.status),
  };
}

// ============================================================================
// Helper Functions
// ============================================================================

function calculateTotalsFromVariants(
  items: Array<{ productVariantId: string; quantity: number }>,
  productVariants: Array<{ id: string; price: number }>,
  tenantSettings: { taxRate: number; serviceCharge: number },
  deliveryCharge = 0,
) {
  let subtotal = 0;
  items.forEach((item) => {
    const variant = productVariants.find(
      (pv) => pv.id === item.productVariantId,
    );
    if (variant) {
      subtotal += variant.price * item.quantity;
    }
  });

  const taxAmount = subtotal * (tenantSettings.taxRate / 100);
  const serviceCharge = subtotal * (tenantSettings.serviceCharge / 100);
  const pricing = calculateOrderPricing({
    subtotal,
    taxAmount,
    serviceCharge,
    deliveryCharge,
  });

  return {
    subtotal: pricing.subtotal,
    taxAmount: pricing.taxAmount,
    serviceCharge: pricing.serviceCharge,
    deliveryCharge: pricing.deliveryCharge,
    total: pricing.total,
  };
}

async function computeEstimatedPrepTime(
  productVariants: Array<{ product: { prepTime: number } }>,
  sessionId: string,
  tenantId: string,
  tenantSettings: TokenTenantSettings,
): Promise<number> {
  const ordersAhead = await prisma.order.count({
    where: {
      tenantId,
      sessionId,
      status: { in: ["CONFIRMED", "PREPARING"] },
    },
  });

  const itemPrepTimes = productVariants.map((pv) => pv.product.prepTime);

  return calculateEstimatedPrepTime(itemPrepTimes, ordersAhead, {
    defaultPrepTime: tenantSettings.defaultPrepTime,
    queueIncrement: tenantSettings.queueIncrement,
    maxQueueAdd: tenantSettings.maxQueueAdd,
    maxWaitTime: tenantSettings.maxWaitTime,
  });
}

async function fetchOrderPrerequisites(
  items: Array<{ productVariantId: string; quantity: number }>,
  tenantId: string,
  tenantSettings: TokenTenantSettings,
  tableId?: string,
  deliveryCharge = 0,
) {
  const variantIds = getUniqueVariantIds(items);

  const [productVariants, table] = await Promise.all([
    prisma.productVariant.findMany({
      where: { id: { in: variantIds }, product: { tenantId } },
      select: {
        id: true,
        price: true,
        product: { select: { name: true, tenantId: true, prepTime: true } },
        variant: { select: { name: true } },
        productIngredients: {
          select: {
            quantityNeeded: true,
            ingredient: {
              select: {
                id: true,
                name: true,
                currentStock: true,
              },
            },
          },
        },
      },
    }),
    tableId
      ? prisma.table.findFirst({
          where: { id: tableId, tenantId },
          select: { number: true },
        })
      : null,
  ]);

  if (productVariants.length !== variantIds.length) {
    throw new Error(
      "Some product variants not found or do not belong to this tenant",
    );
  }

  assertIngredientStockAvailability(items, productVariants);

  const totals = calculateTotalsFromVariants(
    items,
    productVariants,
    tenantSettings,
    deliveryCharge,
  );

  return {
    productVariants,
    tableNumber: table?.number,
    ...totals,
  };
}

const orderItemsInclude = {
  items: {
    include: {
      productVariant: {
        select: {
          sku: true,
          product: { select: { excludeFromKOT: true } },
        },
      },
    },
  },
};

const orderInclude = {
  ...orderItemsInclude,
  table: {
    select: {
      number: true,
      name: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      staffCode: true,
    },
  },
  responsibleUser: {
    select: {
      id: true,
      name: true,
      avatar: true,
      staffCode: true,
      isActive: true,
    },
  },
} as const;

async function getSessionIdsForDateRange(
  tenantId: string,
  startDate: string,
  endDate: string,
  timezone: string,
): Promise<string[]> {
  const { start } = getBusinessDayRange(startDate, timezone);
  const { end } = getBusinessDayRange(endDate, timezone);

  const sessions = await prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: {
        gte: start,
        lte: end,
      },
    },
    select: { id: true },
  });

  return sessions.map((session) => session.id);
}

function normalizeDateInput(dateStr: string, timezone: string): string {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  if (isDateOnly) {
    return dateStr;
  }

  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) {
    throw new Error(`Invalid date input: ${dateStr}`);
  }

  return getDateStrInTimezone(parsed, timezone);
}

function assertOrderBelongsToOpenSession(
  order: { sessionId: string | null },
  openSessionId: string,
) {
  if (order.sessionId !== openSessionId) {
    throw new AppError(
      "ORDER_SESSION_MISMATCH",
      "This order belongs to a different/closed session and cannot be changed.",
      409,
    );
  }
}

function assertOrderCanBeChanged(
  orderStatus: OrderStatus,
  workflowStatuses: OrderStatus[],
  lockStatus: OrderStatus,
  message: string,
  code: string,
) {
  if (!isOrderLockedForChanges(orderStatus, workflowStatuses, lockStatus)) {
    return;
  }

  throw new AppError(code, message, 409);
}

type DbClient = Prisma.TransactionClient | typeof prisma;

async function allocateSessionOrderIdentifiers(
  tx: Prisma.TransactionClient,
  params: {
    sessionId: string;
    tenantId: string;
    timezone: string;
    now: Date;
  },
) {
  const [updatedSession] = await tx.$queryRaw<
    Array<{ orderSequenceCounter: number }>
  >`
    UPDATE "business_sessions" AS bs
    SET
      "orderSequenceCounter" = GREATEST(
        bs."orderSequenceCounter",
        COALESCE(
          (
            SELECT COUNT(*)::integer
            FROM "orders" AS o
            WHERE o."sessionId" = bs."id"
          ),
          0
        )
      ) + 1,
      "updatedAt" = ${params.now}
    WHERE bs."id" = ${params.sessionId}
      AND bs."tenantId" = ${params.tenantId}
      AND bs."status" = 'OPEN'::"BusinessSessionStatus"
    RETURNING "orderSequenceCounter"
  `;

  if (!updatedSession) {
    throw new AppError(
      "SESSION_NOT_OPEN",
      "No current open session. Please open a session first.",
      409,
    );
  }

  const sessionSequence = updatedSession.orderSequenceCounter;

  return {
    sessionSequence,
    displayOrderNumber: formatDisplayOrderNumber(
      params.now,
      sessionSequence,
      params.timezone,
    ),
    internalOrderNumber: formatInternalOrderNumber(
      params.sessionId,
      sessionSequence,
    ),
  };
}

type ItemQuantityInput = {
  productVariantId: string;
  quantity: number;
};

type ProductVariantWithIngredientStock = {
  id: string;
  productIngredients: Array<{
    quantityNeeded: number;
    ingredient: {
      id: string;
      name: string;
      currentStock: number;
    };
  }>;
};

type IngredientRequirement = {
  ingredientId: string;
  ingredientName: string;
  requiredQuantity: number;
  availableStock: number;
};

type IngredientShortage = {
  ingredientName: string;
  needed: number;
  available: number;
};

const ingredientStockSelect = {
  id: true,
  productIngredients: {
    select: {
      quantityNeeded: true,
      ingredient: {
        select: {
          id: true,
          name: true,
          currentStock: true,
        },
      },
    },
  },
} as const;

type DiscountInput = {
  discount?: number;
  discountReason?: string;
};

type DeliveryChargeInput = {
  deliveryCharge?: number;
};

function normalizeOptionalTextValue(value?: string): string | null {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : null;
}

async function getAssignableResponsibleUser(
  db: DbClient,
  responsibleUserId: string,
  tenantId: string,
) {
  const responsibleUser = await db.userProfile.findFirst({
    where: {
      id: responsibleUserId,
      tenantId,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (!responsibleUser) {
    throw new AppError(
      "INVALID_ORDER_RESPONSIBLE_USER",
      "Selected responsible staff member is not active for this outlet.",
      400,
    );
  }

  return responsibleUser;
}

async function resolveResponsibleUserIdForCreate(
  db: DbClient,
  params: {
    responsibleUserId?: string;
    actorUserId: string;
    tenantId: string;
    canManageResponsibleStaff: boolean;
  },
) {
  if (!params.responsibleUserId) {
    return null;
  }

  if (
    params.responsibleUserId !== params.actorUserId &&
    !params.canManageResponsibleStaff
  ) {
    throw new AppError(
      "ORDER_RESPONSIBLE_USER_FORBIDDEN",
      "Insufficient permissions to assign orders to other staff.",
      403,
    );
  }

  const responsibleUser = await getAssignableResponsibleUser(
    db,
    params.responsibleUserId,
    params.tenantId,
  );

  return responsibleUser.id;
}

function assertOrderResponsibilityCanBeChanged(orderStatus: OrderStatus) {
  if (orderStatus === "COMPLETED" || orderStatus === "CANCELLED") {
    throw new AppError(
      "ORDER_LOCKED_FOR_RESPONSIBLE_USER_UPDATES",
      "Cannot reassign responsible staff once the order is completed or cancelled.",
      409,
    );
  }
}

function resolveDeliveryChargePayload(
  orderType: OrderType,
  input: DeliveryChargeInput,
  options?: {
    fallbackDeliveryCharge?: number;
    required?: boolean;
  },
) {
  const rawDeliveryCharge =
    input.deliveryCharge ?? options?.fallbackDeliveryCharge ?? 0;
  const deliveryCharge = normalizeCurrencyAmount(rawDeliveryCharge);
  const deliveryChargeError = getDeliveryChargeValidationError({
    orderType,
    deliveryCharge,
    required: options?.required,
  });

  if (deliveryChargeError) {
    throw new AppError(
      "INVALID_ORDER_DELIVERY_CHARGE",
      deliveryChargeError,
      400,
    );
  }

  return deliveryCharge;
}

function resolveDiscountPayload(input: DiscountInput, maxDiscount: number) {
  const discount = normalizeCurrencyAmount(input.discount ?? 0);
  const discountReason = normalizeDiscountReason(input.discountReason);
  const discountError = getDiscountValidationError({
    discount,
    discountReason,
    maxDiscount,
  });

  if (discountError) {
    throw new AppError("INVALID_ORDER_DISCOUNT", discountError, 400);
  }

  return {
    discount,
    discountReason,
  };
}

function getUniqueVariantIds(items: ItemQuantityInput[]) {
  return Array.from(new Set(items.map((item) => item.productVariantId)));
}

function formatQuantity(value: number): string {
  if (Number.isInteger(value)) {
    return value.toString();
  }
  return value.toFixed(2).replace(/\.?0+$/, "");
}

function buildInsufficientStockMessage(
  shortages: IngredientShortage[],
): string {
  const MAX_SHORTAGES_IN_MESSAGE = 4;
  const listed = shortages.slice(0, MAX_SHORTAGES_IN_MESSAGE);

  const details = listed
    .map(
      (shortage) =>
        `${shortage.ingredientName} (needed ${formatQuantity(shortage.needed)}, available ${formatQuantity(shortage.available)})`,
    )
    .join("; ");

  const remaining = shortages.length - listed.length;
  const remainingPart = remaining > 0 ? `; and ${remaining} more` : "";

  return `Insufficient ingredient stock: ${details}${remainingPart}.`;
}

function buildIngredientRequirements(
  items: ItemQuantityInput[],
  productVariants: ProductVariantWithIngredientStock[],
): IngredientRequirement[] {
  if (items.length === 0 || productVariants.length === 0) {
    return [];
  }

  const quantityByVariantId = new Map<string, number>();
  for (const item of items) {
    const current = quantityByVariantId.get(item.productVariantId) ?? 0;
    quantityByVariantId.set(item.productVariantId, current + item.quantity);
  }

  const requirements = new Map<string, IngredientRequirement>();

  for (const productVariant of productVariants) {
    const orderQty = quantityByVariantId.get(productVariant.id) ?? 0;
    if (orderQty <= 0) {
      continue;
    }

    for (const productIngredient of productVariant.productIngredients) {
      const requiredQuantity = productIngredient.quantityNeeded * orderQty;
      if (requiredQuantity <= 0) {
        continue;
      }

      const ingredient = productIngredient.ingredient;
      const existing = requirements.get(ingredient.id);

      if (!existing) {
        requirements.set(ingredient.id, {
          ingredientId: ingredient.id,
          ingredientName: ingredient.name,
          requiredQuantity,
          availableStock: ingredient.currentStock,
        });
        continue;
      }

      existing.requiredQuantity += requiredQuantity;
    }
  }

  return Array.from(requirements.values());
}

async function fetchProductVariantsForIngredientStock(
  items: ItemQuantityInput[],
  tenantId: string,
  db: DbClient,
): Promise<ProductVariantWithIngredientStock[]> {
  const uniqueVariantIds = getUniqueVariantIds(items);

  if (uniqueVariantIds.length === 0) {
    return [];
  }

  const variants = await db.productVariant.findMany({
    where: { id: { in: uniqueVariantIds }, product: { tenantId } },
    select: ingredientStockSelect,
  });

  if (variants.length !== uniqueVariantIds.length) {
    throw new Error(
      "Some product variants not found or do not belong to this tenant",
    );
  }

  return variants;
}

function throwIfInsufficientStock(requirements: IngredientRequirement[]) {
  const shortages = requirements
    .filter(
      (requirement) =>
        requirement.availableStock < requirement.requiredQuantity,
    )
    .map((requirement) => ({
      ingredientName: requirement.ingredientName,
      needed: requirement.requiredQuantity,
      available: requirement.availableStock,
    }));

  if (shortages.length === 0) {
    return;
  }

  throw new AppError(
    "INSUFFICIENT_INGREDIENT_STOCK",
    buildInsufficientStockMessage(shortages),
    409,
  );
}

function assertIngredientStockAvailability(
  items: ItemQuantityInput[],
  productVariants: ProductVariantWithIngredientStock[],
) {
  const requirements = buildIngredientRequirements(items, productVariants);
  throwIfInsufficientStock(requirements);
}

async function consumeIngredientsForCompletedOrder(
  tx: Prisma.TransactionClient,
  params: {
    orderId: string;
    tenantId: string;
    userId: string;
    sessionId: string;
    items: ItemQuantityInput[];
  },
) {
  const productVariants = await fetchProductVariantsForIngredientStock(
    params.items,
    params.tenantId,
    tx,
  );
  const requirements = buildIngredientRequirements(
    params.items,
    productVariants,
  );

  if (requirements.length === 0) {
    return;
  }

  for (const requirement of requirements) {
    const updateResult = await tx.ingredient.updateMany({
      where: {
        id: requirement.ingredientId,
        tenantId: params.tenantId,
        currentStock: { gte: requirement.requiredQuantity },
      },
      data: {
        currentStock: { decrement: requirement.requiredQuantity },
      },
    });

    if (updateResult.count === 0) {
      const latestIngredient = await tx.ingredient.findFirst({
        where: { id: requirement.ingredientId, tenantId: params.tenantId },
        select: { name: true, currentStock: true },
      });

      throw new AppError(
        "INSUFFICIENT_INGREDIENT_STOCK",
        buildInsufficientStockMessage([
          {
            ingredientName:
              latestIngredient?.name ?? requirement.ingredientName,
            needed: requirement.requiredQuantity,
            available: latestIngredient?.currentStock ?? 0,
          },
        ]),
        409,
      );
    }

    const updatedIngredient = await tx.ingredient.findFirst({
      where: { id: requirement.ingredientId, tenantId: params.tenantId },
      select: { currentStock: true },
    });

    if (!updatedIngredient) {
      throw new Error(`Ingredient ${requirement.ingredientId} not found`);
    }

    const newStock = updatedIngredient.currentStock;
    const previousStock = newStock + requirement.requiredQuantity;

    await tx.inventoryLog.create({
      data: {
        tenantId: params.tenantId,
        ingredientId: requirement.ingredientId,
        type: "USAGE",
        quantity: -requirement.requiredQuantity,
        previousStock,
        newStock,
        orderId: params.orderId,
        performedById: params.userId,
        sessionId: params.sessionId,
      },
    });
  }
}

// ============================================================================
// Diff Computation Helpers
// ============================================================================

interface OldItemSnapshot {
  productVariantId: string;
  productName: string;
  variantName: string;
  quantity: number;
  notes: string | null;
  sku: string | null;
  excludeFromKOT: boolean;
}

interface NewItemEntry {
  productVariantId: string;
  quantity: number;
  notes?: string;
}

function computeItemChanges(
  oldItems: OldItemSnapshot[],
  newItems: NewItemEntry[],
  productVariants: Array<{
    id: string;
    sku?: string | null;
    product: { name: string; excludeFromKOT?: boolean };
    variant: { name: string };
  }>,
): OrderItemChange[] {
  const changes: OrderItemChange[] = [];

  const oldMap = new Map<string, OldItemSnapshot>();
  for (const item of oldItems) {
    oldMap.set(item.productVariantId, item);
  }

  const newMap = new Map<string, NewItemEntry>();
  for (const item of newItems) {
    newMap.set(item.productVariantId, item);
  }

  newMap.forEach((newItem, variantId) => {
    const old = oldMap.get(variantId);
    const pv = productVariants.find((v) => v.id === variantId);
    const name = pv
      ? `${pv.product.name}${pv.variant.name !== "Default" ? ` (${pv.variant.name})` : ""}`
      : "Unknown";
    const sku = pv?.sku ?? null;
    const excludeFromKOT = pv?.product.excludeFromKOT ?? false;
    const notes = newItem.notes ?? null;

    if (!old) {
      changes.push({
        name,
        type: "added",
        quantity: newItem.quantity,
        sku,
        notes,
        excludeFromKOT,
      });
    } else if (old.quantity !== newItem.quantity) {
      changes.push({
        name,
        type: "quantity_changed",
        from: old.quantity,
        to: newItem.quantity,
        sku,
        notes,
        excludeFromKOT,
      });
    }
  });

  oldMap.forEach((oldItem, variantId) => {
    if (!newMap.has(variantId)) {
      const name = `${oldItem.productName}${oldItem.variantName !== "Default" ? ` (${oldItem.variantName})` : ""}`;
      changes.push({
        name,
        type: "removed",
        quantity: oldItem.quantity,
        sku: oldItem.sku,
        notes: oldItem.notes,
        excludeFromKOT: oldItem.excludeFromKOT,
      });
    }
  });

  return changes;
}

function computeFieldChanges(
  fields: Array<{
    field: string;
    oldValue?: string | null;
    newValue?: string | null;
  }>,
): OrderFieldChange[] {
  const changes: OrderFieldChange[] = [];
  for (const { field, oldValue, newValue } of fields) {
    const normalizedOld = oldValue ?? null;
    const normalizedNew = newValue ?? null;
    if (normalizedOld !== normalizedNew) {
      changes.push({ field, from: normalizedOld, to: normalizedNew });
    }
  }
  return changes;
}

// ============================================================================
// Order Service
// ============================================================================

export const orderService = {
  async getOrders(
    params: OrderQueryInput,
    tenantId: string,
    tenantSettings?: TokenTenantSettings | null,
    createdByFilter?: string,
  ) {
    const {
      page = 1,
      limit = 10,
      sessionId,
      date,
      scope,
      status,
      type,
      search,
      startDate,
      endDate,
    } = params;
    const timezone = tenantSettings?.timezone || "Asia/Karachi";

    const whereClause: any = { tenantId };
    const andClauses: any[] = [];

    if (createdByFilter) {
      whereClause.createdById = createdByFilter;
    }

    if (status) {
      whereClause.status = status;
    }

    if (type) {
      whereClause.type = type;
    }

    if (search) {
      andClauses.push({
        OR: [
          { displayOrderNumber: { contains: search, mode: "insensitive" } },
          { orderNumber: { contains: search, mode: "insensitive" } },
          { customerName: { contains: search, mode: "insensitive" } },
          { customerAddress: { contains: search, mode: "insensitive" } },
        ],
      });
    }

    if (sessionId) {
      whereClause.sessionId = sessionId;
    } else if (scope === "SESSION") {
      whereClause.sessionId = { in: [] };
    } else {
      const shouldUseDateAggregate =
        scope === "DATE_AGGREGATE" || Boolean(date || startDate || endDate);

      if (shouldUseDateAggregate) {
        const rawStart = date || startDate || endDate;
        const rawEnd = date || endDate || startDate;

        if (rawStart && rawEnd) {
          const normalizedStart = normalizeDateInput(rawStart, timezone);
          const normalizedEnd = normalizeDateInput(rawEnd, timezone);
          const sessionIds = await getSessionIdsForDateRange(
            tenantId,
            normalizedStart,
            normalizedEnd,
            timezone,
          );
          const startBoundary = getBusinessDayRange(
            normalizedStart,
            timezone,
          ).start;
          const endBoundary = getBusinessDayRange(normalizedEnd, timezone).end;
          const aggregateOr: any[] = [];

          if (sessionIds.length > 0) {
            aggregateOr.push({ sessionId: { in: sessionIds } });
          }

          if (INCLUDE_LEGACY_NULL_SESSION_DATA) {
            aggregateOr.push({
              sessionId: null,
              createdAt: {
                gte: startBoundary,
                lte: endBoundary,
              },
            });
          }

          if (aggregateOr.length === 0) {
            whereClause.sessionId = { in: [] };
          } else {
            andClauses.push({ OR: aggregateOr });
          }
        }
      }
    }

    if (andClauses.length > 0) {
      whereClause.AND = andClauses;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: orderInclude,
        skip: limit === -1 ? undefined : (page - 1) * limit,
        take: limit === -1 ? undefined : limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.count({ where: whereClause }),
    ]);

    return {
      orders: orders.map(toOrder),
      pagination: {
        page,
        limit,
        total,
        pages: limit === -1 ? 1 : Math.ceil(total / limit),
      },
    };
  },

  async getOrderById(id: string, tenantId: string): Promise<Order | null> {
    const order = await prisma.order.findFirst({
      where: { id, tenantId },
      include: orderInclude,
    });

    return order ? toOrder(order) : null;
  },

  async getAssignableStaff(tenantId: string): Promise<AssignableOrderStaff[]> {
    return prisma.userProfile.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        staffCode: true,
        hotkey: true,
        roles: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
  },

  async createOrder(
    data: CreateOrderInput,
    userId: string,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string,
    canManageResponsibleStaff: boolean,
  ) {
    const deliveryCharge = resolveDeliveryChargePayload(data.type, data);
    const {
      productVariants,
      tableNumber,
      subtotal,
      taxAmount,
      serviceCharge,
      total,
    } = await fetchOrderPrerequisites(
      data.items,
      tenantId,
      tenantSettings,
      data.tableId,
      deliveryCharge,
    );

    const estimatedPrepTime = await computeEstimatedPrepTime(
      productVariants,
      sessionId,
      tenantId,
      tenantSettings,
    );

    const order = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const { internalOrderNumber, displayOrderNumber, sessionSequence } =
        await allocateSessionOrderIdentifiers(tx, {
          sessionId,
          tenantId,
          timezone: tenantSettings.timezone,
          now,
        });
      const responsibleUserId = await resolveResponsibleUserIdForCreate(tx, {
        responsibleUserId: data.responsibleUserId,
        actorUserId: userId,
        tenantId,
        canManageResponsibleStaff,
      });

      const newOrder = await tx.order.create({
        data: {
          orderNumber: internalOrderNumber,
          displayOrderNumber,
          sessionSequence,
          type: data.type,
          status: "CONFIRMED",
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerAddress: data.customerAddress || undefined,
          tableId: data.tableId,
          tableNumber,
          tenantId,
          sessionId,
          createdById: userId,
          responsibleUserId,
          createdAt: now,
          subtotal,
          taxAmount,
          serviceCharge,
          deliveryCharge,
          total,
          estimatedPrepTime,
          items: {
            create: data.items.map((item) => {
              const pv = productVariants.find(
                (v) => v.id === item.productVariantId,
              )!;
              return {
                productVariantId: item.productVariantId,
                productName: pv.product.name,
                variantName: pv.variant.name,
                quantity: item.quantity,
                unitPrice: pv.price,
                total: pv.price * item.quantity,
                notes: item.notes,
              };
            }),
          },
        },
        include: orderInclude,
      });

      if (data.tableId && data.type === "DINE_IN") {
        await tx.table.update({
          where: { id: data.tableId },
          data: { status: "OCCUPIED", currentOrderId: newOrder.id },
        });
      }

      return newOrder;
    });

    return toOrder(order);
  },

  async createOrderWithPayment(
    data: CreateOrderWithPaymentInput,
    userId: string,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string,
    canManageResponsibleStaff: boolean,
  ) {
    const deliveryCharge = resolveDeliveryChargePayload(data.type, data);
    const { productVariants, tableNumber, subtotal, taxAmount, serviceCharge } =
      await fetchOrderPrerequisites(
        data.items,
        tenantId,
        tenantSettings,
        data.tableId,
        deliveryCharge,
      );

    const estimatedPrepTime = await computeEstimatedPrepTime(
      productVariants,
      sessionId,
      tenantId,
      tenantSettings,
    );

    const pricingBeforeDiscount = calculateOrderPricing({
      subtotal,
      taxAmount,
      serviceCharge,
      deliveryCharge,
    });
    const { discount, discountReason } = resolveDiscountPayload(
      data,
      pricingBeforeDiscount.preDiscountTotal,
    );
    const pricing = calculateOrderPricing({
      subtotal,
      taxAmount,
      serviceCharge,
      deliveryCharge,
      discount,
    });
    const paidAmount =
      data.paidAmount === undefined
        ? undefined
        : normalizeCurrencyAmount(data.paidAmount);

    if (data.paymentMethod === "CASH") {
      if (pricing.totalCents > 0 && paidAmount === undefined) {
        throw new Error("Paid amount is required for cash payments");
      }

      if (
        paidAmount !== undefined &&
        amountToCents(paidAmount) < pricing.totalCents
      ) {
        throw new Error("Paid amount is less than order total");
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const { internalOrderNumber, displayOrderNumber, sessionSequence } =
        await allocateSessionOrderIdentifiers(tx, {
          sessionId,
          tenantId,
          timezone: tenantSettings.timezone,
          now,
        });
      const responsibleUserId = await resolveResponsibleUserIdForCreate(tx, {
        responsibleUserId: data.responsibleUserId,
        actorUserId: userId,
        tenantId,
        canManageResponsibleStaff,
      });

      const isPrepay = data.prepay === true;

      const newOrder = await tx.order.create({
        data: {
          orderNumber: internalOrderNumber,
          displayOrderNumber,
          sessionSequence,
          type: data.type,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerAddress: data.customerAddress || undefined,
          tableId: data.tableId,
          tableNumber,
          tenantId,
          sessionId,
          createdById: userId,
          responsibleUserId,
          createdAt: now,
          subtotal,
          taxAmount,
          serviceCharge,
          deliveryCharge,
          discount,
          discountReason,
          total: pricing.total,
          status: isPrepay ? "CONFIRMED" : "COMPLETED",
          paymentStatus: "PAID",
          paymentMethod: data.paymentMethod as any,
          paidAmount,
          estimatedPrepTime: isPrepay ? estimatedPrepTime : undefined,
          completedAt: isPrepay ? undefined : now,
          items: {
            create: data.items.map((item) => {
              const pv = productVariants.find(
                (v) => v.id === item.productVariantId,
              )!;
              return {
                productVariantId: item.productVariantId,
                productName: pv.product.name,
                variantName: pv.variant.name,
                quantity: item.quantity,
                unitPrice: pv.price,
                total: pv.price * item.quantity,
                notes: item.notes,
              };
            }),
          },
        },
        include: orderInclude,
      });

      if (!isPrepay) {
        await consumeIngredientsForCompletedOrder(tx, {
          orderId: newOrder.id,
          tenantId,
          userId,
          sessionId,
          items: data.items.map((item) => ({
            productVariantId: item.productVariantId,
            quantity: item.quantity,
          })),
        });
      }

      if (isPrepay && data.tableId && data.type === "DINE_IN") {
        await tx.table.update({
          where: { id: data.tableId },
          data: { status: "OCCUPIED", currentOrderId: newOrder.id },
        });
      }

      return newOrder;
    });

    return toOrder(order);
  },

  async updateOrderStatus(
    orderId: string,
    data: UpdateOrderStatusInput,
    tenantId: string,
    sessionId: string,
    userId: string,
  ): Promise<{ order: Order; changes: OrderChanges }> {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: { status: true, sessionId: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);

    const previousStatus = order.status as OrderStatus;

    const isValidTransition = await workflowService.validateTransition(
      tenantId,
      order.status as OrderStatus,
      data.status as OrderStatus,
    );

    if (!isValidTransition) {
      throw new Error(
        `Cannot transition from ${order.status} to ${data.status}`,
      );
    }

    if (data.status === "CANCELLED") {
      const cancelled = await orderService.cancelOrder(
        orderId,
        tenantId,
        sessionId,
      );
      const changes: OrderChanges = {
        fields: computeFieldChanges([
          { field: "Status", oldValue: previousStatus, newValue: data.status },
        ]),
      };
      return { order: cancelled, changes };
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      if (data.status === "COMPLETED" && order.status !== "COMPLETED") {
        const orderItems = await tx.orderItem.findMany({
          where: { orderId },
          select: { productVariantId: true, quantity: true },
        });

        await consumeIngredientsForCompletedOrder(tx, {
          orderId,
          tenantId,
          userId,
          sessionId,
          items: orderItems,
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: {
          status: data.status,
          ...(data.status === "COMPLETED" && { completedAt: new Date() }),
        },
        include: orderInclude,
      });
    });

    const changes: OrderChanges = {
      fields: computeFieldChanges([
        { field: "Status", oldValue: previousStatus, newValue: data.status },
      ]),
    };

    return { order: toOrder(updatedOrder), changes };
  },

  async updateOrderItems(
    orderId: string,
    data: UpdateOrderItemsInput,
    tenantId: string,
    tenantSettings: TokenTenantSettings,
    sessionId: string,
  ): Promise<{ order: Order; changes: OrderChanges }> {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: {
        status: true,
        sessionId: true,
        type: true,
        deliveryCharge: true,
        discount: true,
        paymentStatus: true,
        total: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);

    const workflowConfig = await workflowService.getWorkflowConfig(tenantId);

    assertOrderCanBeChanged(
      order.status as OrderStatus,
      workflowConfig.statuses,
      workflowConfig.lockStatus,
      `Cannot update items once the order reaches ${workflowConfig.lockStatus}`,
      "ORDER_LOCKED_FOR_ITEM_UPDATES",
    );

    const oldItems = await prisma.orderItem.findMany({
      where: { orderId },
      select: {
        productVariantId: true,
        productName: true,
        variantName: true,
        quantity: true,
        notes: true,
        productVariant: {
          select: {
            sku: true,
            product: { select: { excludeFromKOT: true } },
          },
        },
      },
    });

    const oldItemSnapshots: OldItemSnapshot[] = oldItems.map((item) => ({
      productVariantId: item.productVariantId,
      productName: item.productName,
      variantName: item.variantName,
      quantity: item.quantity,
      notes: item.notes,
      sku: item.productVariant?.sku ?? null,
      excludeFromKOT: item.productVariant?.product?.excludeFromKOT ?? false,
    }));

    const variantIds = getUniqueVariantIds(data.items);
    const productVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, product: { tenantId } },
      select: {
        id: true,
        price: true,
        sku: true,
        product: { select: { name: true, excludeFromKOT: true } },
        variant: { select: { name: true } },
        productIngredients: {
          select: {
            quantityNeeded: true,
            ingredient: {
              select: {
                id: true,
                name: true,
                currentStock: true,
              },
            },
          },
        },
      },
    });

    if (productVariants.length !== variantIds.length) {
      throw new Error(
        "Some product variants not found or do not belong to this tenant",
      );
    }

    assertIngredientStockAvailability(data.items, productVariants);

    const { subtotal, taxAmount, serviceCharge } = calculateTotalsFromVariants(
      data.items,
      productVariants,
      tenantSettings,
      order.deliveryCharge ?? 0,
    );
    const pricing = calculateOrderPricing({
      subtotal,
      taxAmount,
      serviceCharge,
      deliveryCharge: order.deliveryCharge ?? 0,
      discount: order.discount ?? 0,
    });

    await prisma.orderItem.deleteMany({ where: { orderId } });

    const wasPrepaid =
      order.paymentStatus === "PAID" && order.status !== "COMPLETED";
    const totalChanged =
      amountToCents(pricing.total) !== amountToCents(order.total);
    const revertPayment = wasPrepaid && totalChanged;

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        subtotal,
        taxAmount,
        serviceCharge,
        total: pricing.total,
        ...(revertPayment && { paymentStatus: "PENDING" }),
        items: {
          create: data.items.map((item) => {
            const pv = productVariants.find(
              (v) => v.id === item.productVariantId,
            )!;
            return {
              productVariantId: item.productVariantId,
              productName: pv.product.name,
              variantName: pv.variant.name,
              quantity: item.quantity,
              unitPrice: pv.price,
              total: pv.price * item.quantity,
              notes: item.notes,
            };
          }),
        },
      },
      include: orderInclude,
    });

    const itemChanges = computeItemChanges(
      oldItemSnapshots,
      data.items,
      productVariants,
    );

    return { order: toOrder(updatedOrder), changes: { items: itemChanges } };
  },

  async updateOrderMetadata(
    orderId: string,
    data: UpdateOrderMetadataInput,
    tenantId: string,
    sessionId: string,
  ): Promise<{ order: Order; changes: OrderChanges }> {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: {
        status: true,
        sessionId: true,
        type: true,
        subtotal: true,
        taxAmount: true,
        serviceCharge: true,
        discount: true,
        customerName: true,
        customerPhone: true,
        customerAddress: true,
        deliveryCharge: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);

    const workflowConfig = await workflowService.getWorkflowConfig(tenantId);

    assertOrderCanBeChanged(
      order.status as OrderStatus,
      workflowConfig.statuses,
      workflowConfig.lockStatus,
      `Cannot update order info once the order reaches ${workflowConfig.lockStatus}`,
      "ORDER_LOCKED_FOR_METADATA_UPDATES",
    );

    const customerName =
      data.customerName !== undefined
        ? normalizeOptionalTextValue(data.customerName)
        : (order.customerName ?? null);
    const customerPhone =
      data.customerPhone !== undefined
        ? normalizeOptionalTextValue(data.customerPhone)
        : (order.customerPhone ?? null);
    const customerAddress =
      data.customerAddress !== undefined
        ? normalizeOptionalTextValue(data.customerAddress)
        : (order.customerAddress ?? null);
    const deliveryCharge = resolveDeliveryChargePayload(
      order.type as OrderType,
      data,
      {
        fallbackDeliveryCharge: order.deliveryCharge ?? 0,
      },
    );

    if (order.type === "DELIVERY" && !customerPhone) {
      throw new AppError(
        "INVALID_ORDER_METADATA",
        "Customer phone is required for delivery orders",
        400,
      );
    }

    const pricing = calculateOrderPricing({
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      serviceCharge: order.serviceCharge,
      deliveryCharge,
      discount: order.discount ?? 0,
    });

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        customerName,
        customerPhone,
        customerAddress,
        deliveryCharge,
        total: pricing.total,
      },
      include: orderInclude,
    });

    const fieldChanges = computeFieldChanges([
      {
        field: "Customer name",
        oldValue: order.customerName,
        newValue: customerName,
      },
      {
        field: "Phone",
        oldValue: order.customerPhone,
        newValue: customerPhone,
      },
      {
        field: "Address",
        oldValue: order.customerAddress,
        newValue: customerAddress,
      },
      {
        field: "Delivery charge",
        oldValue: String(order.deliveryCharge ?? 0),
        newValue: String(deliveryCharge),
      },
    ]);

    return { order: toOrder(updatedOrder), changes: { fields: fieldChanges } };
  },

  async updateResponsibleUser(
    orderId: string,
    data: UpdateOrderResponsibleUserInput,
    tenantId: string,
    sessionId: string,
  ): Promise<{ order: Order; changes: OrderChanges }> {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: {
        status: true,
        sessionId: true,
        responsibleUser: {
          select: { name: true },
        },
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);
    assertOrderResponsibilityCanBeChanged(order.status as OrderStatus);

    const newUser = await getAssignableResponsibleUser(
      prisma,
      data.responsibleUserId,
      tenantId,
    );

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        responsibleUserId: data.responsibleUserId,
      },
      include: orderInclude,
    });

    const fieldChanges = computeFieldChanges([
      {
        field: "Responsible staff",
        oldValue: order.responsibleUser?.name,
        newValue: newUser.name,
      },
    ]);

    return { order: toOrder(updatedOrder), changes: { fields: fieldChanges } };
  },

  async processPayment(
    orderId: string,
    data: ProcessPaymentInput,
    tenantId: string,
    sessionId: string,
    userId: string,
  ) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: {
        tableId: true,
        sessionId: true,
        type: true,
        status: true,
        subtotal: true,
        taxAmount: true,
        serviceCharge: true,
        deliveryCharge: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);

    if (order.status === "CANCELLED") {
      throw new AppError(
        "ORDER_CANCELLED",
        "Cannot process payment for a cancelled order",
        409,
      );
    }

    const deliveryCharge = resolveDeliveryChargePayload(
      order.type as OrderType,
      data,
      {
        fallbackDeliveryCharge: order.deliveryCharge ?? 0,
      },
    );
    const pricingBeforeDiscount = calculateOrderPricing({
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      serviceCharge: order.serviceCharge,
      deliveryCharge,
    });
    const { discount, discountReason } = resolveDiscountPayload(
      data,
      pricingBeforeDiscount.preDiscountTotal,
    );
    const pricing = calculateOrderPricing({
      subtotal: order.subtotal,
      taxAmount: order.taxAmount,
      serviceCharge: order.serviceCharge,
      deliveryCharge,
      discount,
    });
    const paidAmount =
      data.paidAmount === undefined
        ? undefined
        : normalizeCurrencyAmount(data.paidAmount);

    if (data.paymentMethod === "CASH") {
      if (pricing.totalCents > 0 && paidAmount === undefined) {
        throw new Error("Paid amount is required for cash payments");
      }

      if (
        paidAmount !== undefined &&
        amountToCents(paidAmount) < pricing.totalCents
      ) {
        throw new Error("Paid amount is less than order total");
      }
    }

    const isPrepay = data.prepay === true;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      if (!isPrepay) {
        const transitionedToCompleted = await tx.order.updateMany({
          where: {
            id: orderId,
            tenantId,
            status: { not: "COMPLETED" },
          },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
        });

        if (transitionedToCompleted.count > 0) {
          const orderItems = await tx.orderItem.findMany({
            where: { orderId },
            select: { productVariantId: true, quantity: true },
          });

          await consumeIngredientsForCompletedOrder(tx, {
            orderId,
            tenantId,
            userId,
            sessionId,
            items: orderItems,
          });
        }
      }

      const paidOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          deliveryCharge,
          discount,
          discountReason,
          total: pricing.total,
          paymentStatus: "PAID",
          paymentMethod: data.paymentMethod,
          paidAmount,
        },
        include: orderInclude,
      });

      if (!isPrepay && order.tableId) {
        await tx.table.update({
          where: { id: order.tableId },
          data: {
            status: "AVAILABLE",
            currentOrderId: null,
          },
        });
      }

      return paidOrder;
    });

    return toOrder(updatedOrder);
  },

  async cancelOrder(orderId: string, tenantId: string, sessionId: string) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      select: {
        status: true,
        tableId: true,
        sessionId: true,
        paymentStatus: true,
        paidAmount: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }
    assertOrderBelongsToOpenSession(order, sessionId);

    if (order.status === "CANCELLED") {
      throw new AppError(
        "ORDER_ALREADY_CANCELLED",
        "Order is already cancelled",
        409,
      );
    }

    const workflowConfig = await workflowService.getWorkflowConfig(tenantId);

    assertOrderCanBeChanged(
      order.status as OrderStatus,
      workflowConfig.statuses,
      workflowConfig.lockStatus,
      `Cannot cancel order once it reaches ${workflowConfig.lockStatus}`,
      "ORDER_LOCKED_FOR_CANCELLATION",
    );

    const wasPrepaid =
      order.paymentStatus === "PAID" &&
      order.paidAmount != null &&
      order.paidAmount > 0;

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "CANCELLED",
        ...(wasPrepaid && { paymentStatus: "PENDING" }),
      },
      include: orderInclude,
    });

    if (order.tableId) {
      await prisma.table.update({
        where: { id: order.tableId },
        data: {
          status: "AVAILABLE",
          currentOrderId: null,
        },
      });
    }

    return toOrder(updatedOrder);
  },
};
