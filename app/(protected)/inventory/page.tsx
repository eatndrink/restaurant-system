"use client"

import type { InventoryTab } from "@/lib/shared/constants/inventory.constants"
import type { PermissionString } from "@/lib/shared/types/permissions.types"

import { PackageIcon, ArrowFatLineUpIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Tab, Tabs } from "@heroui/tabs"

import { useProducts } from "@/lib/client/queries/product.query"
import { useCategories } from "@/lib/client/queries/category.query"
import { useVariants } from "@/lib/client/queries/variant.query"
import { useIngredients } from "@/lib/client/queries/ingredient.query"
import {
  useInventoryPage,
  useProductsView,
  useProductDrawer,
  useCategoriesView,
  useCategoryDrawer,
  useVariantsView,
  useVariantDrawer,
  useIngredientsView,
  useIngredientDrawer,
  useStockIntakeDrawer,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import {
  ProductCard,
  ProductFilters,
  ProductDrawer,
  CategoriesTable,
  CategoryDrawer,
  VariantsTable,
  VariantDrawer,
  IngredientsTable,
  IngredientDrawer,
  StockIntakeDrawer,
  StockLogsTab,
} from "@/components/pos/inventory"
import {
  PRODUCT_PERMISSIONS,
  CATEGORY_PERMISSIONS,
  VARIANT_PERMISSIONS,
  INGREDIENT_PERMISSIONS,
} from "@/lib/shared/utils/permissions"

const SEARCH_PLACEHOLDERS: Record<InventoryTab, string> = {
  products: "Search products...",
  categories: "Search categories...",
  variants: "Search variants...",
  ingredients: "Search ingredients...",
  "stock-logs": "Search logs...",
}

const ACTION_LABELS: Record<InventoryTab, string> = {
  products: "Add Product",
  categories: "Add Category",
  variants: "Add Variant",
  ingredients: "Add Ingredient",
  "stock-logs": "",
}

export default function InventoryPage() {
  const { hasPermission } = usePermissions()

  const { data: productsData, isLoading: isLoadingProducts, error: productsError } = useProducts()
  const { data: categoriesData, isLoading: isLoadingCategories, error: categoriesError } = useCategories()
  const { data: variantsData, isLoading: isLoadingVariants, error: variantsError } = useVariants()
  const { data: ingredientsData, isLoading: isLoadingIngredients, error: ingredientsError } = useIngredients()

  const {
    activeTab,
    searchQuery,
    setActiveTab,
    setSearchQuery,
  } = useInventoryPage()

  // Products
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
    isCreating: isCreatingProduct,
    isUpdating: isUpdatingProduct,
    isDeleting: isDeletingProduct,
  } = useProductDrawer()

  // Categories
  const {
    selectedActive: selectedCategoryActive,
    filteredCategories,
    setSelectedActive: setCategoryActive,
  } = useCategoriesView({ categories: categoriesData?.categories, searchQuery })

  const {
    mode: categoryMode,
    selectedCategory: selectedCategoryItem,
    isOpen: isCategoryDrawerOpen,
    onOpenChange: onCategoryDrawerChange,
    resetState: resetCategoryState,
    openView: openCategoryView,
    openEdit: openCategoryEdit,
    openCreate: openCategoryCreate,
    handleCreate: handleCategoryCreate,
    handleUpdate: handleCategoryUpdate,
    handleDelete: handleCategoryDelete,
    isCreating: isCreatingCategory,
    isUpdating: isUpdatingCategory,
    isDeleting: isDeletingCategory,
  } = useCategoryDrawer()

  // Variants
  const {
    selectedActive: selectedVariantActive,
    filteredVariants,
    setSelectedActive: setVariantActive,
  } = useVariantsView({ variants: variantsData?.variants, searchQuery })

  const {
    mode: variantMode,
    selectedVariant,
    isOpen: isVariantDrawerOpen,
    onOpenChange: onVariantDrawerChange,
    resetState: resetVariantState,
    openView: openVariantView,
    openEdit: openVariantEdit,
    openCreate: openVariantCreate,
    handleCreate: handleVariantCreate,
    handleUpdate: handleVariantUpdate,
    handleDelete: handleVariantDelete,
    isCreating: isCreatingVariant,
    isUpdating: isUpdatingVariant,
    isDeleting: isDeletingVariant,
  } = useVariantDrawer()

  // Ingredients
  const {
    selectedStockLevel,
    selectedActive: selectedIngredientActive,
    filteredIngredients,
    setSelectedStockLevel,
    setSelectedActive: setIngredientActive,
  } = useIngredientsView({ ingredients: ingredientsData?.ingredients, searchQuery })

  const {
    mode: ingredientMode,
    selectedIngredient,
    isOpen: isIngredientDrawerOpen,
    onOpenChange: onIngredientDrawerChange,
    resetState: resetIngredientState,
    openView: openIngredientView,
    openEdit: openIngredientEdit,
    openCreate: openIngredientCreate,
    handleCreate: handleIngredientCreate,
    handleUpdate: handleIngredientUpdate,
    handleDelete: handleIngredientDelete,
    isCreating: isCreatingIngredient,
    isUpdating: isUpdatingIngredient,
    isDeleting: isDeletingIngredient,
  } = useIngredientDrawer()

  // Stock Intake
  const {
    isOpen: isStockIntakeOpen,
    onOpen: openStockIntake,
    onOpenChange: onStockIntakeChange,
    handleSubmit: handleStockIntakeSubmit,
    isSubmitting: isStockIntakeSubmitting,
  } = useStockIntakeDrawer()

  const CREATE_PERMISSIONS: Record<InventoryTab, { permission: PermissionString; handler: () => void } | null> = {
    products: { permission: PRODUCT_PERMISSIONS.CREATE, handler: openProductCreate },
    categories: { permission: CATEGORY_PERMISSIONS.CREATE, handler: openCategoryCreate },
    variants: { permission: VARIANT_PERMISSIONS.CREATE, handler: openVariantCreate },
    ingredients: { permission: INGREDIENT_PERMISSIONS.CREATE, handler: openIngredientCreate },
    "stock-logs": null,
  }

  const tabConfig = CREATE_PERMISSIONS[activeTab]
  const actionLabel = tabConfig && hasPermission(tabConfig.permission) ? ACTION_LABELS[activeTab] : undefined
  const onAction = tabConfig && hasPermission(tabConfig.permission) ? tabConfig.handler : undefined

  const loadingMap: Record<InventoryTab, boolean> = {
    products: isLoadingProducts,
    categories: isLoadingCategories,
    variants: isLoadingVariants,
    ingredients: isLoadingIngredients,
    "stock-logs": false,
  }

  const errorMap: Record<InventoryTab, Error | null> = {
    products: productsError,
    categories: categoriesError,
    variants: variantsError,
    ingredients: ingredientsError,
    "stock-logs": null,
  }

  const isLoadingTab = loadingMap[activeTab]
  const tabError = errorMap[activeTab]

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

  const productLoading = isCreatingProduct || isUpdatingProduct || isDeletingProduct
  const categoryLoading = isCreatingCategory || isUpdatingCategory || isDeletingCategory
  const variantLoading = isCreatingVariant || isUpdatingVariant || isDeletingVariant
  const ingredientLoading = isCreatingIngredient || isUpdatingIngredient || isDeletingIngredient

  return (
    <>
      <div className="space-y-4">
        <PageHeader
          icon={<PackageIcon size={32} weight="duotone" className="text-foreground" />}
          title="Inventory"
          searchPlaceholder={SEARCH_PLACEHOLDERS[activeTab]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          actionLabel={actionLabel}
          onAction={onAction}
        />

        <Tabs
          selectedKey={activeTab}
          onSelectionChange={(key) => setActiveTab(key as InventoryTab)}
          variant="solid"
          size="sm"
          radius="lg"
          color="primary"
        >
          <Tab key="products" title="Products" />
          <Tab key="categories" title="Categories" />
          <Tab key="variants" title="Variants" />
          <Tab key="ingredients" title="Ingredients" />
          <Tab key="stock-logs" title="Stock Logs" />
        </Tabs>

        {activeTab === 'products' && (
          <div className="space-y-4">
            <ProductFilters
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedAvailability={selectedAvailability}
              onAvailabilityChange={setSelectedAvailability}
              categories={categoriesData?.categories || []}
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

        {activeTab === 'categories' && (
          <CategoriesTable
            categories={filteredCategories}
            isLoading={isLoadingCategories}
            selectedActive={selectedCategoryActive}
            onActiveChange={setCategoryActive}
            onView={openCategoryView}
          />
        )}

        {activeTab === 'variants' && (
          <VariantsTable
            variants={filteredVariants}
            isLoading={isLoadingVariants}
            selectedActive={selectedVariantActive}
            onActiveChange={setVariantActive}
            onView={openVariantView}
          />
        )}

        {activeTab === 'ingredients' && (
          <>
            {hasPermission(INGREDIENT_PERMISSIONS.UPDATE) && (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="flat"
                  color="secondary"
                  radius="lg"
                  startContent={<ArrowFatLineUpIcon size={16} weight="duotone" />}
                  onPress={openStockIntake}
                >
                  Stock Intake
                </Button>
              </div>
            )}
            <IngredientsTable
              ingredients={filteredIngredients}
              isLoading={isLoadingIngredients}
              selectedStockLevel={selectedStockLevel}
              onStockLevelChange={setSelectedStockLevel}
              selectedActive={selectedIngredientActive}
              onActiveChange={setIngredientActive}
              onView={openIngredientView}
            />
          </>
        )}

        {activeTab === 'stock-logs' && (
          <StockLogsTab searchQuery={searchQuery} />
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

      <CategoryDrawer
        mode={categoryMode}
        category={selectedCategoryItem}
        isOpen={isCategoryDrawerOpen}
        onOpenChange={onCategoryDrawerChange}
        resetState={resetCategoryState}
        onEdit={openCategoryEdit}
        onCreate={handleCategoryCreate}
        onUpdate={handleCategoryUpdate}
        onDelete={handleCategoryDelete}
        isLoading={categoryLoading}
      />

      <VariantDrawer
        mode={variantMode}
        variant={selectedVariant}
        isOpen={isVariantDrawerOpen}
        onOpenChange={onVariantDrawerChange}
        resetState={resetVariantState}
        onEdit={openVariantEdit}
        onCreate={handleVariantCreate}
        onUpdate={handleVariantUpdate}
        onDelete={handleVariantDelete}
        isLoading={variantLoading}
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

      <StockIntakeDrawer
        isOpen={isStockIntakeOpen}
        onOpenChange={onStockIntakeChange}
        availableIngredients={ingredientsData?.ingredients ?? []}
        onSubmit={handleStockIntakeSubmit}
        isLoading={isStockIntakeSubmitting}
      />
    </>
  )
}
