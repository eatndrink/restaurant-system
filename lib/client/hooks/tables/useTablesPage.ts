import type { Table, TableStatus } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

interface UseTablesPageOptions {
  tables: Table[] | undefined
}

export function useTablesPage({ tables }: UseTablesPageOptions) {
  const [selectedStatus, setSelectedStatus] = useState<TableStatus | "ALL">("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredTables = useMemo(() => {
    if (!tables) return []

    return tables.filter(table => {
      if (selectedStatus !== "ALL" && table.status !== selectedStatus) {
        return false
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchNumber = table.number.toLowerCase().includes(query)
        const matchName = table.name?.toLowerCase().includes(query)
        return matchNumber || matchName
      }

      return true
    })
  }, [tables, selectedStatus, searchQuery])

  return {
    selectedStatus,
    searchQuery,
    filteredTables,
    setSelectedStatus,
    setSearchQuery,
  }
}
