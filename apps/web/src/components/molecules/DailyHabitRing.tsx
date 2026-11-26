"use client";

import { Flame, Bell, Download, ShieldCheck } from "lucide-react";
import { usePwaAndNotifications } from "@/hooks/usePwaAndNotifications";
import { useHaptics } from "@/hooks/useHaptics";

interface DailyHabitRingProps {
  score: number; // 0 to 100
  streakDays: number;
  completedTasksCount: number;
  totalTasksCount: number;
}

export function DailyHabitRing({
  score,
  streakDays,
  completedTasksCount,
  totalTasksCount,
}: DailyHabitRingProps) {
  const {
    isInstallable,
    installPwa,
    notificationPermission,
    requestNotifications,
  } = usePwaAndNotifications();
  const { triggerHaptic } = useHaptics();

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Circular Progress Ring */}
          <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-emerald-400 transition-all duration-700 ease-out"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <span className="absolute font-black text-lg text-emerald-400">
              {clampedScore}%
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-4 h-4 fill-amber-400" />
              <span>{streakDays} Day Winter Shield Streak</span>
            </div>
            <h3 className="text-base font-extrabold text-white mt-0.5">
              Today&apos;s Lung Protection Ring
            </h3>
            <p className="text-xs text-slate-300">
              {completedTasksCount} of {totalTasksCount} habits completed today
            </p>
          </div>
        </div>

        {/* Quick Permission / PWA CTAs */}
        <div className="flex flex-col gap-2 shrink-0">
          {isInstallable && (
            <button
              type="button"
              onClick={installPwa}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Install App
            </button>
          )}

          {notificationPermission !== "granted" && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                requestNotifications();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold text-xs transition cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              Enable Inversion Alerts
            </button>
          )}

          {notificationPermission === "granted" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 px-2 py-1 bg-emerald-950/60 rounded-md border border-emerald-800/40">
              <ShieldCheck className="w-3.5 h-3.5" />
              Live Alerts On
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default DailyHabitRing;
