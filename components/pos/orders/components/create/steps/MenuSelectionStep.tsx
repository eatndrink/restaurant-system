"use client"

import type { useOrderCreation } from "@/lib/client/hooks/orders"
import type { Product, ProductVariant } from "@/lib/shared/types/product.types"

import { useState, useMemo, useRef, useCallback } from "react"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Kbd } from "@heroui/kbd"
import { Spinner } from "@heroui/spinner"
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr"
import { useHotkeys } from "react-hotkeys-hook"

import { CategoryTabs } from "../shared/CategoryTabs"
import { ProductCard } from "../shared/ProductCard"
import { OrderItemsList } from "../shared/OrderItemsList"
import { VariantSelectionModal } from "../shared/VariantSelectionModal"

import { useMenu } from "@/lib/client/queries/menu.query"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { useGridNavigation, useDynamicHotkeys, useResponsiveColumns } from "@/lib/client/hooks/hotkeys"

interface MenuSelectionStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
  hideFooter?: boolean
  portalContainer?: HTMLElement | null
}

export function MenuSelectionStep({ orderCreation, hideFooter = false, portalContainer }: MenuSelectionStepProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [variantModalProduct, setVariantModalProduct] = useState<Product | null>(null)
  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const cartScrollRef = useRef<HTMLDivElement>(null)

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
      hotkey: cat.hotkey,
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
    const query = searchQuery.trim().toLowerCase()

    if (!query) return products

    // When searching, search across ALL products (ignore category filter)
    const source = allProducts
    const skuMatches: Product[] = []
    const nameMatches: Product[] = []

    for (const product of source) {
      const hasSkuMatch = product.variants.some(
        (v) => v.sku && v.sku.toLowerCase().includes(query)
      )
      if (hasSkuMatch) {
        skuMatches.push(product)
      } else if (
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query)
      ) {
        nameMatches.push(product)
      }
    }

    return [...skuMatches, ...nameMatches]
  }, [products, allProducts, searchQuery])

  const exactSkuMatch = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return null

    for (const product of allProducts) {
      for (const variant of product.variants) {
        if (variant.isAvailable && variant.sku && variant.sku.toLowerCase() === query) {
          return { product, variant }
        }
      }
    }
    return null
  }, [allProducts, searchQuery])

  const scrollToCartItem = useCallback((variantId: string) => {
    requestAnimationFrame(() => {
      const el = cartScrollRef.current?.querySelector(`[data-variant-id="${variantId}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }, [])

  const handleAddProduct = useCallback((productId: string) => {
    const product = allProducts?.find((p) => p.id === productId)
    if (!product) return

    const availableVariants = product.variants.filter((v) => v.isAvailable)
    if (availableVariants.length === 0) return

    if (availableVariants.length === 1) {
      orderCreation.addItem(product, availableVariants[0])
      scrollToCartItem(availableVariants[0].id)
    } else {
      setVariantModalProduct(product)
      setIsVariantModalOpen(true)
    }
  }, [allProducts, orderCreation, scrollToCartItem])

  const menuColumns = useResponsiveColumns([
    { minWidth: 1280, columns: 6 },
    { minWidth: 768, columns: 4 },
    { minWidth: 0, columns: 2 },
  ])

  const { focusedIndex } = useGridNavigation({
    totalItems: filteredProducts.length,
    columns: menuColumns,
    enabled: !isLoading && !isVariantModalOpen,
    onSelect: (index) => {
      const product = filteredProducts[index]
      if (product) handleAddProduct(product.id)
    },
  })

  useDynamicHotkeys({
    items: categories,
    onSelect: (id) => setSelectedCategory(id),
    enabled: !isVariantModalOpen,
  })

  useHotkeys('slash', (e) => {
    e.preventDefault()
    searchInputRef.current?.focus()
  }, { enableOnFormTags: false, enabled: !isVariantModalOpen })

  useHotkeys('enter', () => orderCreation.nextStep(), {
    enableOnFormTags: false,
    enabled: !isVariantModalOpen && orderCreation.items.size > 0,
  })

  const handleVariantSelected = (product: Product, variant: ProductVariant) => {
    orderCreation.addItem(product, variant)
    scrollToCartItem(variant.id)
  }

  const handleContinue = () => {
    orderCreation.nextStep()
  }

  const itemsArray = Array.from(orderCreation.items.values())

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-hidden">
        <div className="flex flex-col h-full gap-3 p-4 lg:flex-row">
          {/* Left Side: Menu Selection */}
          <div className="flex flex-col flex-1 min-w-0 min-h-0 lg:w-2/3">
            <div className="mb-3 ">

              {/* Search */}
              <Input
                ref={searchInputRef}
                placeholder="Search by name or SKU..."
                value={searchQuery}
                onValueChange={setSearchQuery}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && exactSkuMatch) {
                    e.preventDefault()
                    orderCreation.addItem(exactSkuMatch.product, exactSkuMatch.variant)
                    scrollToCartItem(exactSkuMatch.variant.id)
                    setSearchQuery("")
                  }
                }}
                startContent={<MagnifyingGlass size={18} className="text-default-400" />}
                endContent={<Kbd>/</Kbd>}
                radius="lg"
                size="sm"
                classNames={{
                  input: "text-sm",
                  inputWrapper: "bg-default-100",
                }}
                className="mb-3"
              />

              {/* Category Tabs */}
              {categories && categories.length > 0 && (
                <div className="overflow-auto scrollbar-hide">
                  <CategoryTabs
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                  />
                </div>
              )}
            </div>

            {/* Products Grid */}
            <div className="flex-1 pr-2 -mr-2 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner size="lg" label="Loading menu..." variant="wave" />
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 pb-4 md:grid-cols-4 xl:grid-cols-6 auto-rows-fr">
                  {filteredProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdd={() => handleAddProduct(product.id)}
                      isFocused={index === focusedIndex}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-2 text-5xl">🔍</div>
                  <p className="text-default-500">No products found</p>
                  {searchQuery && (
                    <p className="mt-1 text-sm text-default-400">
                      Try a different search term
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Order Details */}
          <div className="flex flex-col min-h-0 lg:w-1/3">
            <div className="flex flex-col h-full p-2 border-2 rounded-lg lg:p-3 border-default-200 bg-content1">
              <div className="mb-2 lg:mb-3">
                <h4 className="text-sm font-bold lg:text-base">Order Details</h4>
                <p className="text-xs text-default-500">
                  {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'} • {orderCreation.totalQuantity} total
                </p>
              </div>

              <div ref={cartScrollRef} className="flex-1 pr-1 -mr-1 overflow-y-auto lg:-mr-2 lg:pr-2">
                <OrderItemsList
                  items={itemsArray}
                  onUpdateQuantity={orderCreation.updateItemQuantity}
                  onRemove={orderCreation.removeItem}
                  subtotal={orderCreation.subtotal}
                  taxAmount={orderCreation.taxAmount}
                  serviceCharge={orderCreation.serviceCharge}
                  deliveryCharge={orderCreation.deliveryChargeAmount}
                  total={orderCreation.total}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      {!hideFooter && (
        <div className="px-4 py-3 border-t border-default-200 bg-content1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-default-500">
                {itemsArray.length} {itemsArray.length === 1 ? 'item' : 'items'} added
              </p>
              <p className="text-base font-bold text-primary">
                Total: {orderCreation.total.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-default-400">
              <Kbd>Space</Kbd> add item
            </div>
            <Button
              color="primary"
              size="md"
              radius="lg"
              endContent={<ArrowRight size={18} weight="bold" />}
              onPress={handleContinue}
              className="font-semibold"
            >
              Continue <Kbd className="ml-1">↵</Kbd>
            </Button>
          </div>
        </div>
      )}

      <VariantSelectionModal
        isOpen={isVariantModalOpen}
        onOpenChange={setIsVariantModalOpen}
        product={variantModalProduct}
        onSelectVariant={handleVariantSelected}
        portalContainer={portalContainer}
      />
    </div>
  )
}
