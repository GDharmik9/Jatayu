"use client";

import { useCallback, useEffect, useState } from "react";

export type ExposureAdjustment =
  | "STANDARD"
  | "ARTERIAL_ROAD"
  | "CONSTRUCTION_ZONE";

export interface UserLocation {
  city: string;
  locality?: string;
  latitude: number;
  longitude: number;
  isGps: boolean;
  needsConfirmation?: boolean;
  exposureAdjustment?: ExposureAdjustment;
  stationName?: string;
}

export const USER_LOCATION_STORAGE_KEY = "jatayu_user_location";

// Sensible fallback baseline only if user denies GPS and has not selected a city
export const DEFAULT_FALLBACK_LOCATION: UserLocation = {
  city: "New Delhi",
  locality: "Connaught Place / Central",
  latitude: 28.6139,
  longitude: 77.209,
  isGps: false,
};

export function useUserLocation() {
  const [location, setLocation] = useState<UserLocation>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(USER_LOCATION_STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved) as UserLocation;
        } catch {
          // Ignore malformed storage
        }
      }
    }
    return DEFAULT_FALLBACK_LOCATION;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Save changes to localStorage and sync across hook instances
  const updateLocation = useCallback((newLoc: UserLocation) => {
    setLocation(newLoc);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        USER_LOCATION_STORAGE_KEY,
        JSON.stringify(newLoc)
      );
      window.dispatchEvent(
        new CustomEvent<UserLocation>("jatayu-location-changed", {
          detail: newLoc,
        })
      );
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<UserLocation>;
      if (custom.detail) setLocation(custom.detail);
    };
    window.addEventListener("jatayu-location-changed", handleSync);
    return () =>
      window.removeEventListener("jatayu-location-changed", handleSync);
  }, []);

  const requestGpsLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = (await res.json()) as {
            city?: string;
            locality?: string;
            principalSubdivision?: string;
          };

          const city = data.city || data.locality || "Current Location";
          const locality = data.principalSubdivision
            ? `${city}, ${data.principalSubdivision}`
            : city;

          updateLocation({
            city,
            locality,
            latitude,
            longitude,
            isGps: true,
          });
        } catch {
          updateLocation({
            city: "Detected Location",
            locality: `${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E`,
            latitude,
            longitude,
            isGps: true,
          });
        } finally {
          setLoading(false);
        }
      },
      async (geoErr) => {
        try {
          // Fallback to IP-based city detection if browser/OS GPS is blocked
          const ipRes = await fetch(
            "https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en"
          );
          if (ipRes.ok) {
            const ipData = (await ipRes.json()) as {
              city?: string;
              locality?: string;
              principalSubdivision?: string;
              latitude?: number;
              longitude?: number;
            };
            if (
              typeof ipData.latitude === "number" &&
              typeof ipData.longitude === "number"
            ) {
              const city =
                ipData.city || ipData.locality || "Detected Location";
              const locality = ipData.principalSubdivision
                ? `${city}, ${ipData.principalSubdivision}`
                : city;
              updateLocation({
                city,
                locality,
                latitude: ipData.latitude,
                longitude: ipData.longitude,
                isGps: false,
                needsConfirmation: true,
                exposureAdjustment: "STANDARD",
              });
              setLoading(false);
              return;
            }
          }
        } catch {
          // Fall through to explicit permission message
        }

        setLoading(false);
        switch (geoErr.code) {
          case geoErr.PERMISSION_DENIED:
            setError(
              "Location access denied. Please allow location in browser settings or select your city manually."
            );
            break;
          case geoErr.POSITION_UNAVAILABLE:
            setError("Location information is currently unavailable.");
            break;
          case geoErr.TIMEOUT:
            setError("Location request timed out.");
            break;
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, [updateLocation]);

  return {
    location,
    loading,
    error,
    requestGpsLocation,
    updateLocation,
  };
}
