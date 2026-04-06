import type {
  Ingredient,
  IngredientListResponse,
  BulkValidationResponse,
  ValidatedRow,
  BulkImportResult,
} from "@/lib/shared/types";
import type {
  CreateIngredientInput,
  UpdateIngredientInput,
  RestockIngredientInput,
  AdjustStockInput,
  IngredientQueryInput,
  BatchRestockInput,
  BatchAdjustInput,
  BulkIngredientRow,
} from "@/lib/server/validations/ingredient.schema";
import type { BatchRestockResponse, BatchAdjustResponse } from "@/lib/shared/types";

import { prisma } from "@/lib/server/prisma";
import { UNIT_OPTIONS } from "@/lib/shared/constants/inventory.constants";

const VALID_UNITS = new Set(UNIT_OPTIONS.map((u) => u.key));

function toIngredient(prismaIngredient: any): Ingredient {
  return {
    id: prismaIngredient.id,
    name: prismaIngredient.name,
    intakeUnit: prismaIngredient.intakeUnit,
    usageUnit: prismaIngredient.usageUnit,
    conversionRate: prismaIngredient.conversionRate,
    currentStock: prismaIngredient.currentStock,
    lowStockThreshold: prismaIngredient.lowStockThreshold,
    costPerIntakeUnit: prismaIngredient.costPerIntakeUnit,
    supplier: prismaIngredient.supplier,
    reportCategoryId: prismaIngredient.reportCategoryId ?? null,
    reportCategoryName: prismaIngredient.reportCategory?.name ?? null,
    isActive: prismaIngredient.isActive,
    createdAt: prismaIngredient.createdAt.toISOString(),
    updatedAt: prismaIngredient.updatedAt.toISOString(),
  };
}

