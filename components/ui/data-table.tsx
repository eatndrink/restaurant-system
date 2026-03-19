'use client'

import React, { useMemo, useState, useCallback } from 'react'
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from '@heroui/table'
import { Input } from '@heroui/input'
import { Select, SelectItem } from '@heroui/select'
import { Pagination } from '@heroui/pagination'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Spinner } from '@heroui/spinner'
import { MagnifyingGlass } from '@phosphor-icons/react'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface Column<TData = unknown> {
  uid: string
  name: string
  sortable?: boolean
  align?: 'start' | 'center' | 'end'
  sortType?: 'string' | 'number' | 'date' | 'auto' // Optional sort type hint
}

export interface DataTableProps<TData> {
  columns: Column<TData>[]
  data?: TData[]  // Optional for server mode
  renderCell: (item: TData, columnKey: string) => React.ReactNode
  isLoading?: boolean
  title?: string
  description?: string
  searchPlaceholder?: string
  searchKeys?: (keyof TData)[]  // Multiple search keys
  emptyContent?: string
  defaultRowsPerPage?: number
  enablePagination?: boolean
  enableSearch?: boolean
  enableSorting?: boolean
  hoverable?: boolean
  mode?: 'client' | 'server'  // New: determines filtering strategy
  // Server mode props
  onSearchChange?: (value: string) => void
  onPageChange?: (page: number) => void
  onRowsPerPageChange?: (rowsPerPage: number) => void
  onSortChange?: (descriptor: { column: string; direction: 'ascending' | 'descending' }) => void
  // Server mode state
  totalItems?: number
  currentPage?: number
  totalPages?: number
  // Custom top content (overrides built-in search/title)
  topContent?: React.ReactNode
  // Custom end content rendered below the table (e.g. totals row)
  endContent?: React.ReactNode
}

