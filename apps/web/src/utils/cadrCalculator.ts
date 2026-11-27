export interface RoomCadrResult {
  roomVolumeCuFt: number;
  requiredCadrCfm: number;
  crBoxesNeeded: number;
  estimatedPCDIYUnitsNeeded: number;
  diyCostRangeInr: { min: number; max: number };
  commercialHepaCostRangeInr: { min: number; max: number };
  costSavingsPct: number;
}

const STANDARD_CR_BOX_CFM = 400; // Rutgers MERV 13 benchmark: 358.56 NaCl / 416.60 ARD CFM
const PC_FAN_ARRAY_CFM = 260;

/**
 * Compute required CADR (CFM) and Corsi-Rosenthal DIY vs. commercial HEPA sizing.
 * Formula: Required_CADR (CFM) = (Room_Volume_cu_ft * Target_ACH) / 60
 */
export function calculateRoomCADR(
  lengthFt: number,
  widthFt: number,
  heightFt: number,
  targetACH: number = 5
): RoomCadrResult {
  const safeL = Math.max(1, lengthFt);
  const safeW = Math.max(1, widthFt);
  const safeH = Math.max(6, heightFt);
  const safeAch = Math.max(1, targetACH);

  const roomVolumeCuFt = Number((safeL * safeW * safeH).toFixed(1));
  const requiredCadrCfm = Number(((roomVolumeCuFt * safeAch) / 60).toFixed(1));

  const crBoxesNeeded = Math.max(
    1,
    Math.ceil(requiredCadrCfm / STANDARD_CR_BOX_CFM)
  );
  const estimatedPCDIYUnitsNeeded = Math.max(
    1,
    Math.ceil(requiredCadrCfm / PC_FAN_ARRAY_CFM)
  );

  const diyCostRangeInr = {
    min: crBoxesNeeded * 3200,
    max: crBoxesNeeded * 4200,
  };
  const commercialHepaCostRangeInr = {
    min: crBoxesNeeded * 14000,
    max: crBoxesNeeded * 24000,
  };

  const diyMid = (diyCostRangeInr.min + diyCostRangeInr.max) / 2;
  const hepaMid =
    (commercialHepaCostRangeInr.min + commercialHepaCostRangeInr.max) / 2;
  const costSavingsPct = Math.round((1 - diyMid / hepaMid) * 100);

  return {
    roomVolumeCuFt,
    requiredCadrCfm,
    crBoxesNeeded,
    estimatedPCDIYUnitsNeeded,
    diyCostRangeInr,
    commercialHepaCostRangeInr,
    costSavingsPct,
  };
}
