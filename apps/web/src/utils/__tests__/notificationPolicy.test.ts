import { describe, expect, it } from "vitest";
import { evaluateInversionNotificationPolicy } from "../notificationPolicy";

describe("notificationPolicy", () => {
  it("batches alerts during Quiet Hours (22:00 - 06:30)", () => {
    const night = evaluateInversionNotificationPolicy(23.5, true);
    expect(night.isQuietHours).toBe(true);
    expect(night.shouldSendImmediately).toBe(false);

    const earlyMorning = evaluateInversionNotificationPolicy(5.0, true);
    expect(earlyMorning.isQuietHours).toBe(true);
    expect(earlyMorning.shouldSendImmediately).toBe(false);

    const daytime = evaluateInversionNotificationPolicy(10.0, true);
    expect(daytime.isQuietHours).toBe(false);
    expect(daytime.shouldSendImmediately).toBe(true);
  });

  it("degrades gracefully when notifications are not granted", () => {
    const denied = evaluateInversionNotificationPolicy(10.0, false);
    expect(denied.shouldSendImmediately).toBe(false);
    expect(denied.deliverySummary).toContain("in-app banner");
  });
});
