import { v2 as cloudinary } from "cloudinary";

import { getCloudinaryEnv } from "@/lib/server/env";

let isConfigured = false;

export function getCloudinary() {
  if (!isConfigured) {
    const env = getCloudinaryEnv();

    cloudinary.config({
      cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    isConfigured = true;
  }

  return cloudinary;
}
