"use client";

import React from "react";
import { useMapStore } from "@/store/useMapStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { geoTranslations } from "@/lib/translations";
import { AlertCircle, Crosshair, X } from "lucide-react";

export default function LocationAccuracyBanner() {
  const {
    userLocation,
    userAccuracy,
    userAccuracyTier,
    locationSource,
    isLowAccuracy,
    dismissedCalibrationBanner,
    setDismissedCalibrationBanner,
    openCalibrationModal,
  } = useMapStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  const shouldShow =
    userLocation &&
    locationSource !== "calibrated" &&
    !dismissedCalibrationBanner &&
    (isLowAccuracy ||
      userAccuracyTier === "LOW" ||
      userAccuracyTier === "VERY_LOW" ||
      userAccuracyTier === "EXTREMELY_POOR");

  if (!shouldShow) {
    return null;
  }

  const accuracyMeters =
    typeof userAccuracy === "number" &&
    Number.isFinite(userAccuracy) &&
    userAccuracy >= 0
      ? Math.round(userAccuracy)
      : 850;
  const tGeo = isBn ? geoTranslations.bn : geoTranslations.en;
  const tierLabel = userAccuracyTier
    ? tGeo.tiers[userAccuracyTier].replace("{acc}", accuracyMeters.toString())
    : `±${accuracyMeters}m`;

  return (
    <div className="fixed top-[168px] md:top-[122px] left-1/2 -translate-x-1/2 z-[410] w-[calc(100%-1.5rem)] max-w-md pointer-events-auto animate-in slide-in-from-top-3 duration-200">
      <div className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-2xl shadow-floating-day dark:shadow-floating-night ring-1 ring-amber-500/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-zinc-950 dark:text-zinc-50">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 leading-normal">
              {isBn
                ? `আইএসপি আনুমানিক অবস্থান: ${tierLabel}`
                : `Approximate ISP Location: ${tierLabel}`}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-normal mt-0.5 line-clamp-2">
              {tGeo.status.weakGps.replace("{acc}", accuracyMeters.toString())}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={openCalibrationModal}
            className="px-3 min-h-[34px] rounded-full bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{isBn ? "সঠিক করুন" : "Set Exact Spot"}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissedCalibrationBanner(true)}
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
            title={isBn ? "বন্ধ করুন" : "Dismiss"}
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
