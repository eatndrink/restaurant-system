-- CreateEnum
CREATE TYPE "MediaEntityType" AS ENUM ('PRODUCT', 'USER');

-- CreateEnum
CREATE TYPE "MediaAssetStatus" AS ENUM ('PENDING', 'ATTACHED', 'DELETE_PENDING', 'DELETED', 'DELETE_FAILED');

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "uploadedById" TEXT,
    "entityType" "MediaEntityType" NOT NULL,
    "entityId" TEXT,
    "status" "MediaAssetStatus" NOT NULL DEFAULT 'PENDING',
    "assetId" TEXT,
    "publicId" TEXT,
    "secureUrl" TEXT,
    "format" TEXT,
    "bytes" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "originalFilename" TEXT,
    "resourceType" TEXT NOT NULL DEFAULT 'image',
    "attachedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "deleteError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_assetId_key" ON "media_assets"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_publicId_key" ON "media_assets"("publicId");

-- CreateIndex
CREATE INDEX "media_assets_status_expiresAt_idx" ON "media_assets"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "media_assets_entityType_entityId_status_idx" ON "media_assets"("entityType", "entityId", "status");

-- CreateIndex
CREATE INDEX "media_assets_tenantId_status_idx" ON "media_assets"("tenantId", "status");

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
