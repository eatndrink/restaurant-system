"use client";

import { useEffect } from 'react';
import { Spinner } from '@heroui/spinner';

import { useAuthStore } from '@/lib/client/stores';

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isInitialized) {
      // Async initialization - validates auth from httpOnly cookies
      initialize();
    }
  }, [initialize, isInitialized]);

  // Show loading while validating authentication
  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner variant='wave'/>
      </div>
    );
  }

  return <>{children}</>;
}
