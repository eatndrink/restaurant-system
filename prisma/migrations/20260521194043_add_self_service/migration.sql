-- AlterEnum
ALTER TYPE "WorkflowTemplate" ADD VALUE 'SELF_SERVICE';

-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "displayPin" TEXT,
ADD COLUMN     "enableSelfServiceDisplay" BOOLEAN NOT NULL DEFAULT false;
