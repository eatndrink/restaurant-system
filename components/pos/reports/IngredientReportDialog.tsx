"use client"

import type { DailyInventoryItem, IngredientReportPrintData } from "@/lib/shared/types"

import { useState, useMemo } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Checkbox } from "@heroui/checkbox"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { PrinterIcon } from "@phosphor-icons/react"

import { useReportCategories } from "@/lib/client/queries/report-category.query"
import { useA4PrintFrame } from "@/components/pos/reports/A4PrintFrame"
import { IngredientReport } from "@/components/pos/reports/IngredientReport"

const UNCATEGORIZED_KEY = "__uncategorized__"

interface IngredientReportDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  items: DailyInventoryItem[]
  tenantName: string
  date: string
  sessionInfo: string
}

export function IngredientReportDialog({
  isOpen,
  onOpenChange,
  items,
  tenantName,
  date,
  sessionInfo,
}: IngredientReportDialogProps) {
  const { data: reportCategories } = useReportCategories()
  const { printContent } = useA4PrintFrame()

  const categoryOptions = useMemo(() => {
    const options: Array<{ key: string; name: string; count: number }> = []

    const activeCategories = (reportCategories ?? []).filter((c) => c.isActive)
    for (const cat of activeCategories) {
      const count = items.filter((item) => item.reportCategoryId === cat.id).length
      options.push({ key: cat.id, name: cat.name, count })
    }

    const uncategorizedCount = items.filter((item) => !item.reportCategoryId).length
    if (uncategorizedCount > 0) {
      options.push({ key: UNCATEGORIZED_KEY, name: "General (Uncategorized)", count: uncategorizedCount })
    }

    return options
  }, [reportCategories, items])

  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() =>
    new Set(categoryOptions.map((o) => o.key))
  )

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  const selectAll = () => setSelectedKeys(new Set(categoryOptions.map((o) => o.key)))
  const deselectAll = () => setSelectedKeys(new Set())

  const handlePrint = () => {
    const categories: IngredientReportPrintData["categories"] = []

    for (const option of categoryOptions) {
      if (!selectedKeys.has(option.key)) continue

      const categoryItems = option.key === UNCATEGORIZED_KEY
        ? items.filter((item) => !item.reportCategoryId)
        : items.filter((item) => item.reportCategoryId === option.key)

      if (categoryItems.length > 0) {
        categories.push({ name: option.name, items: categoryItems })
      }
    }

    if (categories.length === 0) return

    printContent(
      <IngredientReport
        data={{ tenantName, date, sessionInfo, categories }}
      />
    )

    onOpenChange(false)
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="sm">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>Print Daily Ingredient Report</ModalHeader>
            <Divider />
            <ModalBody className="gap-3 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-default-500">Select categories to print:</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="light" onPress={selectAll}>All</Button>
                  <Button size="sm" variant="light" onPress={deselectAll}>None</Button>
                </div>
              </div>

              <div className="space-y-2">
                {categoryOptions.map((option) => (
                  <div
                    key={option.key}
                    className="flex items-center justify-between rounded-lg border border-default-200 px-3 py-2"
                  >
                    <Checkbox
                      isSelected={selectedKeys.has(option.key)}
                      onValueChange={() => toggleKey(option.key)}
                      size="sm"
                    >
                      {option.name}
                    </Checkbox>
                    <span className="text-xs text-default-400">
                      {option.count} {option.count === 1 ? 'ingredient' : 'ingredients'}
                    </span>
                  </div>
                ))}

                {categoryOptions.length === 0 && (
                  <p className="text-sm text-default-400 text-center py-4">
                    No ingredients to print. Create report categories and assign them to ingredients first.
                  </p>
                )}
              </div>
            </ModalBody>
            <Divider />
            <ModalFooter>
              <Button variant="flat" radius="lg" onPress={onClose}>Cancel</Button>
              <Button
                color="primary"
                radius="lg"
                startContent={<PrinterIcon size={16} />}
                onPress={handlePrint}
                isDisabled={selectedKeys.size === 0}
              >
                Print Selected
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
