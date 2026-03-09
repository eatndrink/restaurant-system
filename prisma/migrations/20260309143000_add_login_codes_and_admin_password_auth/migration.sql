ALTER TABLE "tenants" ADD COLUMN "loginCode" TEXT;

WITH tenant_codes AS (
  SELECT
    "id",
    REGEXP_REPLACE(UPPER("slug"), '[^A-Z0-9]', '', 'g') AS base_code,
    ROW_NUMBER() OVER (
      PARTITION BY REGEXP_REPLACE(UPPER("slug"), '[^A-Z0-9]', '', 'g')
      ORDER BY "id"
    ) AS duplicate_index
  FROM "tenants"
)
UPDATE "tenants" AS tenant
SET "loginCode" = CASE
  WHEN tenant_codes.duplicate_index = 1 THEN
    RPAD(LEFT(NULLIF(tenant_codes.base_code, ''), 12), 4, '0')
  ELSE
    LEFT(
      CONCAT(
        LEFT(
          RPAD(LEFT(NULLIF(tenant_codes.base_code, ''), 12), 4, '0'),
          12 - LENGTH((tenant_codes.duplicate_index - 1)::TEXT)
        ),
        (tenant_codes.duplicate_index - 1)::TEXT
      ),
      12
    )
END
FROM tenant_codes
WHERE tenant."id" = tenant_codes."id";

ALTER TABLE "tenants" ALTER COLUMN "loginCode" SET NOT NULL;

ALTER TABLE "user_profiles"
  ADD COLUMN "staffCode" TEXT,
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "lockedUntil" TIMESTAMP(3);

CREATE UNIQUE INDEX "tenants_loginCode_key" ON "tenants"("loginCode");
CREATE UNIQUE INDEX "user_profiles_tenantId_staffCode_key" ON "user_profiles"("tenantId", "staffCode");
