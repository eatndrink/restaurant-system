-- AlterEnum
ALTER TYPE "MediaEntityType" ADD VALUE 'TENANT_LOGO';

-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "receiptLogoUrl" TEXT;
