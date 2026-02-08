"use client"

import { PackageIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Tab, Tabs } from "@heroui/tabs"

import { useProducts, useCategories } from "@/lib/client/queries/product.query"
import { useIngredients } from "@/lib/client/queries/ingredient.query"
import {
  useInventoryPage,
  useProductsView,
  useProductDrawer,
  useIngredientsView,
  useIngredientDrawer,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import {
  ProductCard,
  ProductFilters,
  ProductDrawer,
  IngredientsTable,
  IngredientDrawer,
} from "@/components/pos/inventory"
import { PRODUCT_PERMISSIONS, INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function InventoryPage() {
  const { hasPermission } = usePermissions()
  const { data: products, isLoading: isLoadingProducts, error: productsError } = useProducts()
  const { data: categories } = useCategories()
  const { data: ingredientsData, isLoading: isLoadingIngredients, error: ingredientsError } = useIngredients()

  const {
    activeTab,
    searchQuery,
    setActiveTab,
    setSearchQuery,
  } = useInventoryPage()

  const {
    selectedCategory,
    selectedAvailability,
    filteredProducts,
    setSelectedCategory,
    setSelectedAvailability,
  } = useProductsView({ products, searchQuery })

  const {
    mode: productMode,
    selectedProduct,
    isOpen: isProductDrawerOpen,
    onOpenChange: onProductDrawerChange,
    resetState: resetProductState,
    openView: openProductView,
    openEdit: openProductEdit,
    openCreate: openProductCreate,
  } = useProductDrawer()

  const {
    selectedStockLevel,
    selectedActive,
    filteredIngredients,
    setSelectedStockLevel,
    setSelectedActive,
  } = useIngredientsView({ ingredients: ingredientsData?.ingredients, searchQuery })

  const {
    mode: ingredientMode,
    selectedIngredient,
    isOpen: isIngredientDrawerOpen,
    onOpenChange: onIngredientDrawerChange,
    resetState: resetIngredientState,
    isCreating: isCreatingIngredient,
    isUpdating: isUpdatingIngredient,
    isDeleting: isDeletingIngredient,
    openView: openIngredientView,
    openEdit: openIngredientEdit,
    openCreate: openIngredientCreate,
    handleCreate: handleIngredientCreate,
    handleUpdate: handleIngredientUpdate,
    handleDelete: handleIngredientDelete,
  } = useIngredientDrawer()

  const actionLabel = activeTab === 'products'
    ? (hasPermission(PRODUCT_PERMISSIONS.CREATE) ? 'Add Product' : undefined)
    : (hasPermission(INGREDIENT_PERMISSIONS.CREATE) ? 'Add Ingredient' : undefined)

  const onAction = activeTab === 'products'
    ? (hasPermission(PRODUCT_PERMISSIONS.CREATE) ? openProductCreate : undefined)
    : (hasPermission(INGREDIENT_PERMISSIONS.CREATE) ? openIngredientCreate : undefined)

  const isLoadingTab = activeTab === 'products' ? isLoadingProducts : isLoadingIngredients
  const tabError = activeTab === 'products' ? productsError : ingredientsError

  if (isLoadingTab) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <Spinner size="lg" label="Loading inventory..." variant="wave" />
      </div>
    )
  }

  if (tabError) {
    return (
      <Card className="m-6">
        <CardBody className="py-8 text-center text-danger">
          Failed to load {activeTab}. Please try again later.
        </CardBody>
      </Card>
    )
  }

  const ingredientLoading = isCreatingIngredient || isUpdatingIngredient || isDeletingIngredient

  return (
    <>
      <div className="space-y-4">
        <PageHeader
          icon={<PackageIcon size={32} weight="duotone" className="text-foreground" />}
          title="Inventory"
          searchPlaceholder={activeTab === 'products' ? "Search products..." : "Search ingredients..."}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          actionLabel={actionLabel}
          onAction={onAction}
        />

        <Tabs
          selectedKey={activeTab}
          onSelectionChange={(key) => setActiveTab(key as 'products' | 'ingredients')}
          variant="underlined"
          color="primary"
          classNames={{
            tabList: "gap-6",
            tab: "px-0 h-10",
          }}
        >
          <Tab key="products" title="Products" />
          <Tab key="ingredients" title="Ingredients" />
        </Tabs>

        {activeTab === 'products' && (
          <div className="space-y-4">
            <ProductFilters
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedAvailability={selectedAvailability}
              onAvailabilityChange={setSelectedAvailability}
              categories={categories || []}
            />

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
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
        )}

        {activeTab === 'ingredients' && (
          <IngredientsTable
            ingredients={filteredIngredients}
            isLoading={isLoadingIngredients}
            selectedStockLevel={selectedStockLevel}
            onStockLevelChange={setSelectedStockLevel}
            selectedActive={selectedActive}
            onActiveChange={setSelectedActive}
            onView={openIngredientView}
          />
        )}
      </div>

      <ProductDrawer
        mode={productMode}
        product={selectedProduct}
        isOpen={isProductDrawerOpen}
        onOpenChange={onProductDrawerChange}
        resetState={resetProductState}
        onEdit={openProductEdit}
      />

      <IngredientDrawer
        mode={ingredientMode}
        ingredient={selectedIngredient}
        isOpen={isIngredientDrawerOpen}
        onOpenChange={onIngredientDrawerChange}
        resetState={resetIngredientState}
        onEdit={openIngredientEdit}
        onCreate={handleIngredientCreate}
        onUpdate={handleIngredientUpdate}
        onDelete={handleIngredientDelete}
        isLoading={ingredientLoading}
      />
    </>
  )
}
