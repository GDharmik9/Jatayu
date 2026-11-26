export const STORAGE_KEYS = {
  PROFILE: "jatayu_profile_v1",
  LANGUAGE: "jatayu_lang_v1",
  COMPLETED_SWAPS: "jatayu_completed_swaps_v1",
} as const;

export function readStorageItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageItem(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function readStorageJson<T>(key: string): T | null {
  const raw = readStorageItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorageJson<T>(key: string, value: T): void {
  try {
    writeStorageItem(key, JSON.stringify(value));
  } catch {
    // Ignore serialization errors
  }
}

export function getStoredItem<T>(key: string, fallback: T): T {
  const parsed = readStorageJson<T>(key);
  return parsed !== null ? parsed : fallback;
}

export function setStoredItem<T>(key: string, value: T): void {
  writeStorageJson(key, value);
}
