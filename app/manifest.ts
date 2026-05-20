import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "POS",
    short_name: "POS",
    description:
      "Point of Sale — manage orders, tables, and operations.",
    start_url: "/",
    display: "standalone",
    background_color: process.env.NEXT_PUBLIC_PWA_THEME_COLOR || "#000000",
    theme_color: process.env.NEXT_PUBLIC_PWA_THEME_COLOR || "#000000",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/android/icon-48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icons/android/icon-72.png",
        sizes: "72x72",
        type: "image/png",
      },
      {
        src: "/icons/android/icon-96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icons/android/icon-144.png",
        sizes: "144x144",
        type: "image/png",
      },
      {
        src: "/icons/android/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/android/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/android/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/android/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
