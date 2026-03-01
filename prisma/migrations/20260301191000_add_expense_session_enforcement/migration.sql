-- AlterTable
ALTER TABLE "expenses" ADD COLUMN "sessionId" TEXT;

-- CreateIndex
CREATE INDEX "expenses_tenantId_sessionId_date_idx" ON "expenses"("tenantId", "sessionId", "date");

-- AddForeignKey
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "business_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
