"use client";

import type {
  HouseholdProfile,
  IaqHack,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { HackCard } from "@/components/molecules";
import { RoomVisionScanner } from "./RoomVisionScanner";

interface IndoorAuditSectionProps {
  iaqHacks: IaqHack[];
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  language: SupportedLanguage;
}

export function IndoorAuditSection({
  iaqHacks,
  telemetry,
  profile,
  language,
}: IndoorAuditSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        {iaqHacks.map((hack) => (
          <HackCard key={hack.id} hack={hack} />
        ))}
      </div>
      <RoomVisionScanner
        telemetry={telemetry}
        profile={profile}
        language={language}
      />
    </div>
  );
}
