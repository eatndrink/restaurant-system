-- CreateIndex
CREATE INDEX "orders_tenantId_status_idx" ON "orders"("tenantId", "status");

-- CreateIndex
CREATE INDEX "orders_tenantId_createdAt_idx" ON "orders"("tenantId", "createdAt");

-- CreateIndex
CREATE INDEX "orders_tenantId_orderNumber_idx" ON "orders"("tenantId", "orderNumber");

-- CreateIndex
CREATE INDEX "products_tenantId_categoryId_isActive_isAvailable_idx" ON "products"("tenantId", "categoryId", "isActive", "isAvailable");

-- CreateIndex
CREATE INDEX "tables_tenantId_status_idx" ON "tables"("tenantId", "status");

-- CreateIndex
CREATE INDEX "user_profiles_tenantId_isActive_idx" ON "user_profiles"("tenantId", "isActive");
