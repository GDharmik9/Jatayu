"use client";

import type {
  HouseholdProfile,
  IaqHack,
  SupportedLanguage,
  TelemetryContext,
} from "@jatayu/types";
import { HackCard } from "@/components/molecules";
import { CRBoxSizerCard } from "@/components/indoor/CRBoxSizerCard";
import { KitchenShieldCard } from "@/components/indoor/KitchenShieldCard";
import { SurfaceHygieneCard } from "@/components/indoor/SurfaceHygieneCard";
import { VisionAuditCard } from "@/components/indoor/VisionAuditCard";
import { RoomVisionScanner } from "./RoomVisionScanner";

interface IndoorAuditSectionProps {
  iaqHacks: IaqHack[];
  telemetry: TelemetryContext;
  profile: HouseholdProfile;
  language: SupportedLanguage;
  wetMopCompleted?: boolean;
  onCompleteWetMop?: () => void;
}

export function IndoorAuditSection({
  iaqHacks,
  telemetry,
  profile,
  language,
  wetMopCompleted = false,
  onCompleteWetMop = () => {},
}: IndoorAuditSectionProps) {
  return (
    <div className="space-y-6">
      <KitchenShieldCard profile={profile} />
      <CRBoxSizerCard />
      <SurfaceHygieneCard
        completed={wetMopCompleted}
        onCompleteWetMop={onCompleteWetMop}
      />
      <VisionAuditCard />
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
