import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RFC",
    short_name: "RFC",
    description:
      "Real Fast Food Cafe — order, track, and get exclusive offers.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFCA2E",
    theme_color: "#FFCA2E",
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
