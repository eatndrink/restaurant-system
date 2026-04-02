import type { CSVHeader } from "@/lib/shared/utils/csv";

import { UNIT_OPTIONS } from "@/lib/shared/constants/inventory.constants";

const VALID_UNITS = UNIT_OPTIONS.map((u) => u.key);

export const INGREDIENT_CSV_HEADERS: CSVHeader[] = [
  { key: "name", label: "Name", required: true, type: "string" },
  {
    key: "intakeUnit",
    label: "Intake Unit",
    required: true,
    type: "string",
    options: VALID_UNITS,
  },
  {
    key: "usageUnit",
    label: "Usage Unit",
    required: true,
    type: "string",
    options: VALID_UNITS,
  },
  {
    key: "conversionRate",
    label: "Conversion Rate",
    required: true,
    type: "number",
  },
  {
    key: "currentStock",
    label: "Current Stock",
    required: false,
    type: "number",
  },
  {
    key: "lowStockThreshold",
    label: "Low Stock Threshold",
    required: false,
    type: "number",
  },
  {
    key: "costPerIntakeUnit",
    label: "Cost Per Intake Unit",
    required: false,
    type: "number",
  },
  { key: "supplier", label: "Supplier", required: false, type: "string" },
];

export const RECIPE_CSV_HEADERS: CSVHeader[] = [
  {
    key: "productName",
    label: "Product Name",
    required: true,
    type: "string",
    readOnly: true,
  },
  {
    key: "variantName",
    label: "Variant Name",
    required: true,
    type: "string",
    readOnly: true,
  },
  {
    key: "productVariantId",
    label: "Product Variant ID",
    required: true,
    type: "string",
    readOnly: true,
  },
  {
    key: "ingredientName",
    label: "Ingredient Name",
    required: true,
    type: "string",
  },
  {
    key: "quantityNeeded",
    label: "Quantity Needed",
    required: true,
    type: "number",
  },
];

export const INGREDIENT_SAMPLE_DATA: Record<string, unknown>[] = [
  {
    name: "Chicken Breast",
    intakeUnit: "kg",
    usageUnit: "g",
    conversionRate: 1000,
    currentStock: 5000,
    lowStockThreshold: 2000,
    costPerIntakeUnit: 450,
    supplier: "Metro Cash & Carry",
  },
  {
    name: "Olive Oil",
    intakeUnit: "litre",
    usageUnit: "ml",
    conversionRate: 1000,
    currentStock: 3000,
    lowStockThreshold: 500,
    costPerIntakeUnit: 800,
    supplier: "",
  },
  {
    name: "Burger Buns",
    intakeUnit: "pack",
    usageUnit: "pieces",
    conversionRate: 8,
    currentStock: 40,
    lowStockThreshold: 16,
    costPerIntakeUnit: 250,
    supplier: "Local Bakery",
  },
];

export const MAX_BULK_IMPORT_ROWS = 1000;