export function DataTable<TData extends Record<string, any>>({
  columns,
  data = [],
  renderCell,
  isLoading = false,
  title,
  description,
  searchPlaceholder = "Search...",
  searchKeys = [],
  emptyContent = "No results found.",
  defaultRowsPerPage = 10,
  enablePagination = true,
  enableSearch = true,
  enableSorting = true,
  hoverable = false,
  mode = 'client',
  // Server mode props
  onSearchChange: serverSearchChange,
  onPageChange: serverPageChange,
  onRowsPerPageChange: serverRowsPerPageChange,
  onSortChange: serverSortChange,
  totalItems = 0,
  currentPage = 1,
  totalPages = 1,
  topContent: customTopContent,
  endContent,
}: DataTableProps<TData>) {
  // State management
  const [filterValue, setFilterValue] = useState("")
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set([]))
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage)
  const [page, setPage] = useState(mode === 'server' ? currentPage : 1)
  const [sortDescriptor, setSortDescriptor] = useState<{
    column?: string
    direction: 'ascending' | 'descending'
  }>({ direction: 'ascending' })

  // Client mode: Filtered data
  const filteredItems = useMemo(() => {
    if (mode === 'server') return data // In server mode, data is already filtered

    let filteredData = [...data]

    if (filterValue && searchKeys.length > 0) {
      filteredData = filteredData.filter((item) =>
        searchKeys.some(key =>
          String(item[key])
            .toLowerCase()
            .includes(filterValue.toLowerCase())
        )
      )
    }

    return filteredData
  }, [data, filterValue, searchKeys, mode])

  // Client mode: Sorted data
  const sortedItems = useMemo(() => {
    if (mode === 'server' || !enableSorting || !sortDescriptor.column) {
      return filteredItems
    }

    return [...filteredItems].sort((a, b) => {
      const first = a[sortDescriptor.column!]
      const second = b[sortDescriptor.column!]

      // Find the column configuration to get sortType hint
      const column = columns.find(col => col.uid === sortDescriptor.column)
      const sortType = column?.sortType || 'auto'

      let cmp = 0

      // Handle null/undefined values first
      if (first == null && second == null) return 0
      if (first == null) return 1
      if (second == null) return -1

      // Apply type-specific sorting
      if (sortType === 'number') {
        const firstNum = Number(first)
        const secondNum = Number(second)
        cmp = firstNum - secondNum
      } else if (sortType === 'date') {
        const firstDate = new Date(first)
        const secondDate = new Date(second)
        cmp = firstDate.getTime() - secondDate.getTime()
      } else if (sortType === 'string') {
        // String comparison (case-insensitive)
        const firstStr = String(first).toLowerCase()
        const secondStr = String(second).toLowerCase()
        cmp = firstStr.localeCompare(secondStr)
      } else {
        // Auto-detect type for backward compatibility
        if (typeof first === 'number' && typeof second === 'number') {
          cmp = first - second
        } else if (first instanceof Date && second instanceof Date) {
          cmp = first.getTime() - second.getTime()
        } else {
          // String comparison (case-insensitive)
          const firstStr = String(first).toLowerCase()
          const secondStr = String(second).toLowerCase()
          cmp = firstStr.localeCompare(secondStr)
        }
      }

      return sortDescriptor.direction === 'descending' ? -cmp : cmp
    })
  }, [filteredItems, sortDescriptor, enableSorting, mode, columns])

  // Pagination calculations
  const pages = mode === 'server' ? totalPages : Math.ceil(sortedItems.length / rowsPerPage) || 1
  const paginatedItems = useMemo(() => {
    if (mode === 'server') return data // Server mode: data is already paginated
    if (!enablePagination) return sortedItems

    const start = (page - 1) * rowsPerPage
    const end = start + rowsPerPage
    return sortedItems.slice(start, end)
  }, [sortedItems, page, rowsPerPage, enablePagination, mode, data])

  // Ensure all items have an ID for HeroUI Table
  const itemsWithIds = useMemo(() => {
    return paginatedItems.map((item, index) => ({
      ...item,
      id: item.id || `item-${index}`
    }))
  }, [paginatedItems])

  // Event handlers
  const onSearchChange = useCallback((value?: string) => {
    const searchValue = value || ""
    setFilterValue(searchValue)

    if (mode === 'server') {
      serverSearchChange?.(searchValue)
    } else {
      setPage(1)
    }
  }, [mode, serverSearchChange])

  const onClear = useCallback(() => {
    setFilterValue("")
    if (mode === 'server') {
      serverSearchChange?.("")
    } else {
      setPage(1)
    }
  }, [mode, serverSearchChange])

  const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRowsPerPage = Number(e.target.value)
    setRowsPerPage(newRowsPerPage)

    if (mode === 'server') {
      serverRowsPerPageChange?.(newRowsPerPage)
    } else {
      setPage(1)
    }
  }, [mode, serverRowsPerPageChange])

  const onSortChange = useCallback((descriptor: any) => {
    setSortDescriptor(descriptor)
    if (mode === 'server') {
      serverSortChange?.(descriptor)
    }
  }, [mode, serverSortChange])

  const onPageChangeHandler = useCallback((newPage: number) => {
    setPage(newPage)
    if (mode === 'server') {
      serverPageChange?.(newPage)
    }
  }, [mode, serverPageChange])

  // Top content with search and controls
  const defaultTopContent = useMemo(() => {
    if (!enableSearch && !title && !description) return null

    const totalCount = mode === 'server' ? totalItems : filteredItems.length

    return (
      <div className="flex flex-col gap-4 w-full">
        {(title || description) && (
          <div>
            {title && <h2 className="text-xl font-semibold">{title}</h2>}
            {description && <p className="text-sm text-default-500">{description}</p>}
          </div>
        )}

        {enableSearch && searchKeys.length > 0 && (
          <div className="flex justify-between gap-3 items-end ">
            <Input
              isClearable
              className="w-full sm:max-w-[44%]"
              placeholder={searchPlaceholder}
              startContent={<MagnifyingGlass className="text-default-400" size={18} />}
              value={filterValue}
              onClear={onClear}
              onValueChange={onSearchChange}
            />
            <div className="flex gap-3">
              <span className="text-default-400 text-sm">
                {totalCount} total
              </span>
            </div>
          </div>
        )}
      </div>
    )
  }, [enableSearch, searchKeys.length, title, description, searchPlaceholder, filterValue, filteredItems.length, totalItems, mode, onSearchChange, onClear])

  const topContent = customTopContent ?? defaultTopContent

  // Bottom content with pagination
  const bottomContent = useMemo(() => {
    if (!enablePagination && pages <= 1) return null

    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-default-400 text-sm">
            {selectedKeys.size > 0 ? `${selectedKeys.size} of ${itemsWithIds.length} selected` : ''}
          </span>
          {enablePagination && (
            <div className="flex items-center text-default-400 text-sm gap-2">
              <span>Rows per page:</span>
              <Select
                size="sm"
                variant="flat"
                selectedKeys={[String(rowsPerPage)]}
                onSelectionChange={(keys) => {
                  const value = Array.from(keys)[0] as string
                  const event = { target: { value } } as React.ChangeEvent<HTMLSelectElement>
                  onRowsPerPageChange(event)
                }}
                className="w-20"
                classNames={{
                  trigger: "min-h-6 h-6",
                  value: "text-default-400 text-sm"
                }}
              >
                <SelectItem key="5">5</SelectItem>
                <SelectItem key="10">10</SelectItem>
                <SelectItem key="15">15</SelectItem>
                <SelectItem key="20">20</SelectItem>
              </Select>
            </div>
          )}
        </div>

        {enablePagination && pages > 1 && (
          <Pagination
            isCompact
            showControls
            showShadow
            color="primary"
            page={page}
            total={pages}
            onChange={onPageChangeHandler}
          />
        )}
      </div>
    )
  }, [enablePagination, pages, selectedKeys.size, itemsWithIds.length, rowsPerPage, page, onRowsPerPageChange, onPageChangeHandler])

  if (isLoading) {
    return (
      <Card>
        <CardBody className="p-8">
          <div className="flex justify-center items-center">
            <Spinner size="lg" variant='wave' />
          </div>
        </CardBody>
      </Card>
    )
  }

  return (
    <Card>
      {topContent && (
        <CardHeader>
          {topContent}
        </CardHeader>
      )}

      <CardBody className="p-0 overflow-visible">
        <Table
          aria-label={title || "Data table"}
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          selectedKeys={selectedKeys}
          // TO DO 
          // selectionMode="multiple"
          sortDescriptor={enableSorting && sortDescriptor.column ? {
            column: sortDescriptor.column,
            direction: sortDescriptor.direction
          } as any : undefined}
          topContentPlacement="outside"
          onSelectionChange={(keys) => setSelectedKeys(keys as Set<string>)}
          onSortChange={enableSorting ? onSortChange : undefined}
        >
          <TableHeader columns={columns as any}>
            {(column: any) => (
              <TableColumn
                key={column.uid}
                align={column.align || "start"}
                allowsSorting={enableSorting && column.sortable}
              >
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody
            emptyContent={emptyContent}
            items={itemsWithIds as any}
          >
            {(item: any) => (
              <TableRow key={item.id} className={hoverable ? 'hover:bg-default-100 transition-colors' : ''}>
                {(columnKey: any) => (
                  <TableCell>
                    {renderCell(item as TData, columnKey as string)}
                  </TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
        {endContent && <div className="px-4 pb-4">{endContent}</div>}
      </CardBody>
    </Card>
  )
}