const ingredientSelect = {
  id: true,
  name: true,
  intakeUnit: true,
  usageUnit: true,
  conversionRate: true,
  currentStock: true,
  lowStockThreshold: true,
  costPerIntakeUnit: true,
  supplier: true,
  reportCategoryId: true,
  reportCategory: { select: { name: true } },
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export const ingredientService = {
  getAll: async (
    params: IngredientQueryInput,
    tenantId: string,
  ): Promise<IngredientListResponse> => {
    const { search, isActive, page, limit } = params;

    const where: any = { tenantId };

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const [ingredients, total] = await Promise.all([
      prisma.ingredient.findMany({
        where,
        select: ingredientSelect,
        orderBy: { name: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.ingredient.count({ where }),
    ]);

    return {
      ingredients: ingredients.map(toIngredient),
      total,
      page,
      limit,
    };
  },

  getById: async (id: string, tenantId: string): Promise<Ingredient | null> => {
    const ingredient = await prisma.ingredient.findFirst({
      where: { id, tenantId },
      select: ingredientSelect,
    });

    return ingredient ? toIngredient(ingredient) : null;
  },

  create: async (
    data: CreateIngredientInput,
    tenantId: string,
  ): Promise<Ingredient> => {
    const ingredient = await prisma.ingredient.create({
      data: {
        ...data,
        tenantId,
      },
      select: ingredientSelect,
    });

    return toIngredient(ingredient);
  },

  update: async (
    id: string,
    data: UpdateIngredientInput,
    tenantId: string,
  ): Promise<Ingredient> => {
    const ingredient = await prisma.ingredient.update({
      where: { id, tenantId },
      data,
      select: ingredientSelect,
    });

    return toIngredient(ingredient);
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.ingredient.deleteMany({
      where: { id, tenantId },
    });
  },

  restock: async (
    id: string,
    data: RestockIngredientInput,
    userId: string,
    tenantId: string,
    sessionId: string,
  ): Promise<Ingredient> => {
    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.findFirst({
        where: { id, tenantId },
        select: { id: true, conversionRate: true },
      });

      if (!ingredient) {
        throw new Error("Ingredient not found");
      }

      const addedQuantity =
        data.quantityInIntakeUnit * ingredient.conversionRate;

      const updated = await tx.ingredient.update({
        where: { id, tenantId },
        data: { currentStock: { increment: addedQuantity } },
        select: ingredientSelect,
      });

      const newStock = updated.currentStock;
      const previousStock = newStock - addedQuantity;

      await tx.inventoryLog.create({
        data: {
          tenantId,
          ingredientId: id,
          type: "RESTOCK",
          quantity: addedQuantity,
          previousStock,
          newStock,
          notes: data.notes,
          performedById: userId,
          sessionId,
        },
      });

      return toIngredient(updated);
    });
  },

  adjustStock: async (
    id: string,
    data: AdjustStockInput,
    userId: string,
    tenantId: string,
    sessionId: string,
  ): Promise<Ingredient> => {
    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.findFirst({
        where: { id, tenantId },
        select: { id: true },
      });

      if (!ingredient) {
        throw new Error("Ingredient not found");
      }

      const updated = await tx.ingredient.update({
        where: { id, tenantId },
        data: { currentStock: { increment: data.quantity } },
        select: ingredientSelect,
      });

      const newStock = updated.currentStock;
      const previousStock = newStock - data.quantity;

      if (newStock < 0) {
        throw new Error("Insufficient stock for this adjustment");
      }

      await tx.inventoryLog.create({
        data: {
          tenantId,
          ingredientId: id,
          type: data.type,
          quantity: data.quantity,
          previousStock,
          newStock,
          notes: data.notes,
          performedById: userId,
          sessionId,
        },
      });

      return toIngredient(updated);
    });
  },

  batchRestock: async (
    data: BatchRestockInput,
    userId: string,
    tenantId: string,
    sessionId: string,
  ): Promise<BatchRestockResponse> => {
    return prisma.$transaction(async (tx) => {
      for (const item of data.items) {
        const ingredient = await tx.ingredient.findFirst({
          where: { id: item.ingredientId, tenantId },
          select: { id: true, conversionRate: true },
        });

        if (!ingredient) {
          throw new Error(`Ingredient ${item.ingredientId} not found`);
        }

        const addedQuantity =
          item.quantityInIntakeUnit * ingredient.conversionRate;

        const updated = await tx.ingredient.update({
          where: { id: item.ingredientId, tenantId },
          data: { currentStock: { increment: addedQuantity } },
          select: { currentStock: true },
        });

        const newStock = updated.currentStock;
        const previousStock = newStock - addedQuantity;

        await tx.inventoryLog.create({
          data: {
            tenantId,
            ingredientId: item.ingredientId,
            type: "RESTOCK",
            quantity: addedQuantity,
            previousStock,
            newStock,
            notes: item.notes,
            performedById: userId,
            sessionId,
          },
        });
      }

      return { restockedCount: data.items.length };
    });
  },

  batchAdjust: async (
    data: BatchAdjustInput,
    userId: string,
    tenantId: string,
    sessionId: string,
  ): Promise<BatchAdjustResponse> => {
    return prisma.$transaction(async (tx) => {
      for (const item of data.items) {
        const ingredient = await tx.ingredient.findFirst({
          where: { id: item.ingredientId, tenantId },
          select: { id: true },
        });

        if (!ingredient) {
          throw new Error(`Ingredient ${item.ingredientId} not found`);
        }

        const updated = await tx.ingredient.update({
          where: { id: item.ingredientId, tenantId },
          data: { currentStock: { increment: item.quantity } },
          select: { currentStock: true },
        });

        const newStock = updated.currentStock;
        const previousStock = newStock - item.quantity;

        if (newStock < 0) {
          throw new Error("Insufficient stock for this adjustment");
        }

        await tx.inventoryLog.create({
          data: {
            tenantId,
            ingredientId: item.ingredientId,
            type: data.type,
            quantity: item.quantity,
            previousStock,
            newStock,
            notes: item.notes,
            performedById: userId,
            sessionId,
          },
        });
      }

      return { adjustedCount: data.items.length };
    });
  },

  exportAll: async (tenantId: string): Promise<Ingredient[]> => {
    const ingredients = await prisma.ingredient.findMany({
      where: { tenantId },
      select: ingredientSelect,
      orderBy: { name: "asc" },
    });
    return ingredients.map(toIngredient);
  },

  bulkValidate: async (
    rows: BulkIngredientRow[],
    tenantId: string,
  ): Promise<BulkValidationResponse> => {
    const existing = await prisma.ingredient.findMany({
      where: { tenantId },
      select: {
        id: true,
        name: true,
        intakeUnit: true,
        usageUnit: true,
        conversionRate: true,
        currentStock: true,
        lowStockThreshold: true,
        costPerIntakeUnit: true,
        supplier: true,
      },
    });

    const existingByName = new Map(
      existing.map((i) => [i.name.toLowerCase(), i]),
    );
    const namesSeen = new Map<string, number>();

    let errorCount = 0;
    let warningCount = 0;
    let toCreate = 0;
    let toUpdate = 0;

    const validatedRows: ValidatedRow[] = rows.map((row, index) => {
      const errors: Record<string, string> = {};
      const warnings: Record<string, string> = {};
      const rowIndex = index + 1;

      if (!row.name || row.name.trim() === "") {
        errors.name = "Name is required";
      } else {
        const nameLower = row.name.trim().toLowerCase();
        const prevRow = namesSeen.get(nameLower);
        if (prevRow !== undefined) {
          errors.name = `Duplicate name (same as row ${prevRow})`;
        }
        namesSeen.set(nameLower, rowIndex);
      }

      if (row.intakeUnit && !VALID_UNITS.has(row.intakeUnit)) {
        errors.intakeUnit = `Invalid unit. Valid: ${Array.from(VALID_UNITS).join(", ")}`;
      }
      if (row.usageUnit && !VALID_UNITS.has(row.usageUnit)) {
        errors.usageUnit = `Invalid unit. Valid: ${Array.from(VALID_UNITS).join(", ")}`;
      }

      if (!row.intakeUnit) errors.intakeUnit = "Intake unit is required";
      if (!row.usageUnit) errors.usageUnit = "Usage unit is required";
      if (
        row.conversionRate === null ||
        row.conversionRate === undefined ||
        row.conversionRate <= 0
      ) {
        errors.conversionRate = "Must be a positive number";
      }

      const hasErrors = Object.keys(errors).length > 0;
      const existingIngredient = row.name
        ? existingByName.get(row.name.trim().toLowerCase())
        : undefined;
      const isUpdate = !!existingIngredient;

      let diff: Record<string, { old: unknown; new: unknown }> | undefined;
      if (isUpdate && existingIngredient) {
        diff = {};
        if (
          row.intakeUnit &&
          row.intakeUnit !== existingIngredient.intakeUnit
        ) {
          diff.intakeUnit = {
            old: existingIngredient.intakeUnit,
            new: row.intakeUnit,
          };
        }
        if (row.usageUnit && row.usageUnit !== existingIngredient.usageUnit) {
          diff.usageUnit = {
            old: existingIngredient.usageUnit,
            new: row.usageUnit,
          };
        }
        if (
          row.conversionRate &&
          row.conversionRate !== existingIngredient.conversionRate
        ) {
          diff.conversionRate = {
            old: existingIngredient.conversionRate,
            new: row.conversionRate,
          };
        }
        if (
          row.lowStockThreshold !== null &&
          row.lowStockThreshold !== undefined &&
          row.lowStockThreshold !== existingIngredient.lowStockThreshold
        ) {
          diff.lowStockThreshold = {
            old: existingIngredient.lowStockThreshold,
            new: row.lowStockThreshold,
          };
        }
        if (
          row.costPerIntakeUnit !== null &&
          row.costPerIntakeUnit !== undefined &&
          row.costPerIntakeUnit !== existingIngredient.costPerIntakeUnit
        ) {
          diff.costPerIntakeUnit = {
            old: existingIngredient.costPerIntakeUnit,
            new: row.costPerIntakeUnit,
          };
        }
        if (
          row.supplier !== null &&
          row.supplier !== undefined &&
          row.supplier !== existingIngredient.supplier
        ) {
          diff.supplier = {
            old: existingIngredient.supplier,
            new: row.supplier,
          };
        }
        if (
          row.currentStock !== null &&
          row.currentStock !== undefined &&
          row.currentStock !== existingIngredient.currentStock
        ) {
          diff.currentStock = {
            old: existingIngredient.currentStock,
            new: row.currentStock,
          };
          warnings.currentStock = "Stock will be overwritten (not added)";
        }
        if (Object.keys(diff).length === 0) diff = undefined;
      }

      let status: "valid" | "error" | "warning" | "updated";
      if (hasErrors) {
        status = "error";
        errorCount++;
      } else if (isUpdate && diff) {
        status = "updated";
        toUpdate++;
        if (Object.keys(warnings).length > 0) warningCount++;
      } else if (isUpdate && !diff) {
        status = "valid";
        toUpdate++;
      } else {
        status = "valid";
        toCreate++;
        if (Object.keys(warnings).length > 0) warningCount++;
      }

      return {
        rowIndex,
        data: row,
        status,
        action: hasErrors ? "skip" : isUpdate ? "update" : "create",
        errors,
        warnings,
        diff,
        existingId: existingIngredient?.id,
      };
    });

    return {
      validatedRows,
      summary: {
        total: rows.length,
        valid: rows.length - errorCount,
        errors: errorCount,
        warnings: warningCount,
        toCreate,
        toUpdate,
      },
    };
  },

  bulkImport: async (
    rows: BulkIngredientRow[],
    tenantId: string,
  ): Promise<BulkImportResult> => {
    const existing = await prisma.ingredient.findMany({
      where: { tenantId },
      select: { id: true, name: true },
    });
    const existingByName = new Map(
      existing.map((i) => [i.name.toLowerCase(), i.id]),
    );

    let created = 0;
    let updated = 0;
    let unchanged = 0;

    await prisma.$transaction(async (tx) => {
      for (const row of rows) {
        const nameLower = row.name.trim().toLowerCase();
        const existingId = existingByName.get(nameLower);

        if (existingId) {
          const updateData: Record<string, unknown> = {};
          if (row.intakeUnit) updateData.intakeUnit = row.intakeUnit;
          if (row.usageUnit) updateData.usageUnit = row.usageUnit;
          if (row.conversionRate)
            updateData.conversionRate = row.conversionRate;
          if (row.currentStock !== null && row.currentStock !== undefined)
            updateData.currentStock = row.currentStock;
          if (
            row.lowStockThreshold !== null &&
            row.lowStockThreshold !== undefined
          )
            updateData.lowStockThreshold = row.lowStockThreshold;
          if (
            row.costPerIntakeUnit !== null &&
            row.costPerIntakeUnit !== undefined
          )
            updateData.costPerIntakeUnit = row.costPerIntakeUnit;
          if (row.supplier !== null && row.supplier !== undefined)
            updateData.supplier = row.supplier || null;

          if (Object.keys(updateData).length > 0) {
            await tx.ingredient.update({
              where: { id: existingId },
              data: updateData,
            });
            updated++;
          } else {
            unchanged++;
          }
        } else {
          await tx.ingredient.create({
            data: {
              tenantId,
              name: row.name.trim(),
              intakeUnit: row.intakeUnit,
              usageUnit: row.usageUnit,
              conversionRate: row.conversionRate,
              currentStock: row.currentStock ?? 0,
              lowStockThreshold: row.lowStockThreshold ?? 0,
              costPerIntakeUnit: row.costPerIntakeUnit ?? null,
              supplier: row.supplier || null,
            },
          });
          created++;
          existingByName.set(nameLower, "new");
        }
      }
    });

    return { created, updated, unchanged, total: rows.length };
  },
};
