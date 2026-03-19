ALTER TABLE "orders"
  ADD COLUMN "displayOrderNumber" TEXT,
  ADD COLUMN "sessionSequence" INTEGER;

ALTER TABLE "business_sessions"
  ADD COLUMN "orderSequenceCounter" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "orders_tenantId_displayOrderNumber_idx"
  ON "orders"("tenantId", "displayOrderNumber");
