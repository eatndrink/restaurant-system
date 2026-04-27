"use client";

import { useEffect } from "react";

import { toast } from "@/lib/client/toast";

function notifyUpdateAvailable(waiting: ServiceWorker) {
  toast.info("New version available", "Refresh to load the latest update.");

  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      window.location.reload();
    },
    { once: true },
  );

  setTimeout(() => {
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, 500);
}

export function useServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    let cancelled = false;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (cancelled) {
          return;
        }

        if (registration.waiting) {
          notifyUpdateAvailable(registration.waiting);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;

          if (!installing) {
            return;
          }

          installing.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              notifyUpdateAvailable(installing);
            }
          });
        });
      })
      .catch(() => {
        // Non-blocking: install UX still works without SW.
      });

    return () => {
      cancelled = true;
    };
  }, []);
}
