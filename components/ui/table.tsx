'use client'

import { forwardRef } from 'react'
import {
  Table as HeroUITable,
  TableHeader as HeroUITableHeader,
  TableColumn as HeroUITableColumn,
  TableBody as HeroUITableBody,
  TableRow as HeroUITableRow,
  TableCell as HeroUITableCell,
} from '@heroui/table'
import clsx from 'clsx'

// Re-export HeroUI Table components with consistent naming
export const Table = forwardRef<
  React.ElementRef<typeof HeroUITable>,
  React.ComponentPropsWithoutRef<typeof HeroUITable>
>(({ className, ...props }, ref) => (
  <HeroUITable
    ref={ref}
    className={clsx('w-full', className)}
    {...props}
  />
))
Table.displayName = 'Table'

export const TableHeader = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof HeroUITableHeader>) => (
  <HeroUITableHeader
    className={clsx(className)}
    {...props}
  />
)
TableHeader.displayName = 'TableHeader'

export const TableColumn = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof HeroUITableColumn>) => (
  <HeroUITableColumn
    className={clsx(className)}
    {...props}
  />
)
TableColumn.displayName = 'TableColumn'

export const TableBody = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof HeroUITableBody>) => (
  <HeroUITableBody
    className={clsx(className)}
    {...props}
  />
)
TableBody.displayName = 'TableBody'

export const TableRow = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof HeroUITableRow>) => (
  <HeroUITableRow
    className={clsx(className)}
    {...props}
  />
)
TableRow.displayName = 'TableRow'

export const TableCell = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof HeroUITableCell>) => (
  <HeroUITableCell
    className={clsx(className)}
    {...props}
  />
)
TableCell.displayName = 'TableCell'
