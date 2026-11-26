// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useHaptics } from "../useHaptics";
import { usePwaAndNotifications } from "../usePwaAndNotifications";

describe("useHaptics & usePwaAndNotifications", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("triggers differentiated navigator.vibrate patterns", () => {
    const vibrateMock = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", {
      value: vibrateMock,
      configurable: true,
    });

    const { result } = renderHook(() => useHaptics());

    act(() => {
      result.current.triggerHaptic("light");
      result.current.triggerHaptic("success");
      result.current.triggerHaptic("danger");
      result.current.triggerHaptic("celebrate");
    });

    expect(vibrateMock).toHaveBeenNthCalledWith(1, 25);
    expect(vibrateMock).toHaveBeenNthCalledWith(2, [30, 50, 40]);
    expect(vibrateMock).toHaveBeenNthCalledWith(3, [120, 60, 120, 60, 200]);
    expect(vibrateMock).toHaveBeenNthCalledWith(4, [40, 40, 80, 40, 120]);
  });

  it("registers service worker /sw.js and requests notification permission", async () => {
    const registerMock = vi.fn(async () => ({}));
    const showNotificationMock = vi.fn(async () => {});
    Object.defineProperty(navigator, "serviceWorker", {
      value: {
        register: registerMock,
        ready: Promise.resolve({ showNotification: showNotificationMock }),
      },
      configurable: true,
    });

    const requestPermissionMock = vi.fn(async () => "granted" as NotificationPermission);
    (window as unknown as { Notification: unknown }).Notification = {
      permission: "default",
      requestPermission: requestPermissionMock,
    };

    const { result } = renderHook(() => usePwaAndNotifications());
    expect(registerMock).toHaveBeenCalledWith("/sw.js");

    await act(async () => {
      const perm = await result.current.requestNotifications();
      expect(perm).toBe("granted");
    });

    expect(showNotificationMock).toHaveBeenCalledWith(
      "🦅 Jatayu Active Shield",
      expect.objectContaining({ icon: "/jatayu-logo.webp" })
    );
  });
});
