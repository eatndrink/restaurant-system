import Papa from "papaparse";

export interface CSVHeader {
  key: string;
  label: string;
  required: boolean;
  type: "string" | "number";
  options?: string[];
  readOnly?: boolean;
}

export interface ParsedRow {
  rowIndex: number;
  data: Record<string, string | number | null>;
  rawData: Record<string, string>;
}

export interface CSVParseError {
  rowIndex: number;
  column: string;
  message: string;
}

export interface CSVParseResult {
  rows: ParsedRow[];
  errors: CSVParseError[];
  headers: string[];
}

const BOM = "\uFEFF";

export function generateCSV(
  headers: CSVHeader[],
  rows: Record<string, unknown>[],
): string {
  const headerLabels = headers.map((h) =>
    h.required ? `${h.label} *` : `${h.label} (optional)`,
  );

  const dataRows = rows.map((row) =>
    headers.map((h) => {
      const value = row[h.key];
      if (value === null || value === undefined || value === "") return "";
      return String(value);
    }),
  );

  const csv = Papa.unparse({ fields: headerLabels, data: dataRows });
  return BOM + csv;
}

export function parseCSV(
  content: string,
  headers: CSVHeader[],
): CSVParseResult {
  let cleaned = content;
  if (cleaned.startsWith(BOM)) {
    cleaned = cleaned.slice(1);
  }

  const result = Papa.parse<string[]>(cleaned, {
    skipEmptyLines: true,
  });

  if (result.data.length === 0) {
    return {
      rows: [],
      errors: [{ rowIndex: 0, column: "", message: "CSV file is empty" }],
      headers: [],
    };
  }

  const csvHeaders = result.data[0];
  const normalizedCSVHeaders = csvHeaders.map((h) =>
    h
      .replace(/\s*\*$/, "")
      .replace(/\s*\(optional\)$/, "")
      .trim()
      .toLowerCase(),
  );

  const headerMapping: Map<number, CSVHeader> = new Map();
  for (const header of headers) {
    const index = normalizedCSVHeaders.findIndex(
      (h) => h === header.label.toLowerCase(),
    );
    if (index !== -1) {
      headerMapping.set(index, header);
    }
  }

  const missingRequired = headers.filter(
    (h) =>
      h.required &&
      !Array.from(headerMapping.values()).some(
        (mapped) => mapped.key === h.key,
      ),
  );

  const errors: CSVParseError[] = missingRequired.map((h) => ({
    rowIndex: 0,
    column: h.key,
    message: `Required column "${h.label}" not found in CSV`,
  }));

  if (missingRequired.length > 0) {
    return { rows: [], errors, headers: csvHeaders };
  }

  const rows: ParsedRow[] = [];

  for (let i = 1; i < result.data.length; i++) {
    const fields = result.data[i];
    const data: Record<string, string | number | null> = {};
    const rawData: Record<string, string> = {};

    for (const [colIndex, header] of Array.from(headerMapping)) {
      const rawValue = (fields[colIndex] ?? "").trim();
      rawData[header.key] = rawValue;

      if (rawValue === "") {
        data[header.key] = header.type === "number" ? null : "";
      } else if (header.type === "number") {
        const num = Number(rawValue);
        if (isNaN(num)) {
          errors.push({
            rowIndex: i,
            column: header.key,
            message: `"${rawValue}" is not a valid number for "${header.label}"`,
          });
          data[header.key] = null;
        } else {
          data[header.key] = num;
        }
      } else {
        data[header.key] = rawValue;
      }
    }

    for (const header of headers) {
      if (!(header.key in data)) {
        data[header.key] = header.type === "number" ? null : "";
        rawData[header.key] = "";
      }
    }

    rows.push({ rowIndex: i, data, rawData });
  }

  return { rows, errors, headers: csvHeaders };
}

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function readCSVFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      reject(new Error("Please upload a CSV file"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("File size must be less than 5MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}
