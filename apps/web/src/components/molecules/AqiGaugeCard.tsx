"use client";

interface AqiGaugeCardProps {
  city: string;
  aqi: number;
  pm25: number;
  sourceMode: "LIVE" | "FALLBACK";
}

export function AqiGaugeCard({
  city,
  aqi,
  pm25,
  sourceMode,
}: AqiGaugeCardProps) {
  const isSevere = aqi > 300;
  const isPoor = aqi > 150 && aqi <= 300;
  const aqiColor = isSevere
    ? "bg-red-600 text-white"
    : isPoor
      ? "bg-amber-500 text-white"
      : "bg-emerald-600 text-white";

  return (
    <div className={`rounded-xl p-4 ${aqiColor} flex flex-col justify-between`}>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-90">
        <span>Live AQI ({city})</span>
        <span>{sourceMode}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-3xl sm:text-4xl font-black">{aqi}</span>
        <span className="text-xs font-semibold opacity-90">
          PM2.5: {pm25} µg/m³
        </span>
      </div>
    </div>
  );
}
