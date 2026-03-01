-- CreateEnum
CREATE TYPE "BusinessSessionStatus" AS ENUM ('OPEN', 'CLOSED');

-- CreateTable
CREATE TABLE "business_sessions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "status" "BusinessSessionStatus" NOT NULL DEFAULT 'OPEN',
    "openedAt" TIMESTAMP(3) NOT NULL,
    "openedById" TEXT NOT NULL,
    "closedAt" TIMESTAMP(3),
    "closedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "business_sessions_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN "sessionId" TEXT;

-- AlterTable
ALTER TABLE "inventory_logs" ADD COLUMN "sessionId" TEXT;

-- AlterTable
ALTER TABLE "daily_inventories" ADD COLUMN "sessionId" TEXT;

-- DropIndex
DROP INDEX "daily_inventories_tenantId_ingredientId_businessDate_key";

-- CreateIndex
CREATE INDEX "business_sessions_tenantId_status_openedAt_idx" ON "business_sessions"("tenantId", "status", "openedAt");

-- CreateIndex
CREATE INDEX "business_sessions_tenantId_openedAt_idx" ON "business_sessions"("tenantId", "openedAt");

-- CreateIndex
CREATE UNIQUE INDEX "business_sessions_one_open_per_tenant_key" ON "business_sessions"("tenantId") WHERE "status" = 'OPEN'::"BusinessSessionStatus";

-- CreateIndex
CREATE INDEX "orders_tenantId_sessionId_createdAt_idx" ON "orders"("tenantId", "sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "inventory_logs_tenantId_sessionId_createdAt_idx" ON "inventory_logs"("tenantId", "sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "daily_inventories_tenantId_sessionId_businessDate_idx" ON "daily_inventories"("tenantId", "sessionId", "businessDate");

-- CreateIndex
CREATE UNIQUE INDEX "daily_inventories_tenantId_ingredientId_sessionId_key" ON "daily_inventories"("tenantId", "ingredientId", "sessionId");

-- AddForeignKey
ALTER TABLE "business_sessions" ADD CONSTRAINT "business_sessions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business_sessions" ADD CONSTRAINT "business_sessions_openedById_fkey" FOREIGN KEY ("openedById") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business_sessions" ADD CONSTRAINT "business_sessions_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "business_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_logs" ADD CONSTRAINT "inventory_logs_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "business_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_inventories" ADD CONSTRAINT "daily_inventories_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "business_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
