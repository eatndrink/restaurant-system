-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "enableExpenseTracking" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "enableTableManagement" BOOLEAN NOT NULL DEFAULT true;
