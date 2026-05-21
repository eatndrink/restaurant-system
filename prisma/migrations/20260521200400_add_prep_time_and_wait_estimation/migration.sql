-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "estimatedPrepTime" INTEGER;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "prepTime" INTEGER NOT NULL DEFAULT 15;

-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "defaultPrepTime" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "maxQueueAdd" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "maxWaitTime" INTEGER NOT NULL DEFAULT 45,
ADD COLUMN     "queueIncrement" INTEGER NOT NULL DEFAULT 3;
