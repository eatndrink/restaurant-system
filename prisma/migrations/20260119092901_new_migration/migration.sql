-- CreateEnum
CREATE TYPE "WorkflowTemplate" AS ENUM ('SIMPLE', 'STANDARD', 'DELIVERY_FOCUSED', 'CUSTOM');

-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "customWorkflow" JSONB,
ADD COLUMN     "workflowTemplate" "WorkflowTemplate" NOT NULL DEFAULT 'STANDARD';
