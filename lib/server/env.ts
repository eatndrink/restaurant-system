import { z } from "zod";

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // JWT
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters for security"),

  // Optional - Node Environment
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  // Socket.IO — optional, real-time features disabled when absent
  SOCKET_INTERNAL_SECRET: z.string().optional(),
  SOCKET_SERVER_INTERNAL_URL: z.string().optional(),
});

const cloudinaryEnvSchema = z.object({
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z
    .string()
    .min(1, "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is required"),
  NEXT_PUBLIC_CLOUDINARY_API_KEY: z
    .string()
    .min(1, "NEXT_PUBLIC_CLOUDINARY_API_KEY is required"),
  NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z
    .string()
    .min(1, "NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
});

function formatIssues(error: z.ZodError) {
  return error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
}

// During `next build` Next.js loads server modules to collect page data.
// We must NOT validate (or crash) at that point — env is only required at runtime.
function isBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

let envCache: Env | null = null;

export function getEnv(): Env {
  if (envCache) return envCache;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Environment validation failed:\n${formatIssues(parsed.error)}\n\n` +
        `💡 Check your environment variables and ensure all required values are set.`,
    );
  }

  if (!parsed.data.SOCKET_INTERNAL_SECRET) {
    console.warn(
      "⚠️  SOCKET_INTERNAL_SECRET not set — real-time socket events will be disabled",
    );
  }

  envCache = parsed.data;
  return envCache;
}

/**
 * Eagerly validates env. Safe to call at server startup. No-op during `next build`.
 * Throws on failure — let Next.js surface the error rather than `process.exit`.
 */
export function validateEnv(): Env | null {
  if (isBuildPhase()) return null;
  return getEnv();
}

let cloudinaryEnvCache: CloudinaryEnv | null = null;

export function getCloudinaryEnv() {
  if (cloudinaryEnvCache) {
    return cloudinaryEnvCache;
  }

  const parsed = cloudinaryEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Cloudinary environment validation failed:\n${formatIssues(parsed.error)}`,
    );
  }

  cloudinaryEnvCache = parsed.data;
  return cloudinaryEnvCache;
}

export type Env = z.infer<typeof envSchema>;
export type CloudinaryEnv = z.infer<typeof cloudinaryEnvSchema>;
