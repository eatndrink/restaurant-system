"use client"

import { TableIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"

import { useTables } from "@/lib/client/queries/table.query"
import { useTablesPage, useTableDrawer } from "@/lib/client/hooks/tables"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { TableCard, TableFilters, TableDrawer } from "@/components/pos/tables"
import { TABLE_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function TablesPage() {
  return (
    <PermissionGate
      permission={TABLE_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Tables unavailable"
          description="You need table read access to view the floor layout."
        />
      }
    >
      <TablesPageContent />
    </PermissionGate>
  )
}

function TablesPageContent() {
  const { hasPermission } = usePermissions()
  const { data: tables, isLoading, isFetching, error, refetch } = useTables()

  const {
    selectedStatus,
    searchQuery,
    filteredTables,
    setSelectedStatus,
    setSearchQuery,
  } = useTablesPage({ tables })

  const {
    mode,
    selectedTable,
    isOpen,
    onOpenChange,
    resetState,
    isCreating,
    isUpdating,
    isDeleting,
    openView,
    openEdit,
    openCreate,
    handleCreate,
    handleUpdate,
    handleDelete,
  } = useTableDrawer()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <Spinner size="lg" label="Loading tables..." variant="wave" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="m-6">
        <CardBody className="py-8 text-center text-danger">
          Failed to load tables. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        <PageHeader
          icon={<TableIcon size={32} weight="duotone" className="text-foreground" />}
          title="Tables"
          searchPlaceholder="Search Table Number or Name"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => refetch()}
          isRefreshing={isFetching && !isLoading}
          actionLabel={hasPermission(TABLE_PERMISSIONS.CREATE) ? 'Add Table' : undefined}
          onAction={hasPermission(TABLE_PERMISSIONS.CREATE) ? openCreate : undefined}
        />

        <TableFilters
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          tables={tables || []}
        />

        {filteredTables.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredTables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                onClick={openView}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-default-400">
            <p className="text-lg font-medium">No tables found</p>
            <p className="text-sm">Adjust your filters or add a new table</p>
          </div>
        )}
      </div>

      <TableDrawer
        mode={mode}
        table={selectedTable}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        resetState={resetState}
        onEdit={openEdit}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        isLoading={isCreating || isUpdating || isDeleting}
      />
    </>
  )
}
