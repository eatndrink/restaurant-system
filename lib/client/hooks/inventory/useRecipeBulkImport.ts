import { useCallback } from "react";
import { useDisclosure } from "@heroui/modal";

import {
  useBulkRecipeValidate,
  useBulkRecipeImport,
} from "@/lib/client/queries/product.query";
import { productService } from "@/lib/client/services/product.service";
import { generateCSV, downloadCSV } from "@/lib/shared/utils/csv";
import { RECIPE_CSV_HEADERS } from "@/lib/shared/constants/bulk-import.constants";

export function useRecipeBulkImport() {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();
  const validateMutation = useBulkRecipeValidate();
  const importMutation = useBulkRecipeImport();

  const handleDownloadTemplate = useCallback(async () => {
    try {
      const rows = await productService.exportRecipes();

      if (rows.length === 0) {
        const csv = generateCSV(RECIPE_CSV_HEADERS, []);
        downloadCSV(`recipes-template.csv`, csv);
        return;
      }

      const csv = generateCSV(RECIPE_CSV_HEADERS, rows);
      downloadCSV(`recipes-template.csv`, csv);
    } catch {
      const csv = generateCSV(RECIPE_CSV_HEADERS, []);
      downloadCSV(`recipes-template.csv`, csv);
    }
  }, []);

  const handleValidate = useCallback(
    async (rows: Record<string, unknown>[]) => {
      const nonEmptyRows = rows.filter(
        (row) =>
          typeof row.ingredientName === "string" &&
          row.ingredientName.trim() !== "",
      );

      if (nonEmptyRows.length === 0) {
        return {
          validatedRows: [],
          summary: {
            total: 0,
            valid: 0,
            errors: 0,
            warnings: 0,
            toCreate: 0,
            toUpdate: 0,
          },
        };
      }

      return validateMutation.mutateAsync(nonEmptyRows);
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
    const rows = await productService.exportRecipes();

    if (rows.length === 0) return;

    const csv = generateCSV(RECIPE_CSV_HEADERS, rows);
    downloadCSV(`recipes-export.csv`, csv);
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
    headers: RECIPE_CSV_HEADERS,
  };
}
