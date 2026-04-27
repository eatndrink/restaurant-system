"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HeroUIProvider } from "@heroui/system";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '@heroui/toast'

import { AuthInitializer } from '@/components/auth/AuthInitializer'
import { PWAInstallPrompt } from '@/components/common/PWAInstallPrompt'

export interface ProvidersProps {
  children: React.ReactNode;
}

// Create a single QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
})

export function Providers({ children }: ProvidersProps) {
  const router = useRouter();

  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider navigate={router.push}>
        <NextThemesProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          themes={["light", "dark"]}
        >
          <ToastProvider
            maxVisibleToasts={3}
            placement="bottom-right"
            toastOffset={16}
          />
          <PWAInstallPrompt />
          <AuthInitializer>
            {children}
          </AuthInitializer>
        </NextThemesProvider>
      </HeroUIProvider>
    </QueryClientProvider>
  );
}
