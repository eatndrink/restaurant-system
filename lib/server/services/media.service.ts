import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type {
  AttachMediaUploadRequest,
  CleanupMediaResponse,
  CompleteMediaUploadRequest,
  MediaAsset as SharedMediaAsset,
  MediaEntityType,
  PrepareMediaUploadRequest,
  PreparedMediaUpload,
} from "@/lib/shared/types";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/server/prisma";
import { AppError } from "@/lib/server/errors/app-error";
import { getCloudinary } from "@/lib/server/cloudinary";
import { getEnv, getCloudinaryEnv } from "@/lib/server/env";
import { logger } from "@/lib/shared/utils/logger";

const PENDING_UPLOAD_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_CLEANUP_LIMIT = 10;
const APP_FOLDER = process.env.CLOUDINARY_APP_FOLDER || "pos";

type DbClient = Prisma.TransactionClient | typeof prisma;

function toMediaAsset(media: any): SharedMediaAsset {
  return {
    id: media.id,
    tenantId: media.tenantId ?? null,
    uploadedById: media.uploadedById ?? null,
    entityType: media.entityType,
    entityId: media.entityId ?? null,
    status: media.status,
    assetId: media.assetId ?? null,
    publicId: media.publicId ?? null,
    secureUrl: media.secureUrl ?? null,
    format: media.format ?? null,
    bytes: media.bytes ?? null,
    width: media.width ?? null,
    height: media.height ?? null,
    originalFilename: media.originalFilename ?? null,
    resourceType: media.resourceType,
    attachedAt: media.attachedAt?.toISOString() ?? null,
    expiresAt: media.expiresAt?.toISOString() ?? null,
    deletedAt: media.deletedAt?.toISOString() ?? null,
    deleteError: media.deleteError ?? null,
    createdAt: media.createdAt.toISOString(),
    updatedAt: media.updatedAt.toISOString(),
  };
}

function getEntityFolder(entityType: MediaEntityType) {
  if (entityType === "PRODUCT") return "products";
  if (entityType === "TENANT_LOGO") return "tenant-logos";
  return "users";
}

function getTenantFolder(tenantId: string | null) {
  return tenantId ? `tenant-${tenantId}` : "global";
}

function getExpectedUploadParams(media: {
  id: string;
  entityType: MediaEntityType;
  tenantId: string | null;
}) {
  const nodeEnv = getEnv().NODE_ENV;
  const folder = `${APP_FOLDER}/${nodeEnv}/${getTenantFolder(media.tenantId)}/${getEntityFolder(media.entityType)}`;
  const tags = [
    `app:${APP_FOLDER}`,
    `env:${nodeEnv}`,
    `entity:${media.entityType.toLowerCase()}`,
    `tenant:${media.tenantId ?? "global"}`,
    `upload:${media.id}`,
  ];
  const context = [
    `mediaUploadId=${media.id}`,
    `entityType=${media.entityType.toLowerCase()}`,
    `tenantScope=${media.tenantId ?? "global"}`,
  ].join("|");

  return { folder, tags, context };
}

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.map(String).filter(Boolean);
  }

  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function parseContext(context: unknown): Record<string, string> {
  if (!context) {
    return {};
  }

  if (typeof context === "string") {
    return context.split("|").reduce<Record<string, string>>((acc, pair) => {
      const [rawKey, ...rawValue] = pair.split("=");
      if (!rawKey) return acc;
      acc[rawKey] = rawValue.join("=");
      return acc;
    }, {});
  }

  if (typeof context === "object") {
    return Object.entries(context as Record<string, unknown>).reduce<
      Record<string, string>
    >((acc, [key, value]) => {
      if (typeof value === "string" && value.length > 0) {
        acc[key] = value;
      }
      return acc;
    }, {});
  }

  return {};
}

function hasAnyPermission(context: AuthContext, permissions: string[]) {
  return (
    context.isSuperAdmin ||
    permissions.some((permission) => context.permissions.includes(permission))
  );
}

function assertMediaPermission(
  context: AuthContext,
  entityType: MediaEntityType,
) {
  const permissionMap: Record<MediaEntityType, string[]> = {
    PRODUCT: ["products.create", "products.update"],
    USER: ["users.create", "users.update"],
    TENANT_LOGO: ["outlets.manage"],
  };

  const permissions = permissionMap[entityType];

  if (!hasAnyPermission(context, permissions)) {
    throw new AppError(
      "MEDIA_PERMISSION_DENIED",
      "Insufficient permissions for media upload.",
      403,
    );
  }
}

