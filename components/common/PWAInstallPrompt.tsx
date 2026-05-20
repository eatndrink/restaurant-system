"use client";

import { Button } from "@heroui/button";

import {
    usePWAInstall,
    useServiceWorkerRegistration,
} from "@/lib/client/hooks/pwa";
import { useAuthStore } from "@/lib/client/stores/auth.store";

export function PWAInstallPrompt() {
    useServiceWorkerRegistration();

    const { tenantSettings } = useAuthStore();
    const { shouldShowBanner, canInstall, promptInstall, dismiss } =
        usePWAInstall();

    if (!tenantSettings?.enablePWAPrompt || !shouldShowBanner) {
        return null;
    }

    return (
        <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-xl border border-default-200 bg-content1/95 px-4 py-3 shadow-lg backdrop-blur-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-foreground">Install App</p>
                    <p className="mt-1 text-xs text-foreground-600">
                        {canInstall
                            ? "Add to your home screen for a faster experience."
                            : "On iPhone/iPad: tap Share, then Add to Home Screen."}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {canInstall ? (
                        <Button
                            color="warning"
                            radius="lg"
                            size="sm"
                            onPress={() => {
                                void promptInstall();
                            }}
                        >
                            Install
                        </Button>
                    ) : null}
                    <Button radius="lg" size="sm" variant="light" onPress={dismiss}>
                        Later
                    </Button>
                </div>
            </div>
        </div>
    );
}
