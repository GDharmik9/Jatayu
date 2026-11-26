"use client";

import { useState, useEffect, useCallback } from "react";
import { useHaptics } from "./useHaptics";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function usePwaAndNotifications() {
  const { triggerHaptic } = useHaptics();
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission>("default");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("Service Worker registration failed:", err);
      });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const requestNotifications = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "denied" as NotificationPermission;
    }

    const perm = await Notification.requestPermission();
    setNotificationPermission(perm);

    if (perm === "granted") {
      triggerHaptic("success");
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification("🦅 Jatayu Active Shield", {
          body: "You'll receive alerts when safe thermal lift windows open or morning inversions spike.",
          icon: "/jatayu-logo.webp",
          vibrate: [100, 50, 100],
        } as NotificationOptions);
      }
    }
    return perm;
  }, [triggerHaptic]);

  const installPwa = useCallback(async () => {
    if (!installPrompt) return;
    triggerHaptic("light");
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      triggerHaptic("celebrate");
      setIsInstallable(false);
    }
    setInstallPrompt(null);
  }, [installPrompt, triggerHaptic]);

  return {
    isInstallable,
    installPwa,
    notificationPermission,
    requestNotifications,
  };
}
