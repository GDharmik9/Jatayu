import type { TelemetryContext } from "@jatayu/types";
import { PRESET_CITIES } from "./constants";
import { classifyInversionRisk, findPeakSafeWindow } from "./calculations";

async function fetchWithTimeout(url: string, ms = 3000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(id);
  }
}

export async function getTelemetryContext(
  cityName: string,
  lat?: number,
  lon?: number
): Promise<TelemetryContext> {
  const preset =
    PRESET_CITIES.find((c) => c.name.toLowerCase() === cityName.toLowerCase()) ||
    PRESET_CITIES[0];

  const targetLat = lat ?? preset.lat;
  const targetLon = lon ?? preset.lon;

  try {
    const [meteoRes, waqiRes] = await Promise.all([
      fetchWithTimeout(
        `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLon}&current=temperature_2m,wind_speed_10m&hourly=boundary_layer_height`
      ),
      fetchWithTimeout(
        `https://api.waqi.info/feed/geo:${targetLat};${targetLon}/?token=${
          process.env.WAQI_TOKEN || "demo"
        }`
      ),
    ]);

    const meteo = await meteoRes.json();
    const waqi = await waqiRes.json();

    const currentHour = new Date().getHours();
    const hourlyBlh: number[] = Array.isArray(meteo?.hourly?.boundary_layer_height)
      ? meteo.hourly.boundary_layer_height
      : [];
    const rawBlh = Number(hourlyBlh[currentHour]);
    const blh = Number.isFinite(rawBlh) ? Math.round(rawBlh) : 210;
    const rawWind = Number(meteo?.current?.wind_speed_10m);
    const windSpeedKmh = Number.isFinite(rawWind) ? rawWind : 4.2;
    const rawTemp = Number(meteo?.current?.temperature_2m);
    const temperatureC = Number.isFinite(rawTemp) ? rawTemp : 14.5;

    const rawAqi = Number(waqi?.data?.aqi);
    const hasLiveAqi =
      waqi?.status === "ok" && Number.isFinite(rawAqi) && rawAqi > 0;
    const aqi = hasLiveAqi ? rawAqi : preset.fallbackAqi;
    const rawPm25 = Number(waqi?.data?.iaqi?.pm25?.v);
    const pm25 =
      hasLiveAqi && Number.isFinite(rawPm25) ? rawPm25 : preset.fallbackPm25;
    const rawPm10 = Number(waqi?.data?.iaqi?.pm10?.v);
    const pm10 =
      hasLiveAqi && Number.isFinite(rawPm10) ? rawPm10 : preset.fallbackPm10;

    return {
      city: preset.name,
      lat: targetLat,
      lon: targetLon,
      timestamp: new Date().toISOString(),
      aqi,
      dominantPollutant: "PM2.5",
      pm25,
      pm10,
      windSpeedKmh,
      temperatureC,
      boundaryLayerHeightM: blh,
      inversionRisk: classifyInversionRisk(blh, windSpeedKmh),
      peakSafeWindow: findPeakSafeWindow(hourlyBlh),
      sourceMode: hasLiveAqi ? "LIVE" : "FALLBACK",
    };
  } catch {
    return {
      city: preset.name,
      lat: targetLat,
      lon: targetLon,
      timestamp: new Date().toISOString(),
      aqi: preset.fallbackAqi,
      dominantPollutant: "PM2.5",
      pm25: preset.fallbackPm25,
      pm10: preset.fallbackPm10,
      windSpeedKmh: 3.6,
      temperatureC: 13.0,
      boundaryLayerHeightM: 190,
      inversionRisk: "HIGH",
      peakSafeWindow: "13:00 - 15:30",
      sourceMode: "FALLBACK",
    };
  }
}
