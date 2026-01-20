"use client"

import type { useOrderCreation } from "../useOrderCreation"

import { useState, useMemo } from "react"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Spinner } from "@heroui/spinner"
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react"


import { CategoryTabs } from "../shared/CategoryTabs"
import { ProductCard } from "../shared/ProductCard"
import { OrderItemsList } from "../shared/OrderItemsList"

import { useMenu } from "@/lib/client/queries/menu.query"
import { useAuthStore } from "@/lib/client/stores/auth.store"

interface MenuSelectionStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
}

export function MenuSelectionStep({ orderCreation }: MenuSelectionStepProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const { currentTenant } = useAuthStore()
  const { data: menuData, isLoading } = useMenu(currentTenant?.id)

  const categories = useMemo(() => {
    if (!menuData) return []
    return menuData.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat.productCount
    }))
  }, [menuData])

  const allProducts = useMemo(() => {
    if (!menuData) return []
    return menuData.flatMap(cat => cat.products)
  }, [menuData])

  const products = useMemo(() => {
    if (!allProducts.length) return []
    if (!selectedCategory) return allProducts
    return allProducts.filter(p => p.categoryId === selectedCategory)
  }, [allProducts, selectedCategory])

  const filteredProducts = useMemo(() => {
    if (!products) return []
    if (!searchQuery.trim()) return products

    const query = searchQuery.toLowerCase()
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query)
    )
  }, [products, searchQuery])

  const handleAddProduct = (productId: string) => {
    const product = allProducts?.find((p) => p.id === productId)
    if (product) {
      orderCreation.addItem(product)
    }
  }

  const handleContinue = () => {
    if (orderCreation.canProceed) {
      orderCreation.nextStep()
    }
  }

  const itemsArray = Array.from(orderCreation.items.values())

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-hidden">
        <div className="h-full flex flex-col lg:flex-row gap-4 p-6">
          {/* Left Side: Menu Selection */}
          <div className="flex-1 flex flex-col min-h-0 lg:w-2/3">
            <div className="mb-4">
              <h3 className="text-2xl font-bold mb-4">Select Menu Items</h3>

              {/* Search */}
              <Input
                placeholder="Search items..."
                value={searchQuery}
                onValueChange={setSearchQuery}
                startContent={<MagnifyingGlass size={20} className="text-default-400" />}
                radius="lg"
                classNames={{
                  input: "text-sm",
                  inputWrapper: "bg-default-100",
                }}
                className="mb-4"
              />

              {/* Category Tabs */}
              {isLoading ? (
                <div className="flex justify-center py-4">
                  <Spinner size="sm" />
                </div>
              ) : categories && categories.length > 0 ? (
                <CategoryTabs
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                />
              ) : null}
            </div>

            {/* Products Grid */}
            <div className="flex-1 overflow-y-auto -mr-2 pr-2">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner size="lg" label="Loading menu..." />
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pb-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdd={() => handleAddProduct(product.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="text-6xl mb-3">🔍</div>
                  <p className="text-default-500">No products found</p>
                  {searchQuery && (
                    <p className="text-sm text-default-400 mt-1">
                      Try a different search term
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Order Details */}
          <div className="lg:w-1/3 flex flex-col min-h-0">
            <div className="p-4 rounded-lg border-2 border-default-200 bg-content1 flex flex-col h-full">
              <div className="mb-4">
                <h4 className="font-bold text-lg">Order Details</h4>
                <p className="text-sm text-default-500">
                  {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'} • {orderCreation.totalQuantity} total
                </p>
              </div>

              <div className="flex-1 overflow-y-auto -mr-2 pr-2">
                <OrderItemsList
                  items={itemsArray}
                  onUpdateQuantity={orderCreation.updateItemQuantity}
                  onRemove={orderCreation.removeItem}
                  subtotal={orderCreation.subtotal}
                  taxAmount={orderCreation.taxAmount}
                  serviceCharge={orderCreation.serviceCharge}
                  total={orderCreation.total}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-default-200 bg-content1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-default-500">
              {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'} added
            </p>
            <p className="font-bold text-lg text-primary">
              Total: ${orderCreation.total.toFixed(2)}
            </p>
          </div>

          <Button
            color="primary"
            size="lg"
            radius="lg"
            endContent={<ArrowRight size={20} weight="bold" />}
            onPress={handleContinue}
            isDisabled={!orderCreation.canProceed}
            className="font-semibold min-w-40"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
