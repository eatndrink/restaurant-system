-- AlterTable
ALTER TABLE "ingredients" ADD COLUMN     "reportCategoryId" TEXT;

-- CreateTable
CREATE TABLE "report_categories" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "report_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "report_categories_tenantId_isActive_idx" ON "report_categories"("tenantId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "report_categories_tenantId_name_key" ON "report_categories"("tenantId", "name");

-- AddForeignKey
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_reportCategoryId_fkey" FOREIGN KEY ("reportCategoryId") REFERENCES "report_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_categories" ADD CONSTRAINT "report_categories_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