function resolvePrepareTenantId(
  context: AuthContext,
  entityType: MediaEntityType,
  targetTenantId?: string | null,
): string | null {
  if (entityType === "PRODUCT" || entityType === "TENANT_LOGO") {
    const tenantId = context.tenantId ?? targetTenantId;
    if (!tenantId) {
      throw new AppError(
        "TENANT_CONTEXT_REQUIRED",
        `Tenant context required for ${entityType === "PRODUCT" ? "product" : "tenant logo"} images.`,
        400,
      );
    }

    return tenantId;
  }

  return context.isSuperAdmin ? null : context.tenantId;
}

function assertMediaContextAccess(
  media: { entityType: MediaEntityType; uploadedById: string | null },
  context: AuthContext,
) {
  assertMediaPermission(context, media.entityType);

  if (
    !context.isSuperAdmin &&
    media.uploadedById &&
    media.uploadedById !== context.userId
  ) {
    throw new AppError(
      "MEDIA_ACCESS_DENIED",
      "You cannot manage uploads created by another user.",
      403,
    );
  }
}

function assertAttachTenantAllowed(
  mediaTenantId: string | null,
  targetTenantId: string | null,
  entityType: MediaEntityType,
) {
  if (entityType === "PRODUCT" || entityType === "TENANT_LOGO") {
    if (!targetTenantId || mediaTenantId !== targetTenantId) {
      throw new AppError(
        "MEDIA_TENANT_MISMATCH",
        `Upload tenant does not match the target ${entityType === "PRODUCT" ? "product" : "tenant"}.`,
        400,
      );
    }

    return;
  }

  if (mediaTenantId && targetTenantId && mediaTenantId !== targetTenantId) {
    throw new AppError(
      "MEDIA_TENANT_MISMATCH",
      "Upload tenant does not match the target user.",
      400,
    );
  }
}

async function destroyCloudinaryAsset(publicId: string) {
  const cloudinary = getCloudinary();
  const result = await cloudinary.uploader.destroy(publicId, {
    invalidate: true,
    resource_type: "image",
  });

  const normalized =
    typeof result.result === "string" ? result.result : "unknown";
  const wasDeleted = normalized === "ok" || normalized === "not found";

  return {
    wasDeleted,
    message: normalized,
  };
}

async function markMediaDeleted(mediaId: string, errorMessage?: string | null) {
  return prisma.mediaAsset.update({
    where: { id: mediaId },
    data: errorMessage
      ? {
          status: "DELETE_FAILED",
          deleteError: errorMessage,
        }
      : {
          status: "DELETED",
          deletedAt: new Date(),
          deleteError: null,
        },
  });
}

async function attemptDeleteMedia(mediaId: string) {
  const media = await prisma.mediaAsset.findUnique({
    where: { id: mediaId },
  });

  if (!media) {
    return null;
  }

  if (!media.publicId) {
    return markMediaDeleted(mediaId, null);
  }

  try {
    const result = await destroyCloudinaryAsset(media.publicId);
    if (result.wasDeleted) {
      return markMediaDeleted(mediaId, null);
    }

    return markMediaDeleted(mediaId, result.message);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete media asset";
    logger.error("Cloudinary delete failed", { mediaId, error });
    return markMediaDeleted(mediaId, message);
  }
}

