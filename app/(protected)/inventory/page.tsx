"use client"

import { useState } from "react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Input } from "@heroui/input"
import { Button, ButtonGroup } from "@heroui/button"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown"
import {
  MagnifyingGlassIcon,
  UploadSimpleIcon,
  DownloadSimpleIcon,
  CaretDownIcon,
} from "@phosphor-icons/react"

import { useProducts } from "@/lib/client/queries/product.query"
import { useCategories } from "@/lib/client/queries/category.query"
import { useVariants } from "@/lib/client/queries/variant.query"
import { useIngredients } from "@/lib/client/queries/ingredient.query"
import {
  useProductsView,
  useProductDrawer,
  useRecipeBulkImport,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import {
  ProductCard,
  ProductFilters,
  ProductDrawer,
} from "@/components/pos/inventory"
import { BulkImportDrawer } from "@/components/pos/ui/BulkImportDrawer"
import { PRODUCT_PERMISSIONS } from "@/lib/shared/utils/permissions"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function ProductsPage() {
  return (
    <PermissionGate
      permission={PRODUCT_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Products unavailable"
          description="You need product read access to view product inventory."
        />
      }
    >
      <ProductsPageContent />
    </PermissionGate>
  )
}

function ProductsPageContent() {
  const { hasPermission } = usePermissions()
  const [searchQuery, setSearchQuery] = useState("")

  const { data: productsData, isLoading: isLoadingProducts, error: productsError } = useProducts({ fetchAll: true })
  const { data: categoriesData } = useCategories()
  const { data: variantsData } = useVariants()
  const {
    selectedCategory,
    selectedAvailability,
    filteredProducts,
    setSelectedCategory,
    setSelectedAvailability,
  } = useProductsView({ products: productsData?.products, searchQuery })

  const {
    mode: productMode,
    selectedProduct,
    isOpen: isProductDrawerOpen,
    onOpenChange: onProductDrawerChange,
    resetState: resetProductState,
    openView: openProductView,
    openEdit: openProductEdit,
    openCreate: openProductCreate,
    handleCreate: handleProductCreate,
    handleUpdate: handleProductUpdate,
    handleDelete: handleProductDelete,
    isCreating,
    isUpdating,
    isDeleting,
  } = useProductDrawer()

  const {
    isOpen: isRecipeBulkOpen,
    onOpenChange: onRecipeBulkOpenChange,
    onOpen: openRecipeBulkImport,
    handleDownloadTemplate: handleRecipeDownloadTemplate,
    handleValidate: handleRecipeValidate,
    handleCommit: handleRecipeCommit,
    handleExport: handleRecipeExport,
    headers: recipeHeaders,
  } = useRecipeBulkImport()

  const canReadIngredients = hasPermission(INGREDIENT_PERMISSIONS.READ)
  const canCreate = hasPermission(PRODUCT_PERMISSIONS.CREATE)
  const shouldFetchIngredients = canReadIngredients && isProductDrawerOpen && productMode !== 'view'
  const { data: ingredientsData } = useIngredients(undefined, shouldFetchIngredients)
  const productLoading = isCreating || isUpdating || isDeleting

  if (productsError) {
    return (
      <Card>
        <CardBody className="py-8 text-center text-danger">
          Failed to load products. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              startContent={<MagnifyingGlassIcon size={20} className="text-default-400" />}
              radius="lg"
              classNames={{
                input: "text-sm",
                inputWrapper: "bg-default-100"
              }}
            />
          </div>
          {canCreate && (
            <ButtonGroup variant="flat" radius="lg">
              <Button
                color="primary"
                className="font-semibold"
                onPress={openProductCreate}
              >
                Add Product
              </Button>
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Button
                    isIconOnly
                    color="primary"
                  >
                    <CaretDownIcon size={16} weight="bold" />
                  </Button>
                </DropdownTrigger>
                <DropdownMenu aria-label="Bulk recipe actions">
                  <DropdownItem
                    key="import-recipes"
                    startContent={<UploadSimpleIcon size={16} />}
                    onPress={openRecipeBulkImport}
                  >
                    Import Recipes from CSV
                  </DropdownItem>
                  <DropdownItem
                    key="export-recipes"
                    startContent={<DownloadSimpleIcon size={16} />}
                    onPress={handleRecipeExport}
                  >
                    Export Recipes to CSV
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </ButtonGroup>
          )}
        </div>

        <ProductFilters
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedAvailability={selectedAvailability}
          onAvailabilityChange={setSelectedAvailability}
          categories={categoriesData?.categories || []}
        />

        {isLoadingProducts ? (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" label="Loading products..." variant="wave" />
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={openProductView}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-default-400">
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm">Adjust your filters or add a new product</p>
          </div>
        )}
      </div>

      <ProductDrawer
        mode={productMode}
        product={selectedProduct}
        isOpen={isProductDrawerOpen}
        onOpenChange={onProductDrawerChange}
        resetState={resetProductState}
        onEdit={openProductEdit}
        onCreate={handleProductCreate}
        onUpdate={handleProductUpdate}
        onDelete={handleProductDelete}
        isLoading={productLoading}
        categories={categoriesData?.categories || []}
        availableVariants={variantsData?.variants || []}
        availableIngredients={ingredientsData?.ingredients || []}
      />

      <BulkImportDrawer
        isOpen={isRecipeBulkOpen}
        onOpenChange={onRecipeBulkOpenChange}
        title="Bulk Import Recipes"
        description="Import ingredient recipes for product variants from a CSV file"
        headers={recipeHeaders}
        onDownloadTemplate={handleRecipeDownloadTemplate}
        onValidate={handleRecipeValidate}
        onCommit={handleRecipeCommit}
      />
    </>
  )
}
