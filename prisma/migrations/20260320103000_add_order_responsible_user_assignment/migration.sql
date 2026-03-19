ALTER TABLE "orders"
  ADD COLUMN "responsibleUserId" TEXT;

ALTER TABLE "orders"
  ADD CONSTRAINT "orders_responsibleUserId_fkey"
  FOREIGN KEY ("responsibleUserId") REFERENCES "user_profiles"("id")
  ON DELETE SET NULL
  ON UPDATE CASCADE;

CREATE INDEX "orders_tenantId_responsibleUserId_idx"
  ON "orders"("tenantId", "responsibleUserId");
