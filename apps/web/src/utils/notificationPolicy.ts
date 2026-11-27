export interface NotificationPolicyResult {
  shouldSendImmediately: boolean;
  isQuietHours: boolean;
  deliverySummary: string;
}

/**
 * Enforce Do-Not-Disturb Quiet Hours (22:00 – 06:30) for inversion alerts,
 * batching overnight warnings into a single 07:00 AM briefing.
 */
export function evaluateInversionNotificationPolicy(
  hourOfDay: number,
  notificationsGranted: boolean
): NotificationPolicyResult {
  const isQuietHours = hourOfDay >= 22.0 || hourOfDay < 6.5;

  if (!notificationsGranted) {
    return {
      shouldSendImmediately: false,
      isQuietHours,
      deliverySummary:
        "Push alerts disabled — displaying status cleanly in the in-app banner.",
    };
  }

  if (isQuietHours) {
    return {
      shouldSendImmediately: false,
      isQuietHours: true,
      deliverySummary:
        "Quiet Hours active (10:00 PM – 6:30 AM): batched for the 7:00 AM morning briefing.",
    };
  }

  return {
    shouldSendImmediately: true,
    isQuietHours: false,
    deliverySummary: "Real-time inversion alert eligible for immediate delivery.",
  };
}
