import type { Column } from "@/components/ui/data-table"
import type { Expense } from "@/lib/shared/types"

export const EXPENSE_COLUMNS: Column<Expense>[] = [
  {
    uid: "categoryName",
    name: "Category",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "amount",
    name: "Amount",
    sortable: true,
    sortType: "number",
    align: "end",
  },
  {
    uid: "paymentMethod",
    name: "Payment",
    sortable: true,
  },
  {
    uid: "description",
    name: "Description",
    sortable: false,
  },
  {
    uid: "createdByName",
    name: "Logged By",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "createdAt",
    name: "Time",
    sortable: true,
    sortType: "date",
  },
  {
    uid: "actions",
    name: "",
    sortable: false,
    align: "end",
  },
]
