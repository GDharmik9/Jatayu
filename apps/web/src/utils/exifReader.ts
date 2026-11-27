export interface ExifMetadata {
  latitude?: number;
  longitude?: number;
  capturedAt: string;
  hasExifGps: boolean;
}

function readUint16(view: DataView, offset: number, littleEndian: boolean): number {
  return view.getUint16(offset, littleEndian);
}

function readUint32(view: DataView, offset: number, littleEndian: boolean): number {
  return view.getUint32(offset, littleEndian);
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number {
  const num = readUint32(view, offset, littleEndian);
  const den = readUint32(view, offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

function dmsToDecimal(
  view: DataView,
  valueOffset: number,
  littleEndian: boolean,
  ref: string
): number {
  const deg = readRational(view, valueOffset, littleEndian);
  const min = readRational(view, valueOffset + 8, littleEndian);
  const sec = readRational(view, valueOffset + 16, littleEndian);
  const decimal = deg + min / 60 + sec / 3600;
  return ref === "S" || ref === "W" ? -decimal : decimal;
}

function readAscii(view: DataView, offset: number, count: number): string {
  let out = "";
  for (let i = 0; i < count - 1 && offset + i < view.byteLength; i++) {
    const ch = view.getUint8(offset + i);
    if (ch === 0) break;
    out += String.fromCharCode(ch);
  }
  return out.trim();
}

/**
 * Extract GPS latitude/longitude and DateTimeOriginal from a JPEG EXIF APP1 segment.
 * Falls back safely to file.lastModified when no EXIF metadata is present.
 */
export async function extractExifMetadata(file: File): Promise<ExifMetadata> {
  const fallbackTimestamp = new Date(
    file.lastModified || Date.now()
  ).toISOString();

  try {
    const buffer = await file.slice(0, 131072).arrayBuffer();
    const view = new DataView(buffer);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return { capturedAt: fallbackTimestamp, hasExifGps: false };
    }

    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        if (
          offset + 10 < view.byteLength &&
          view.getUint32(offset + 2, false) === 0x45786966
        ) {
          const tiffStart = offset + 8;
          const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
          const firstIfdOffset = readUint32(view, tiffStart + 4, littleEndian);
          const ifd0 = tiffStart + firstIfdOffset;
          const entries = readUint16(view, ifd0, littleEndian);

          let gpsIfdPointer: number | null = null;
          let exifIfdPointer: number | null = null;

          for (let i = 0; i < entries; i++) {
            const entry = ifd0 + 2 + i * 12;
            if (entry + 12 > view.byteLength) break;
            const tag = readUint16(view, entry, littleEndian);
            const valOffset = readUint32(view, entry + 8, littleEndian);
            if (tag === 0x8825) gpsIfdPointer = tiffStart + valOffset;
            if (tag === 0x8769) exifIfdPointer = tiffStart + valOffset;
          }

          let capturedAt = fallbackTimestamp;
          if (exifIfdPointer && exifIfdPointer + 2 < view.byteLength) {
            const exifEntries = readUint16(view, exifIfdPointer, littleEndian);
            for (let i = 0; i < exifEntries; i++) {
              const entry = exifIfdPointer + 2 + i * 12;
              if (entry + 12 > view.byteLength) break;
              const tag = readUint16(view, entry, littleEndian);
              const count = readUint32(view, entry + 4, littleEndian);
              const valOffset = tiffStart + readUint32(view, entry + 8, littleEndian);
              if (tag === 0x9003 && count >= 10 && valOffset + count <= view.byteLength) {
                const raw = readAscii(view, valOffset, count);
                if (raw) capturedAt = raw;
              }
            }
          }

          if (gpsIfdPointer && gpsIfdPointer + 2 < view.byteLength) {
            const gpsEntries = readUint16(view, gpsIfdPointer, littleEndian);
            let latRef = "N";
            let lonRef = "E";
            let latOffset: number | null = null;
            let lonOffset: number | null = null;

            for (let i = 0; i < gpsEntries; i++) {
              const entry = gpsIfdPointer + 2 + i * 12;
              if (entry + 12 > view.byteLength) break;
              const tag = readUint16(view, entry, littleEndian);
              if (tag === 0x0001) {
                latRef = String.fromCharCode(view.getUint8(entry + 8));
              } else if (tag === 0x0003) {
                lonRef = String.fromCharCode(view.getUint8(entry + 8));
              } else if (tag === 0x0002) {
                latOffset = tiffStart + readUint32(view, entry + 8, littleEndian);
              } else if (tag === 0x0004) {
                lonOffset = tiffStart + readUint32(view, entry + 8, littleEndian);
              }
            }

            if (
              latOffset !== null &&
              lonOffset !== null &&
              latOffset + 24 <= view.byteLength &&
              lonOffset + 24 <= view.byteLength
            ) {
              return {
                latitude: Number(
                  dmsToDecimal(view, latOffset, littleEndian, latRef).toFixed(6)
                ),
                longitude: Number(
                  dmsToDecimal(view, lonOffset, littleEndian, lonRef).toFixed(6)
                ),
                capturedAt,
                hasExifGps: true,
              };
            }
          }

          return { capturedAt, hasExifGps: false };
        }
        break;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        const size = view.getUint16(offset, false);
        offset += size;
      }
    }
  } catch {
    // Safe fallback when EXIF parsing fails
  }

  return { capturedAt: fallbackTimestamp, hasExifGps: false };
}