export const mediaService = {
  async prepareUpload(
    input: PrepareMediaUploadRequest,
    context: AuthContext,
  ): Promise<PreparedMediaUpload> {
    assertMediaPermission(context, input.entityType);
    getCloudinaryEnv();
    await this.runOpportunisticCleanup();

    const tenantId = resolvePrepareTenantId(context, input.entityType, input.targetTenantId);
    const media = await prisma.mediaAsset.create({
      data: {
        tenantId,
        uploadedById: context.userId,
        entityType: input.entityType,
        status: "PENDING",
        expiresAt: new Date(Date.now() + PENDING_UPLOAD_TTL_MS),
      },
    });

    const prepared = getExpectedUploadParams({
      id: media.id,
      entityType: media.entityType,
      tenantId: media.tenantId,
    });

    return {
      uploadId: media.id,
      entityType: media.entityType,
      ...prepared,
    };
  },

  async signUpload(paramsToSign: Record<string, any>, context: AuthContext) {
    const cloudinaryEnv = getCloudinaryEnv();
    const contextValues = parseContext(paramsToSign.context);
    const uploadId = contextValues.mediaUploadId;

    if (!uploadId) {
      throw new AppError(
        "MEDIA_UPLOAD_ID_MISSING",
        "Upload context is missing the media upload ID.",
        400,
      );
    }

    const media = await prisma.mediaAsset.findUnique({
      where: { id: uploadId },
    });

    if (!media) {
      throw new AppError("MEDIA_NOT_FOUND", "Media upload was not found.", 404);
    }

    assertMediaContextAccess(media, context);

    if (media.status !== "PENDING") {
      throw new AppError(
        "MEDIA_NOT_PENDING",
        "Only pending uploads can be signed.",
        409,
      );
    }

    if (media.expiresAt && media.expiresAt.getTime() < Date.now()) {
      throw new AppError(
        "MEDIA_UPLOAD_EXPIRED",
        "This upload intent has expired. Please try again.",
        409,
      );
    }

    const expected = getExpectedUploadParams({
      id: media.id,
      entityType: media.entityType,
      tenantId: media.tenantId,
    });

    if (
      paramsToSign.upload_preset !==
      cloudinaryEnv.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    ) {
      throw new AppError(
        "INVALID_UPLOAD_PRESET",
        "Invalid upload preset.",
        400,
      );
    }

    if (paramsToSign.folder !== expected.folder) {
      throw new AppError(
        "INVALID_UPLOAD_FOLDER",
        "Upload folder does not match the server-issued intent.",
        400,
      );
    }

    const incomingTags = normalizeTags(paramsToSign.tags);
    if (incomingTags.join(",") !== expected.tags.join(",")) {
      throw new AppError(
        "INVALID_UPLOAD_TAGS",
        "Upload tags do not match the server-issued intent.",
        400,
      );
    }

    const incomingContext = parseContext(paramsToSign.context);
    const expectedContext = parseContext(expected.context);

    if (
      incomingContext.mediaUploadId !== expectedContext.mediaUploadId ||
      incomingContext.entityType !== expectedContext.entityType ||
      incomingContext.tenantScope !== expectedContext.tenantScope
    ) {
      throw new AppError(
        "INVALID_UPLOAD_CONTEXT",
        "Upload context does not match the server-issued intent.",
        400,
      );
    }

    return {
      signature: getCloudinary().utils.api_sign_request(
        paramsToSign,
        cloudinaryEnv.CLOUDINARY_API_SECRET,
      ),
    };
  },

  async completeUpload(
    id: string,
    input: CompleteMediaUploadRequest,
    context: AuthContext,
  ): Promise<SharedMediaAsset> {
    await this.runOpportunisticCleanup();

    const media = await prisma.mediaAsset.findUnique({
      where: { id },
    });

    if (!media) {
      throw new AppError("MEDIA_NOT_FOUND", "Media upload was not found.", 404);
    }

    assertMediaContextAccess(media, context);

    if (media.status !== "PENDING") {
      if (media.status === "ATTACHED" && media.assetId === input.assetId) {
        return toMediaAsset(media);
      }

      throw new AppError(
        "MEDIA_NOT_PENDING",
        "Only pending uploads can be completed.",
        409,
      );
    }

    const expected = getExpectedUploadParams({
      id: media.id,
      entityType: media.entityType,
      tenantId: media.tenantId,
    });

    if (!input.publicId.startsWith(`${expected.folder}/`)) {
      throw new AppError(
        "INVALID_PUBLIC_ID",
        "Uploaded asset path does not match the issued intent.",
        400,
      );
    }

    const updated = await prisma.mediaAsset.update({
      where: { id },
      data: {
        assetId: input.assetId,
        publicId: input.publicId,
        secureUrl: input.secureUrl,
        format: input.format,
        bytes: input.bytes,
        width: input.width,
        height: input.height,
        originalFilename: input.originalFilename,
        resourceType: input.resourceType ?? "image",
        expiresAt: new Date(Date.now() + PENDING_UPLOAD_TTL_MS),
        deleteError: null,
      },
    });

    return toMediaAsset(updated);
  },

  async cancelPendingUpload(
    id: string,
    context: AuthContext,
  ): Promise<SharedMediaAsset> {
    const media = await prisma.mediaAsset.findUnique({
      where: { id },
    });

    if (!media) {
      throw new AppError("MEDIA_NOT_FOUND", "Media upload was not found.", 404);
    }

    assertMediaContextAccess(media, context);

    if (media.status !== "PENDING") {
      throw new AppError(
        "MEDIA_NOT_PENDING",
        "Only pending uploads can be deleted.",
        409,
      );
    }

    const deleted = await attemptDeleteMedia(id);
    if (!deleted) {
      throw new AppError("MEDIA_NOT_FOUND", "Media upload was not found.", 404);
    }

    return toMediaAsset(deleted);
  },

  async attachUploadedMedia(
    id: string,
    input: AttachMediaUploadRequest,
    context: AuthContext,
  ): Promise<SharedMediaAsset> {
    assertMediaPermission(context, input.entityType);
    await this.runOpportunisticCleanup();

    const deleteIds: string[] = [];

    const media = await prisma.$transaction(async (tx) => {
      const attached = await this.attachPendingUpload({
        tx,
        mediaId: id,
        entityType: input.entityType,
        entityId: input.entityId,
        targetTenantId: input.targetTenantId ?? null,
        expectedUploadedById: context.userId,
      });

      deleteIds.push(...attached.previousDeleteIds);
      await this.updateEntityImageField({
        tx,
        entityType: input.entityType,
        entityId: input.entityId,
        targetTenantId: input.targetTenantId ?? null,
        imageUrl: attached.media.secureUrl!,
      });

      return attached.media;
    });

    await this.deleteManagedMediaByIds(deleteIds);
    return toMediaAsset(media);
  },

  async attachPendingUpload({
    tx,
    mediaId,
    entityType,
    entityId,
    targetTenantId,
    expectedUploadedById,
  }: {
    tx: DbClient;
    mediaId: string;
    entityType: MediaEntityType;
    entityId: string;
    targetTenantId: string | null;
    expectedUploadedById?: string;
  }) {
    const media = await tx.mediaAsset.findUnique({
      where: { id: mediaId },
    });

    if (!media) {
      throw new AppError("MEDIA_NOT_FOUND", "Media upload was not found.", 404);
    }

    if (media.entityType !== entityType) {
      throw new AppError(
        "MEDIA_ENTITY_MISMATCH",
        "Upload cannot be attached to this entity type.",
        400,
      );
    }

    if (media.status === "ATTACHED" && media.entityId === entityId) {
      return {
        media,
        previousDeleteIds: [] as string[],
      };
    }

    if (media.status !== "PENDING") {
      throw new AppError(
        "MEDIA_NOT_PENDING",
        "Only pending uploads can be attached.",
        409,
      );
    }

    if (
      expectedUploadedById &&
      media.uploadedById &&
      media.uploadedById !== expectedUploadedById
    ) {
      throw new AppError(
        "MEDIA_ACCESS_DENIED",
        "This upload belongs to another user.",
        403,
      );
    }

    if (!media.assetId || !media.publicId || !media.secureUrl) {
      throw new AppError(
        "MEDIA_NOT_COMPLETED",
        "Upload finished state was not registered.",
        409,
      );
    }

    assertAttachTenantAllowed(media.tenantId, targetTenantId, entityType);

    const currentAttached = await tx.mediaAsset.findMany({
      where: {
        entityType,
        entityId,
        status: "ATTACHED",
        NOT: { id: media.id },
      },
      select: { id: true },
    });

    if (currentAttached.length > 0) {
      await tx.mediaAsset.updateMany({
        where: {
          id: { in: currentAttached.map((item) => item.id) },
        },
        data: {
          status: "DELETE_PENDING",
          deleteError: null,
        },
      });
    }

    const updated = await tx.mediaAsset.update({
      where: { id: media.id },
      data: {
        status: "ATTACHED",
        entityId,
        attachedAt: new Date(),
        expiresAt: null,
        deleteError: null,
      },
    });

    return {
      media: updated,
      previousDeleteIds: currentAttached.map((item) => item.id),
    };
  },

  async applyEntityImageChange({
    tx,
    entityType,
    entityId,
    targetTenantId,
    uploadId,
    remove,
    legacyUrl,
    expectedUploadedById,
  }: {
    tx: DbClient;
    entityType: MediaEntityType;
    entityId: string;
    targetTenantId: string | null;
    uploadId?: string;
    remove?: boolean;
    legacyUrl?: string | null;
    expectedUploadedById?: string;
  }) {
    const deleteIds: string[] = [];

    if (uploadId) {
      const attached = await this.attachPendingUpload({
        tx,
        mediaId: uploadId,
        entityType,
        entityId,
        targetTenantId,
        expectedUploadedById,
      });

      deleteIds.push(...attached.previousDeleteIds);
      await this.updateEntityImageField({
        tx,
        entityType,
        entityId,
        targetTenantId,
        imageUrl: attached.media.secureUrl!,
      });

      return {
        imageUrl: attached.media.secureUrl,
        deleteMediaIds: deleteIds,
      };
    }

    if (remove || legacyUrl !== undefined) {
      const attachedMedia = await tx.mediaAsset.findMany({
        where: {
          entityType,
          entityId,
          status: "ATTACHED",
        },
        select: { id: true },
      });

      if (attachedMedia.length > 0) {
        deleteIds.push(...attachedMedia.map((item) => item.id));
        await tx.mediaAsset.updateMany({
          where: {
            id: { in: deleteIds },
          },
          data: {
            status: "DELETE_PENDING",
            deleteError: null,
          },
        });
      }

      const nextImageUrl = remove ? null : (legacyUrl ?? null);
      await this.updateEntityImageField({
        tx,
        entityType,
        entityId,
        targetTenantId,
        imageUrl: nextImageUrl,
      });

      return {
        imageUrl: nextImageUrl,
        deleteMediaIds: deleteIds,
      };
    }

    return {
      imageUrl: undefined,
      deleteMediaIds: deleteIds,
    };
  },

  async updateEntityImageField({
    tx,
    entityType,
    entityId,
    targetTenantId,
    imageUrl,
  }: {
    tx: DbClient;
    entityType: MediaEntityType;
    entityId: string;
    targetTenantId: string | null;
    imageUrl: string | null;
  }) {
    if (entityType === "PRODUCT") {
      if (!targetTenantId) {
        throw new AppError(
          "TENANT_CONTEXT_REQUIRED",
          "Tenant context required for product image updates.",
          400,
        );
      }

      await tx.product.update({
        where: {
          id: entityId,
          tenantId: targetTenantId,
        },
        data: {
          image: imageUrl,
        },
      });

      return;
    }

    if (entityType === "TENANT_LOGO") {
      await tx.tenantSettings.update({
        where: { id: entityId },
        data: {
          receiptLogoUrl: imageUrl,
        },
      });

      return;
    }

    await tx.userProfile.update({
      where: { id: entityId },
      data: {
        avatar: imageUrl,
      },
    });
  },

  async deleteManagedMediaByIds(mediaIds: string[]) {
    for (const mediaId of mediaIds) {
      await attemptDeleteMedia(mediaId);
    }
  },

  async runOpportunisticCleanup(
    limit = DEFAULT_CLEANUP_LIMIT,
  ): Promise<CleanupMediaResponse> {
    const [expiredPending, retryDeletes] = await Promise.all([
      prisma.mediaAsset.findMany({
        where: {
          status: "PENDING",
          expiresAt: {
            lt: new Date(),
          },
        },
        orderBy: {
          expiresAt: "asc",
        },
        take: limit,
        select: { id: true },
      }),
      prisma.mediaAsset.findMany({
        where: {
          status: "DELETE_FAILED",
        },
        orderBy: {
          updatedAt: "asc",
        },
        take: limit,
        select: { id: true },
      }),
    ]);

    for (const media of expiredPending) {
      await attemptDeleteMedia(media.id);
    }

    for (const media of retryDeletes) {
      await attemptDeleteMedia(media.id);
    }

    return {
      expiredPendingCount: expiredPending.length,
      retriedDeleteCount: retryDeletes.length,
    };
  },
};
