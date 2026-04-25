# Entrypoints

Files where execution begins — servers, CLIs, library public API, scripts.

## `app/layout.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 47

**Exports:**

- `const` **metadata** — [`app/layout.tsx:9`](../app/layout.tsx#L9)
- `const` **viewport** — [`app/layout.tsx:20`](../app/layout.tsx#L20)
- `function` **RootLayout** — [`app/layout.tsx:27`](../app/layout.tsx#L27)

**Imports 1 local file:**

- `app/providers.tsx`

## `prisma/bootstrap.prod.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 281

**Imports 5 local files:**

- `lib/shared/utils/auth-identifier.utils.ts`
- `prisma/seeds/client.ts`
- `prisma/seeds/menuData.ts`
- `prisma/seeds/permissions.ts`
- `prisma/seeds/roles.ts`

## `prisma/seed.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 67

**Imports 10 local files:**

- `prisma/seeds/clear.ts`
- `prisma/seeds/client.ts`
- `prisma/seeds/permissions.ts`
- `prisma/seeds/roles.ts`
- `prisma/seeds/tenants.ts`
- `prisma/seeds/users.ts`
- `prisma/seeds/menuData.ts`
- `prisma/seeds/tables.ts`
- `prisma/seeds/expenseCategories.ts`
- `prisma/seeds/verification.ts`

## `scripts/backfill-auth-identifiers.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 132

**Imports 1 local file:**

- `lib/shared/utils/auth-identifier.utils.ts`

## `server/index.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 109

**Imports 3 local files:**

- `lib/shared/types/socket.types.ts`
- `server/socket.auth.ts`
- `server/socket.handlers.ts`

## `components/pos/POSHeader.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 210

**Exports:**

- `function` **POSHeader** — [`components/pos/POSHeader.tsx:22`](../components/pos/POSHeader.tsx#L22)

**Imports 3 local files:**

- `components/pos/UserMenu.tsx`
- `components/pos/ThemeToggleButton.tsx`
- `components/pos/SessionStatusControl.tsx`

## `lib/server/prisma.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 26

**Exports:**

- `const` **prisma** — [`lib/server/prisma.ts:9`](../lib/server/prisma.ts#L9)

**Imports 1 local file:**

- `lib/server/env.ts`

## `components/admin/reports/CancelledOrdersTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 45

**Exports:**

- `function` **CancelledOrdersTable** — [`components/admin/reports/CancelledOrdersTable.tsx:19`](../components/admin/reports/CancelledOrdersTable.tsx#L19)

**Imports 2 local files:**

- `components/admin/reports/columns/report.utils.ts`
- `components/admin/reports/columns/cancelled-orders.columns.tsx`

## `components/admin/reports/EmployeeTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 58

**Exports:**

- `function` **EmployeeTable** — [`components/admin/reports/EmployeeTable.tsx:19`](../components/admin/reports/EmployeeTable.tsx#L19)

**Imports 2 local files:**

- `components/admin/reports/columns/report.utils.ts`
- `components/admin/reports/columns/employee.columns.tsx`

## `components/admin/reports/ExpenseDetailTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 67

**Exports:**

- `function` **ExpenseDetailTable** — [`components/admin/reports/ExpenseDetailTable.tsx:19`](../components/admin/reports/ExpenseDetailTable.tsx#L19)

**Imports 2 local files:**

- `components/admin/reports/columns/report.utils.ts`
- `components/admin/reports/columns/expense.columns.tsx`

## `components/admin/reports/PaymentBreakdownTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 47

**Exports:**

- `function` **PaymentBreakdownTable** — [`components/admin/reports/PaymentBreakdownTable.tsx:19`](../components/admin/reports/PaymentBreakdownTable.tsx#L19)

**Imports 2 local files:**

- `components/admin/reports/columns/report.utils.ts`
- `components/admin/reports/columns/payment-breakdown.columns.tsx`

## `components/admin/reports/ProductSalesTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 112

**Exports:**

- `function` **ProductSalesTable** — [`components/admin/reports/ProductSalesTable.tsx:22`](../components/admin/reports/ProductSalesTable.tsx#L22)

**Imports 3 local files:**

- `components/admin/reports/columns/report.utils.ts`
- `components/admin/reports/columns/product-sales.columns.tsx`
- `components/admin/reports/ProductSalesFilters.tsx`

## `components/admin/reports/SessionSummaryTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 31

**Exports:**

- `function` **SessionSummaryTable** — [`components/admin/reports/SessionSummaryTable.tsx:16`](../components/admin/reports/SessionSummaryTable.tsx#L16)

**Imports 1 local file:**

- `components/admin/reports/columns/session.columns.tsx`

## `components/pos/ui/BulkImportDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 504

**Exports:**

- `function` **BulkImportDrawer** — [`components/pos/ui/BulkImportDrawer.tsx:46`](../components/pos/ui/BulkImportDrawer.tsx#L46)

**Imports 1 local file:**

- `components/pos/ui/BulkPreviewTable.tsx`

## `lib/client/queries/auth.query.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 95

**Exports:**

- `function` **useStaffLogin** — [`lib/client/queries/auth.query.ts:13`](../lib/client/queries/auth.query.ts#L13)
- `function` **useAdminLogin** — [`lib/client/queries/auth.query.ts:29`](../lib/client/queries/auth.query.ts#L29)
- `function` **useChangePassword** — [`lib/client/queries/auth.query.ts:45`](../lib/client/queries/auth.query.ts#L45)
- `function` **useChangePin** — [`lib/client/queries/auth.query.ts:59`](../lib/client/queries/auth.query.ts#L59)
- `function` **useCurrentUser** — [`lib/client/queries/auth.query.ts:73`](../lib/client/queries/auth.query.ts#L73)
- `function` **useLogout** — [`lib/client/queries/auth.query.ts:82`](../lib/client/queries/auth.query.ts#L82)

**Imports 2 local files:**

- `lib/client/stores/index.ts`
- `lib/client/services/index.ts`

## `lib/client/queries/menu.query.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 24

**Exports:**

- `const` **menuKeys** — [`lib/client/queries/menu.query.ts:8`](../lib/client/queries/menu.query.ts#L8)
- `function` **useMenu** — [`lib/client/queries/menu.query.ts:13`](../lib/client/queries/menu.query.ts#L13)

**Imports 1 local file:**

- `lib/client/api-client.ts`

## `lib/client/queries/order.query.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 225

**Exports:**

- `const` **ORDER_QUERY_KEYS** — [`lib/client/queries/order.query.ts:27`](../lib/client/queries/order.query.ts#L27)
- `function` **useOrders** — [`lib/client/queries/order.query.ts:36`](../lib/client/queries/order.query.ts#L36)
- `function` **useOrder** — [`lib/client/queries/order.query.ts:45`](../lib/client/queries/order.query.ts#L45)
- `function` **useAssignableOrderStaff** — [`lib/client/queries/order.query.ts:53`](../lib/client/queries/order.query.ts#L53)
- `function` **useCreateOrder** — [`lib/client/queries/order.query.ts:62`](../lib/client/queries/order.query.ts#L62)
- `function` **useCreateOrderWithPayment** — [`lib/client/queries/order.query.ts:80`](../lib/client/queries/order.query.ts#L80)
- `function` **useUpdateOrderStatus** — [`lib/client/queries/order.query.ts:102`](../lib/client/queries/order.query.ts#L102)
- `function` **useUpdateOrderItems** — [`lib/client/queries/order.query.ts:121`](../lib/client/queries/order.query.ts#L121)
- `function` **useUpdateOrderMetadata** — [`lib/client/queries/order.query.ts:140`](../lib/client/queries/order.query.ts#L140)
- `function` **useUpdateOrderResponsibleUser** — [`lib/client/queries/order.query.ts:159`](../lib/client/queries/order.query.ts#L159)
- `function` **useProcessPayment** — [`lib/client/queries/order.query.ts:177`](../lib/client/queries/order.query.ts#L177)
- `function` **useCancelOrder** — [`lib/client/queries/order.query.ts:201`](../lib/client/queries/order.query.ts#L201)

**Imports 1 local file:**

- `lib/client/toast.ts`

## `lib/client/queries/tenant.query.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 104

**Exports:**

- `const` **tenantKeys** — [`lib/client/queries/tenant.query.ts:17`](../lib/client/queries/tenant.query.ts#L17)
- `function` **useTenants** — [`lib/client/queries/tenant.query.ts:24`](../lib/client/queries/tenant.query.ts#L24)
- `function` **useTenant** — [`lib/client/queries/tenant.query.ts:33`](../lib/client/queries/tenant.query.ts#L33)
- `function` **useCreateTenant** — [`lib/client/queries/tenant.query.ts:41`](../lib/client/queries/tenant.query.ts#L41)
- `function` **useUpdateTenant** — [`lib/client/queries/tenant.query.ts:56`](../lib/client/queries/tenant.query.ts#L56)
- `function` **useDisableTenant** — [`lib/client/queries/tenant.query.ts:73`](../lib/client/queries/tenant.query.ts#L73)
- `function` **useUpdateTenantSettings** — [`lib/client/queries/tenant.query.ts:88`](../lib/client/queries/tenant.query.ts#L88)

**Imports 1 local file:**

- `lib/client/services/index.ts`

## `lib/client/queries/user.query.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 100

**Exports:**

- `const` **userKeys** — [`lib/client/queries/user.query.ts:9`](../lib/client/queries/user.query.ts#L9)
- `function` **useUsers** — [`lib/client/queries/user.query.ts:14`](../lib/client/queries/user.query.ts#L14)
- `function` **useCreateUser** — [`lib/client/queries/user.query.ts:23`](../lib/client/queries/user.query.ts#L23)
- `function` **useUpdateUser** — [`lib/client/queries/user.query.ts:38`](../lib/client/queries/user.query.ts#L38)
- `function` **useDeleteUser** — [`lib/client/queries/user.query.ts:54`](../lib/client/queries/user.query.ts#L54)
- `function` **useAssignRole** — [`lib/client/queries/user.query.ts:69`](../lib/client/queries/user.query.ts#L69)
- `function` **useRemoveRole** — [`lib/client/queries/user.query.ts:85`](../lib/client/queries/user.query.ts#L85)

**Imports 2 local files:**

- `lib/client/utils/error-handler.ts`
- `lib/client/services/user.service.ts`

## `lib/client/utils/receipt.builder.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 143

**Exports:**

- `function` **buildBillReceiptData** — [`lib/client/utils/receipt.builder.ts:12`](../lib/client/utils/receipt.builder.ts#L12)
- `function` **buildKotData** — [`lib/client/utils/receipt.builder.ts:58`](../lib/client/utils/receipt.builder.ts#L58)
- `function` **buildModificationKotData** — [`lib/client/utils/receipt.builder.ts:77`](../lib/client/utils/receipt.builder.ts#L77)
- `function` **buildModificationKotDataFromChanges** — [`lib/client/utils/receipt.builder.ts:91`](../lib/client/utils/receipt.builder.ts#L91)

**Imports 1 local file:**

- `lib/client/utils/order-diff.ts`

## `lib/shared/constants/history.constants.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 67

**Exports:**

- `const` **HISTORY_COLUMNS** — [`lib/shared/constants/history.constants.ts:6`](../lib/shared/constants/history.constants.ts#L6)
- `const` **DATE_PRESETS** — [`lib/shared/constants/history.constants.ts:44`](../lib/shared/constants/history.constants.ts#L44)
- `const` **HISTORY_STATUS_OPTIONS** — [`lib/shared/constants/history.constants.ts:51`](../lib/shared/constants/history.constants.ts#L51)
- `const` **PAYMENT_STATUS_OPTIONS** — [`lib/shared/constants/history.constants.ts:57`](../lib/shared/constants/history.constants.ts#L57)
- `const` **ORDER_TYPE_OPTIONS** — [`lib/shared/constants/history.constants.ts:64`](../lib/shared/constants/history.constants.ts#L64)

**Imports 1 local file:**

- `lib/shared/constants/order.constants.ts`

## `lib/shared/constants/navigation.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 154

**Exports:**

- `interface` **POSTab** — [`lib/shared/constants/navigation.ts:21`](../lib/shared/constants/navigation.ts#L21)
- `function` **canAccessPOSTab** — [`lib/shared/constants/navigation.ts:31`](../lib/shared/constants/navigation.ts#L31)
- `const` **POS_TABS** — [`lib/shared/constants/navigation.ts:48`](../lib/shared/constants/navigation.ts#L48)
- `const` **INVENTORY_TABS** — [`lib/shared/constants/navigation.ts:93`](../lib/shared/constants/navigation.ts#L93)
- `const` **CASH_BOOK_TABS** — [`lib/shared/constants/navigation.ts:131`](../lib/shared/constants/navigation.ts#L131)

**Imports 2 local files:**

- `lib/shared/types/permissions.types.ts`
- `lib/shared/constants/routes.ts`

## `lib/shared/constants/table.constants.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 18

**Exports:**

- `const` **TABLE_STATUS_LABELS** — [`lib/shared/constants/table.constants.ts:3`](../lib/shared/constants/table.constants.ts#L3)
- `const` **TABLE_STATUS_COLORS** — [`lib/shared/constants/table.constants.ts:11`](../lib/shared/constants/table.constants.ts#L11)

**Imports 1 local file:**

- `lib/shared/types/table.types.ts`

## `lib/shared/constants/workflow.constants.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 55

**Exports:**

- `const` **WORKFLOW_TEMPLATE_ICONS** — [`lib/shared/constants/workflow.constants.tsx:14`](../lib/shared/constants/workflow.constants.tsx#L14)
- `const` **WORKFLOW_TEMPLATE_OPTIONS** — [`lib/shared/constants/workflow.constants.tsx:21`](../lib/shared/constants/workflow.constants.tsx#L21)

**Imports 1 local file:**

- `lib/shared/constants/workflow-data.constants.ts`

## `lib/shared/utils/workflow.utils.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 104

**Exports:**

- `function` **getValidTransitions** — [`lib/shared/utils/workflow.utils.ts:11`](../lib/shared/utils/workflow.utils.ts#L11)
- `function` **getWorkflowStatuses** — [`lib/shared/utils/workflow.utils.ts:18`](../lib/shared/utils/workflow.utils.ts#L18)
- `function` **getDefaultOrderLockStatus** — [`lib/shared/utils/workflow.utils.ts:22`](../lib/shared/utils/workflow.utils.ts#L22)
- `function` **isOrderLockStatusValid** — [`lib/shared/utils/workflow.utils.ts:26`](../lib/shared/utils/workflow.utils.ts#L26)
- `function` **resolveOrderLockStatus** — [`lib/shared/utils/workflow.utils.ts:33`](../lib/shared/utils/workflow.utils.ts#L33)
- `function` **buildWorkflowRuntimeConfig** — [`lib/shared/utils/workflow.utils.ts:44`](../lib/shared/utils/workflow.utils.ts#L44)
- `function` **calculateWorkflowProgress** — [`lib/shared/utils/workflow.utils.ts:74`](../lib/shared/utils/workflow.utils.ts#L74)
- `function` **isOrderLockedForChanges** — [`lib/shared/utils/workflow.utils.ts:86`](../lib/shared/utils/workflow.utils.ts#L86)

**Imports 4 local files:**

- `lib/shared/types/order.types.ts`
- `lib/shared/types/tenant.types.ts`
- `lib/shared/types/workflow.types.ts`
- `lib/shared/constants/workflow-data.constants.ts`

## `lib/shared/types/analytics.types.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 162

**Exports:**

- `type` **AnalyticsPeriod** — [`lib/shared/types/analytics.types.ts:5`](../lib/shared/types/analytics.types.ts#L5)
- `type` **AnalyticsGranularity** — [`lib/shared/types/analytics.types.ts:11`](../lib/shared/types/analytics.types.ts#L11)
- `interface` **AnalyticsDateRange** — [`lib/shared/types/analytics.types.ts:13`](../lib/shared/types/analytics.types.ts#L13)
- `interface` **SalesKPIs** — [`lib/shared/types/analytics.types.ts:22`](../lib/shared/types/analytics.types.ts#L22)
- `interface` **RevenueTrendPoint** — [`lib/shared/types/analytics.types.ts:32`](../lib/shared/types/analytics.types.ts#L32)
- `interface` **OrderTypeBreakdown** — [`lib/shared/types/analytics.types.ts:38`](../lib/shared/types/analytics.types.ts#L38)
- `interface` **PaymentMethodBreakdown** — [`lib/shared/types/analytics.types.ts:44`](../lib/shared/types/analytics.types.ts#L44)
- `interface` **PeakHourData** — [`lib/shared/types/analytics.types.ts:51`](../lib/shared/types/analytics.types.ts#L51)
- `interface` **SalesAnalyticsResponse** — [`lib/shared/types/analytics.types.ts:57`](../lib/shared/types/analytics.types.ts#L57)
- `interface` **ProductKPIs** — [`lib/shared/types/analytics.types.ts:68`](../lib/shared/types/analytics.types.ts#L68)
- `interface` **TopSellerItem** — [`lib/shared/types/analytics.types.ts:78`](../lib/shared/types/analytics.types.ts#L78)
- `interface` **BottomSellerItem** — [`lib/shared/types/analytics.types.ts:88`](../lib/shared/types/analytics.types.ts#L88)
- `interface` **CategoryRevenue** — [`lib/shared/types/analytics.types.ts:95`](../lib/shared/types/analytics.types.ts#L95)
- `interface` **ProductAnalyticsResponse** — [`lib/shared/types/analytics.types.ts:102`](../lib/shared/types/analytics.types.ts#L102)
- `interface` **SparkDataPoint** — [`lib/shared/types/analytics.types.ts:112`](../lib/shared/types/analytics.types.ts#L112)
- `interface` **PLSummary** — [`lib/shared/types/analytics.types.ts:117`](../lib/shared/types/analytics.types.ts#L117)
- `interface` **PLComparison** — [`lib/shared/types/analytics.types.ts:126`](../lib/shared/types/analytics.types.ts#L126)
- `interface` **PLTrendPoint** — [`lib/shared/types/analytics.types.ts:133`](../lib/shared/types/analytics.types.ts#L133)
- `interface` **ExpenseCategoryBreakdown** — [`lib/shared/types/analytics.types.ts:140`](../lib/shared/types/analytics.types.ts#L140)
- `interface` **DailyCashFlowEntry** — [`lib/shared/types/analytics.types.ts:146`](../lib/shared/types/analytics.types.ts#L146)
- `interface` **FinancialAnalyticsResponse** — [`lib/shared/types/analytics.types.ts:154`](../lib/shared/types/analytics.types.ts#L154)

**Imports 1 local file:**

- `lib/shared/types/order.types.ts`

## `lib/shared/types/dashboard.types.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 75

**Exports:**

- `type` **DashboardScopeMode** — [`lib/shared/types/dashboard.types.ts:5`](../lib/shared/types/dashboard.types.ts#L5)
- `interface` **DashboardRecentOrder** — [`lib/shared/types/dashboard.types.ts:7`](../lib/shared/types/dashboard.types.ts#L7)
- `interface` **DashboardLowStockItem** — [`lib/shared/types/dashboard.types.ts:20`](../lib/shared/types/dashboard.types.ts#L20)
- `interface` **DashboardOrdersOverview** — [`lib/shared/types/dashboard.types.ts:28`](../lib/shared/types/dashboard.types.ts#L28)
- `interface` **DashboardCashBookOverview** — [`lib/shared/types/dashboard.types.ts:40`](../lib/shared/types/dashboard.types.ts#L40)
- `interface` **DashboardTablesOverview** — [`lib/shared/types/dashboard.types.ts:51`](../lib/shared/types/dashboard.types.ts#L51)
- `interface` **DashboardInventoryOverview** — [`lib/shared/types/dashboard.types.ts:59`](../lib/shared/types/dashboard.types.ts#L59)
- `interface` **DashboardOverview** — [`lib/shared/types/dashboard.types.ts:66`](../lib/shared/types/dashboard.types.ts#L66)

**Imports 3 local files:**

- `lib/shared/types/expense.types.ts`
- `lib/shared/types/order.types.ts`
- `lib/shared/types/session.types.ts`

## `lib/shared/types/product.types.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 99

**Exports:**

- `interface` **ProductVariant** — [`lib/shared/types/product.types.ts:6`](../lib/shared/types/product.types.ts#L6)
- `interface` **Product** — [`lib/shared/types/product.types.ts:17`](../lib/shared/types/product.types.ts#L17)
- `interface` **CreateProductVariantInput** — [`lib/shared/types/product.types.ts:32`](../lib/shared/types/product.types.ts#L32)
- `interface` **CreateProductRequest** — [`lib/shared/types/product.types.ts:41`](../lib/shared/types/product.types.ts#L41)
- `interface` **UpdateProductVariantInput** — [`lib/shared/types/product.types.ts:53`](../lib/shared/types/product.types.ts#L53)
- `interface` **UpdateProductRequest** — [`lib/shared/types/product.types.ts:63`](../lib/shared/types/product.types.ts#L63)
- `interface` **ProductQueryParams** — [`lib/shared/types/product.types.ts:77`](../lib/shared/types/product.types.ts#L77)
- `interface` **ProductListResponse** — [`lib/shared/types/product.types.ts:87`](../lib/shared/types/product.types.ts#L87)
- `interface` **CategoryWithProducts** — [`lib/shared/types/product.types.ts:94`](../lib/shared/types/product.types.ts#L94)
- `type` **MenuData** — [`lib/shared/types/product.types.ts:98`](../lib/shared/types/product.types.ts#L98)

**Imports 2 local files:**

- `lib/shared/types/category.types.ts`
- `lib/shared/types/product-ingredient.types.ts`

## `lib/shared/types/receipt.types.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 73

**Exports:**

- `type` **BillReceiptData** — [`lib/shared/types/receipt.types.ts:3`](../lib/shared/types/receipt.types.ts#L3)
- `type` **KotData** — [`lib/shared/types/receipt.types.ts:43`](../lib/shared/types/receipt.types.ts#L43)
- `type` **ModificationKotItem** — [`lib/shared/types/receipt.types.ts:58`](../lib/shared/types/receipt.types.ts#L58)
- `type` **ModificationKotData** — [`lib/shared/types/receipt.types.ts:65`](../lib/shared/types/receipt.types.ts#L65)

**Imports 1 local file:**

- `lib/shared/types/order.types.ts`

## `lib/shared/types/report.types.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 169

**Exports:**

- `interface` **ReportSummary** — [`lib/shared/types/report.types.ts:7`](../lib/shared/types/report.types.ts#L7)
- `interface` **ProductSalesRow** — [`lib/shared/types/report.types.ts:20`](../lib/shared/types/report.types.ts#L20)
- `interface` **ProductSalesSection** — [`lib/shared/types/report.types.ts:31`](../lib/shared/types/report.types.ts#L31)
- `interface` **EmployeeRow** — [`lib/shared/types/report.types.ts:41`](../lib/shared/types/report.types.ts#L41)
- `interface` **ExpenseRow** — [`lib/shared/types/report.types.ts:50`](../lib/shared/types/report.types.ts#L50)
- `interface` **ExpenseCategoryTotal** — [`lib/shared/types/report.types.ts:61`](../lib/shared/types/report.types.ts#L61)
- `interface` **ExpenseSection** — [`lib/shared/types/report.types.ts:66`](../lib/shared/types/report.types.ts#L66)
- `interface` **SessionRow** — [`lib/shared/types/report.types.ts:74`](../lib/shared/types/report.types.ts#L74)
- `interface` **CancelledOrderItem** — [`lib/shared/types/report.types.ts:90`](../lib/shared/types/report.types.ts#L90)
- `interface` **CancelledOrderRow** — [`lib/shared/types/report.types.ts:97`](../lib/shared/types/report.types.ts#L97)
- `interface` **CancelledOrdersSection** — [`lib/shared/types/report.types.ts:105`](../lib/shared/types/report.types.ts#L105)
- `interface` **PaymentMethodRow** — [`lib/shared/types/report.types.ts:113`](../lib/shared/types/report.types.ts#L113)
- `interface` **PeriodComparison** — [`lib/shared/types/report.types.ts:122`](../lib/shared/types/report.types.ts#L122)
- `interface` **OperationalReportResponse** — [`lib/shared/types/report.types.ts:135`](../lib/shared/types/report.types.ts#L135)
- `interface` **CashBookPrintData** — [`lib/shared/types/report.types.ts:150`](../lib/shared/types/report.types.ts#L150)
- `interface` **IngredientReportPrintData** — [`lib/shared/types/report.types.ts:160`](../lib/shared/types/report.types.ts#L160)

**Imports 3 local files:**

- `lib/shared/types/order.types.ts`
- `lib/shared/types/expense.types.ts`
- `lib/shared/types/inventory-log.types.ts`

## `lib/server/services/auth.service.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 420

**Exports:**

- `const` **authService** — [`lib/server/services/auth.service.ts:78`](../lib/server/services/auth.service.ts#L78)

**Imports 1 local file:**

- `lib/server/services/token-blacklist.service.ts`

## `lib/server/services/order.service.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 1857

**Exports:**

- `const` **orderService** — [`lib/server/services/order.service.ts:889`](../lib/server/services/order.service.ts#L889)

**Imports 1 local file:**

- `lib/server/services/workflow.service.ts`

## `lib/server/utils/order-number.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 24

**Exports:**

- `function` **formatDisplayOrderNumber** — [`lib/server/utils/order-number.ts:3`](../lib/server/utils/order-number.ts#L3)
- `function` **formatInternalOrderNumber** — [`lib/server/utils/order-number.ts:8`](../lib/server/utils/order-number.ts#L8)
- `function` **getVisibleOrderNumber** — [`lib/server/utils/order-number.ts:12`](../lib/server/utils/order-number.ts#L12)

**Imports 1 local file:**

- `lib/server/utils/timezone.ts`

## `app/(admin)/admin/roles/page.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 257

**Exports:**

- `function` **RoleManagementPage** — [`app/(admin)/admin/roles/page.tsx:25`](../app/(admin)/admin/roles/page.tsx#L25)

**Imports 4 local files:**

- `app/(admin)/admin/roles/components/roles-page-skeleton.tsx`
- `app/(admin)/admin/roles/components/add-role-modal.tsx`
- `app/(admin)/admin/roles/components/edit-role-modal.tsx`
- `app/(admin)/admin/roles/components/role-confirmation-modals.tsx`

## `app/(admin)/admin/users/page.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 250

**Exports:**

- `function` **UserManagementPage** — [`app/(admin)/admin/users/page.tsx:19`](../app/(admin)/admin/users/page.tsx#L19)

**Imports 5 local files:**

- `app/(admin)/admin/users/components/columns.tsx`
- `app/(admin)/admin/users/components/add-user-modal.tsx`
- `app/(admin)/admin/users/components/edit-user-modal.tsx`
- `app/(admin)/admin/users/components/user-table-skeleton.tsx`
- `app/(admin)/admin/users/components/user-confirmation-modals.tsx`

## `app/(admin)/admin/tenants/page.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 160

**Exports:**

- `function` **TenantsManagementPage** — [`app/(admin)/admin/tenants/page.tsx:21`](../app/(admin)/admin/tenants/page.tsx#L21)

**Imports 5 local files:**

- `app/(admin)/admin/tenants/components/outlet-cards-section.tsx`
- `app/(admin)/admin/tenants/components/add-outlet-modal.tsx`
- `app/(admin)/admin/tenants/components/edit-outlet-modal.tsx`
- `app/(admin)/admin/tenants/components/outlet-settings-modal.tsx`
- `app/(admin)/admin/tenants/components/tenant-confirmation-modals.tsx`

## `components/admin/analytics/financial/FinancialAnalytics.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 60

**Exports:**

- `function` **FinancialAnalytics** — [`components/admin/analytics/financial/FinancialAnalytics.tsx:19`](../components/admin/analytics/financial/FinancialAnalytics.tsx#L19)

**Imports 4 local files:**

- `components/admin/analytics/financial/FinancialKPIs.tsx`
- `components/admin/analytics/financial/IncomeExpensesChart.tsx`
- `components/admin/analytics/financial/ExpenseBreakdownChart.tsx`
- `components/admin/analytics/financial/CashFlowChart.tsx`

## `components/admin/analytics/product/ProductAnalytics.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 69

**Exports:**

- `function` **ProductAnalytics** — [`components/admin/analytics/product/ProductAnalytics.tsx:22`](../components/admin/analytics/product/ProductAnalytics.tsx#L22)

**Imports 4 local files:**

- `components/admin/analytics/product/ProductKPIs.tsx`
- `components/admin/analytics/product/TopSellersChart.tsx`
- `components/admin/analytics/product/CategoryBreakdownChart.tsx`
- `components/admin/analytics/product/BottomSellersChart.tsx`

## `components/admin/analytics/sales/SalesAnalytics.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 62

**Exports:**

- `function` **SalesAnalytics** — [`components/admin/analytics/sales/SalesAnalytics.tsx:19`](../components/admin/analytics/sales/SalesAnalytics.tsx#L19)

**Imports 5 local files:**

- `components/admin/analytics/sales/SalesKPIs.tsx`
- `components/admin/analytics/sales/RevenueTrendChart.tsx`
- `components/admin/analytics/sales/OrdersByTypeChart.tsx`
- `components/admin/analytics/sales/PaymentBreakdownChart.tsx`
- `components/admin/analytics/sales/PeakHoursChart.tsx`

## `components/admin/analytics/shared/ChartTooltip.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 36

**Exports:**

- `function` **ChartTooltip** — [`components/admin/analytics/shared/ChartTooltip.tsx:12`](../components/admin/analytics/shared/ChartTooltip.tsx#L12)

**Imports 1 local file:**

- `components/admin/analytics/shared/analytics.formatters.ts`

## `components/pos/expenses/components/ExpenseCategoryDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 197

**Exports:**

- `function` **ExpenseCategoryDrawer** — [`components/pos/expenses/components/ExpenseCategoryDrawer.tsx:31`](../components/pos/expenses/components/ExpenseCategoryDrawer.tsx#L31)

**Imports 1 local file:**

- `components/pos/expenses/components/ExpenseCategoryForm.tsx`

## `components/pos/expenses/components/ExpenseDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 197

**Exports:**

- `function` **ExpenseDrawer** — [`components/pos/expenses/components/ExpenseDrawer.tsx:33`](../components/pos/expenses/components/ExpenseDrawer.tsx#L33)

**Imports 1 local file:**

- `components/pos/expenses/components/ExpenseForm.tsx`

## `components/pos/inventory/components/CategoryDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 221

**Exports:**

- `function` **CategoryDrawer** — [`components/pos/inventory/components/CategoryDrawer.tsx:32`](../components/pos/inventory/components/CategoryDrawer.tsx#L32)

**Imports 1 local file:**

- `components/pos/inventory/components/CategoryForm.tsx`

## `components/pos/inventory/components/IngredientDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 264

**Exports:**

- `function` **IngredientDrawer** — [`components/pos/inventory/components/IngredientDrawer.tsx:33`](../components/pos/inventory/components/IngredientDrawer.tsx#L33)

**Imports 1 local file:**

- `components/pos/inventory/components/IngredientForm.tsx`

## `components/pos/inventory/components/IngredientsTable.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 124

**Exports:**

- `function` **IngredientsTable** — [`components/pos/inventory/components/IngredientsTable.tsx:38`](../components/pos/inventory/components/IngredientsTable.tsx#L38)

**Imports 1 local file:**

- `components/pos/inventory/components/IngredientFilters.tsx`

## `components/pos/inventory/components/ProductDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 287

**Exports:**

- `function` **ProductDrawer** — [`components/pos/inventory/components/ProductDrawer.tsx:35`](../components/pos/inventory/components/ProductDrawer.tsx#L35)

**Imports 1 local file:**

- `components/pos/inventory/components/ProductForm.tsx`

## `components/pos/inventory/components/StockAdjustDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 67

**Exports:**

- `function` **StockAdjustDrawer** — [`components/pos/inventory/components/StockAdjustDrawer.tsx:18`](../components/pos/inventory/components/StockAdjustDrawer.tsx#L18)

**Imports 1 local file:**

- `components/pos/inventory/components/StockAdjustForm.tsx`

## `components/pos/inventory/components/StockIntakeDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 67

**Exports:**

- `function` **StockIntakeDrawer** — [`components/pos/inventory/components/StockIntakeDrawer.tsx:18`](../components/pos/inventory/components/StockIntakeDrawer.tsx#L18)

**Imports 1 local file:**

- `components/pos/inventory/components/StockIntakeForm.tsx`

## `components/pos/inventory/components/VariantDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 194

**Exports:**

- `function` **VariantDrawer** — [`components/pos/inventory/components/VariantDrawer.tsx:32`](../components/pos/inventory/components/VariantDrawer.tsx#L32)

**Imports 1 local file:**

- `components/pos/inventory/components/VariantForm.tsx`

## `components/pos/inventory/components/WasteRecordDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 67

**Exports:**

- `function` **WasteRecordDrawer** — [`components/pos/inventory/components/WasteRecordDrawer.tsx:18`](../components/pos/inventory/components/WasteRecordDrawer.tsx#L18)

**Imports 1 local file:**

- `components/pos/inventory/components/WasteRecordForm.tsx`

## `components/pos/orders/components/OrderCard.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 472

**Exports:**

- `function` **OrderCard** — [`components/pos/orders/components/OrderCard.tsx:44`](../components/pos/orders/components/OrderCard.tsx#L44)

**Imports 3 local files:**

- `components/pos/orders/components/OrderDetailsDrawer.tsx`
- `components/pos/orders/components/PaymentModal.tsx`
- `components/pos/orders/components/OrderStatusGate.tsx`

## `components/pos/tables/components/TableDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 256

**Exports:**

- `function` **TableDrawer** — [`components/pos/tables/components/TableDrawer.tsx:36`](../components/pos/tables/components/TableDrawer.tsx#L36)

**Imports 1 local file:**

- `components/pos/tables/components/TableForm.tsx`

## `lib/client/hooks/orders/useOrderDetailsDrawer.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 329

**Exports:**

- `function` **useOrderDetailsDrawer** — [`lib/client/hooks/orders/useOrderDetailsDrawer.ts:26`](../lib/client/hooks/orders/useOrderDetailsDrawer.ts#L26)

**Imports 1 local file:**

- `lib/client/hooks/orders/useOrderCreation.ts`

## `lib/client/hooks/socket/useOrdersSocket.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 389

**Exports:**

- `function` **useOrdersSocket** — [`lib/client/hooks/socket/useOrdersSocket.ts:174`](../lib/client/hooks/socket/useOrdersSocket.ts#L174)

**Imports 1 local file:**

- `lib/client/hooks/socket/useSocketEvent.ts`

## `lib/server/services/analytics/index.ts`

**Reason:** no-incoming-imports · **Language:** ts · **LOC:** 10

**Exports:**

- `const` **analyticsService** — [`lib/server/services/analytics/index.ts:5`](../lib/server/services/analytics/index.ts#L5)

**Imports 3 local files:**

- `lib/server/services/analytics/sales.analytics.service.ts`
- `lib/server/services/analytics/product.analytics.service.ts`
- `lib/server/services/analytics/financial.analytics.service.ts`

## `components/pos/orders/components/create/CreateOrderDrawer.tsx`

**Reason:** no-incoming-imports · **Language:** tsx · **LOC:** 179

**Exports:**

- `function` **CreateOrderDrawer** — [`components/pos/orders/components/create/CreateOrderDrawer.tsx:28`](../components/pos/orders/components/create/CreateOrderDrawer.tsx#L28)

**Imports 5 local files:**

- `components/pos/orders/components/create/steps/OrderInfoStep.tsx`
- `components/pos/orders/components/create/steps/MenuSelectionStep.tsx`
- `components/pos/orders/components/create/steps/CustomerDetailsStep.tsx`
- `components/pos/orders/components/create/steps/OrderSummaryStep.tsx`
- `components/pos/orders/components/create/steps/PaymentStep.tsx`

## npm scripts

- `npm run dev` → `next dev --turbopack`
- `npm run build` → `prisma generate && next build`
- `npm run start` → `next start`
- `npm run lint` → `eslint --fix`
- `npm run db:generate` → `prisma generate`
- `npm run db:push` → `prisma db push`
- `npm run db:migrate` → `prisma migrate dev`
- `npm run db:migrate:deploy` → `prisma migrate deploy`
- `npm run db:seed:dev` → `tsx prisma/seed.ts`
- `npm run db:bootstrap:prod` → `NODE_ENV=production tsx prisma/bootstrap.prod.ts`
- `npm run db:backfill-auth` → `tsx scripts/backfill-auth-identifiers.ts`
- `npm run db:studio` → `prisma studio`
- `npm run socket:dev` → `tsx watch server/index.ts`
- `npm run socket:start` → `tsx server/index.ts`
