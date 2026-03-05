import { useState, useEffect } from 'react'

interface Breakpoint {
  minWidth: number
  columns: number
}

export function useResponsiveColumns(breakpoints: Breakpoint[]) {
  const sorted = [...breakpoints].sort((a, b) => b.minWidth - a.minWidth)
  const defaultColumns = sorted.length > 0 ? sorted[sorted.length - 1].columns : 1

  const [columns, setColumns] = useState(defaultColumns)

  useEffect(() => {
    const updateColumns = () => {
      for (const bp of sorted) {
        if (window.matchMedia(`(min-width: ${bp.minWidth}px)`).matches) {
          setColumns(bp.columns)
          return
        }
      }
      setColumns(defaultColumns)
    }
    updateColumns()
    window.addEventListener('resize', updateColumns)
    return () => window.removeEventListener('resize', updateColumns)
  }, [sorted, defaultColumns])

  return columns
}
