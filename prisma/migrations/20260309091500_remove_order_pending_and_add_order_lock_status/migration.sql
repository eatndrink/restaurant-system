-- Migrate legacy editable orders to the new initial status before removing PENDING.
UPDATE "orders"
SET "status" = 'CONFIRMED'
WHERE "status" = 'PENDING';

-- Recreate the enum without PENDING.
ALTER TYPE "OrderStatus" RENAME TO "OrderStatus_old";

CREATE TYPE "OrderStatus" AS ENUM (
  'CONFIRMED',
  'PREPARING',
  'READY',
  'SERVED',
  'COMPLETED',
  'CANCELLED'
);

ALTER TABLE "orders"
ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "orders"
ALTER COLUMN "status" TYPE "OrderStatus"
USING ("status"::text::"OrderStatus");

ALTER TABLE "orders"
ALTER COLUMN "status" SET DEFAULT 'CONFIRMED';

ALTER TABLE "tenant_settings"
ADD COLUMN "orderLockStatus" "OrderStatus" NOT NULL DEFAULT 'CONFIRMED';

DROP TYPE "OrderStatus_old";
