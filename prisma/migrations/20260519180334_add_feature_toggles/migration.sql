-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "enablePWAPrompt" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "enableRealtimeOrders" BOOLEAN NOT NULL DEFAULT true;
