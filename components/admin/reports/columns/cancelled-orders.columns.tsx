"use client";

import type { Column } from "@/components/ui/data-table";
import type { CancelledOrderRow } from "@/lib/shared/types/report.types";

import React from "react";
import { Chip } from "@heroui/chip";

import { formatNumber } from "./report.utils";

const ORDER_TYPE_LABELS: Record<string, string> = {
  DINE_IN: "Dine In",
  TAKEAWAY: "Takeaway",
  DELIVERY: "Delivery",
};

export const CANCELLED_ORDERS_COLUMNS: Column<CancelledOrderRow>[] = [
  {
    uid: "orderNumber",
    name: "ORDER #",
    sortable: true,
    sortType: "string",
  },
  { uid: "type", name: "TYPE" },
  { uid: "items", name: "ITEMS" },
  {
    uid: "total",
    name: "TOTAL",
    sortable: true,
    sortType: "number",
    align: "end",
  },
  { uid: "cancelledAt", name: "CANCELLED AT", sortable: true, sortType: "date" },
];

export function renderCancelledOrderCell(
  item: CancelledOrderRow,
  columnKey: string,
): React.ReactNode {
  switch (columnKey) {
    case "orderNumber":
      return <span className="font-medium">#{item.orderNumber}</span>;
    case "type":
      return (
        <Chip size="sm" variant="flat">
          {ORDER_TYPE_LABELS[item.type] ?? item.type}
        </Chip>
      );
    case "items":
      return (
        <div className="max-w-xs truncate text-sm text-default-600">
          {item.items
            .map(
              (i) =>
                `${i.quantity}x ${i.productName}${i.variantName && i.variantName !== "Default" ? ` (${i.variantName})` : ""}`,
            )
            .join(", ")}
        </div>
      );
    case "total":
      return <span className="font-medium">{formatNumber(item.total)}</span>;
    case "cancelledAt":
      return (
        <span className="text-sm text-default-500">
          {new Date(item.cancelledAt).toLocaleString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            month: "short",
            day: "numeric",
          })}
        </span>
      );
    default:
      return "—";
  }
}
