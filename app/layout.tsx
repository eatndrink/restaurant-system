import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";

import { Providers } from "./providers";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteConfig.name,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      {
        url: "/icons/android/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/android/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/icons/ios/apple-touch-icon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        url: "/icons/ios/apple-touch-icon-167.png",
        sizes: "167x167",
        type: "image/png",
      },
      {
        url: "/icons/ios/apple-touch-icon-152.png",
        sizes: "152x152",
        type: "image/png",
      },
      {
        url: "/icons/ios/apple-touch-icon-120.png",
        sizes: "120x120",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: process.env.NEXT_PUBLIC_PWA_THEME_COLOR || "#000000",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={clsx(
          "min-h-screen text-foreground bg-background font-sans antialiased",
        )}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
