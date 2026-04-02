import type { CSVHeader } from "@/lib/shared/utils/csv";

export type RowValidationStatus = "valid" | "error" | "warning" | "updated";

export interface FieldDiff {
  old: unknown;
  new: unknown;
}

export interface ValidatedRow<T = Record<string, unknown>> {
  rowIndex: number;
  data: T;
  status: RowValidationStatus;
  action: "create" | "update" | "skip";
  errors: Record<string, string>;
  warnings: Record<string, string>;
  diff?: Record<string, FieldDiff>;
  existingId?: string;
}

export interface BulkValidationRequest<T = Record<string, unknown>> {
  rows: T[];
}

export interface BulkValidationResponse<T = Record<string, unknown>> {
  validatedRows: ValidatedRow<T>[];
  summary: {
    total: number;
    valid: number;
    errors: number;
    warnings: number;
    toCreate: number;
    toUpdate: number;
  };
}

export interface BulkImportRequest<T = Record<string, unknown>> {
  rows: T[];
}

export interface BulkImportResult {
  created: number;
  updated: number;
  unchanged: number;
  total: number;
}

export type { CSVHeader };

export type BulkImportStep = "upload" | "preview" | "confirm";

export interface BulkImportDrawerProps<T = Record<string, unknown>> {
  isOpen: boolean;
  onOpenChange: () => void;
  title: string;
  description?: string;
  headers: CSVHeader[];
  onDownloadTemplate: () => void;
  onValidate: (
    rows: Record<string, unknown>[],
  ) => Promise<BulkValidationResponse<T>>;
  onCommit: (rows: T[]) => Promise<BulkImportResult>;
  templateFileName?: string;
}
