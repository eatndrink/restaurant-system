import { useCallback } from "react";
import { useDisclosure } from "@heroui/modal";

import {
  useBulkIngredientValidate,
  useBulkIngredientImport,
} from "@/lib/client/queries/ingredient.query";
import { ingredientService } from "@/lib/client/services/ingredient.service";
import { generateCSV, downloadCSV } from "@/lib/shared/utils/csv";
import {
  INGREDIENT_CSV_HEADERS,
  INGREDIENT_SAMPLE_DATA,
} from "@/lib/shared/constants/bulk-import.constants";

export function useIngredientBulkImport() {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();
  const validateMutation = useBulkIngredientValidate();
  const importMutation = useBulkIngredientImport();

  const handleDownloadTemplate = useCallback(async () => {
    try {
      const ingredients = await ingredientService.exportAll();

      const rows =
        ingredients.length > 0
          ? ingredients.map((ing) => ({
              name: ing.name,
              intakeUnit: ing.intakeUnit,
              usageUnit: ing.usageUnit,
              conversionRate: ing.conversionRate,
              currentStock: ing.currentStock,
              lowStockThreshold: ing.lowStockThreshold,
              costPerIntakeUnit: ing.costPerIntakeUnit ?? "",
              supplier: ing.supplier ?? "",
            }))
          : INGREDIENT_SAMPLE_DATA;

      const csv = generateCSV(INGREDIENT_CSV_HEADERS, rows);
      downloadCSV(`ingredients-template.csv`, csv);
    } catch {
      const csv = generateCSV(INGREDIENT_CSV_HEADERS, INGREDIENT_SAMPLE_DATA);
      downloadCSV(`ingredients-template.csv`, csv);
    }
  }, []);

  const handleValidate = useCallback(
    async (rows: Record<string, unknown>[]) => {
      return validateMutation.mutateAsync(rows);
    },
    [validateMutation],
  );

  const handleCommit = useCallback(
    async (rows: Record<string, unknown>[]) => {
      const result = await importMutation.mutateAsync(rows);
      return result;
    },
    [importMutation],
  );

  const handleExport = useCallback(async () => {
    const ingredients = await ingredientService.exportAll();

    if (ingredients.length === 0) return;

    const rows = ingredients.map((ing) => ({
      name: ing.name,
      intakeUnit: ing.intakeUnit,
      usageUnit: ing.usageUnit,
      conversionRate: ing.conversionRate,
      currentStock: ing.currentStock,
      lowStockThreshold: ing.lowStockThreshold,
      costPerIntakeUnit: ing.costPerIntakeUnit ?? "",
      supplier: ing.supplier ?? "",
    }));

    const csv = generateCSV(INGREDIENT_CSV_HEADERS, rows);
    downloadCSV(`ingredients-export.csv`, csv);
  }, []);

  return {
    isOpen,
    onOpen,
    onClose,
    onOpenChange,
    handleDownloadTemplate,
    handleValidate,
    handleCommit,
    handleExport,
    headers: INGREDIENT_CSV_HEADERS,
  };
}
