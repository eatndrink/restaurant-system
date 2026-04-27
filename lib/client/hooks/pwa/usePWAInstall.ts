"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type NavigatorWithStandalone = Navigator & { standalone?: boolean };

const DISMISS_KEY = "pwa-install-dismissed-at";
const INSTALLED_KEY = "pwa-installed";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function readDismissedRecently(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const raw = window.localStorage.getItem(DISMISS_KEY);

  if (!raw) {
    return false;
  }

  const ts = Number(raw);

  if (Number.isNaN(ts)) {
    return false;
  }

  return Date.now() - ts <= DISMISS_TTL_MS;
}

function readInstalledFlag(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(INSTALLED_KEY) === "true";
}

export type InstallOutcome = "accepted" | "dismissed" | "unavailable";

export interface UsePWAInstallResult {
  /** Android/desktop browser is ready to show the native confirm dialog. */
  canInstall: boolean;
  /** App is currently running standalone OR was installed earlier on this browser. */
  isInstalled: boolean;
  /** Currently rendered inside a standalone PWA window (no browser chrome). */
  isStandalone: boolean;
  /** Platform is iOS — installs require Share -> Add to Home Screen. */
  isIOS: boolean;
  /** User dismissed the banner within the cool-down window. */
  isDismissed: boolean;
  /** Convenience: should the banner UI render right now? */
  shouldShowBanner: boolean;
  /** Trigger the native install confirm. Returns the outcome. */
  promptInstall: () => Promise<InstallOutcome>;
  /** Mark the banner dismissed for the cool-down window. */
  dismiss: () => void;
  /** Forget the dismissal cool-down (e.g. when user opens Settings -> Install). */
  resetDismissal: () => void;
}

export function usePWAInstall(): UsePWAInstallResult {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [installedFlag, setInstalledFlag] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const nav = window.navigator as NavigatorWithStandalone;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(nav.standalone);

    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsStandalone(standalone);
    setInstalledFlag(readInstalledFlag());
    setIsDismissed(readDismissedRecently());

    const handleBeforeInstallPrompt = (event: Event) => {
      // Browser only fires this when the app is installable.
      // Fact: NOT currently installed -> clear the stale flag if user uninstalled.
      event.preventDefault();
      window.localStorage.removeItem(INSTALLED_KEY);
      setInstalledFlag(false);
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      window.localStorage.setItem(INSTALLED_KEY, "true");
      window.localStorage.removeItem(DISMISS_KEY);
      setInstalledFlag(true);
      setIsDismissed(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismiss = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setIsDismissed(true);
  }, []);

  const resetDismissal = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(DISMISS_KEY);
    setIsDismissed(false);
  }, []);

  const promptInstall = useCallback(async (): Promise<InstallOutcome> => {
    if (!deferredPrompt) {
      return "unavailable";
    }

    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;

    setDeferredPrompt(null);

    if (choice.outcome === "accepted") {
      return "accepted";
    }

    dismiss();

    return "dismissed";
  }, [deferredPrompt, dismiss]);

  const isInstalled = isStandalone || installedFlag;
  const canInstall = Boolean(deferredPrompt);

  const shouldShowBanner = useMemo(() => {
    if (isInstalled || isDismissed) {
      return false;
    }

    return canInstall || isIOS;
  }, [canInstall, isDismissed, isInstalled, isIOS]);

  return {
    canInstall,
    isInstalled,
    isStandalone,
    isIOS,
    isDismissed,
    shouldShowBanner,
    promptInstall,
    dismiss,
    resetDismissal,
  };
}
