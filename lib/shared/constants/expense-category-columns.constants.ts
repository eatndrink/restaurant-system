import type { Column } from "@/components/ui/data-table"
import type { ExpenseCategory } from "@/lib/shared/types"

export const EXPENSE_CATEGORY_COLUMNS: Column<ExpenseCategory>[] = [
  {
    uid: "name",
    name: "Name",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "isDefault",
    name: "Default",
    sortable: false,
  },
  {
    uid: "isActive",
    name: "Status",
    sortable: false,
  },
  {
    uid: "actions",
    name: "",
    sortable: false,
    align: "end",
  },
]
