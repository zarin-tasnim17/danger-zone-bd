"use client";

import React from "react";
import { ChevronRight, ListFilter, Shield, ShieldAlert } from "lucide-react";

interface MapTelemetryHudProps {
  isBn: boolean;
  desktopSidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedSeverity: string;
  onToggleCritical: () => void;
  onResetFilters: () => void;
  criticalCount: number;
  activeCount: number;
  safeCount: number;
}

export default function MapTelemetryHud({
  isBn,
  desktopSidebarOpen,
  onToggleSidebar,
  selectedSeverity,
  onToggleCritical,
  onResetFilters,
  criticalCount,
  activeCount,
  safeCount,
}: MapTelemetryHudProps) {
  const isCriticalActive =
    selectedSeverity === "HIGH" || selectedSeverity === "critical";

  return (
    <div
      className={`hidden md:flex fixed top-[74px] z-[1050] items-center gap-2 pointer-events-none transition-all duration-200 ${
        desktopSidebarOpen
          ? "left-[396px] lg:left-[416px]"
          : "left-4"
      }`}
    >
      {/* Collapsed Drawer Expand Pill (shown when drawer is minimized) */}
      {!desktopSidebarOpen && (
        <button
          type="button"
          onClick={onToggleSidebar}
          className="pointer-events-auto h-9 px-3.5 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] text-zinc-950 dark:text-zinc-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 inline-flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer leading-normal"
          title={isBn ? "ফিড দেখুন" : "Expand Threat Feed"}
        >
          <ListFilter className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" />
          <span>{isBn ? "বিপদ ফিড" : "Threat Feed"}</span>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
        </button>
      )}

      {/* Unified 3-Metric Situational Telemetry Pill */}
      <div className="pointer-events-auto flex items-center bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-full px-1.5 py-1 shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10]">
        <button
          type="button"
          onClick={onToggleCritical}
          className={`h-7 px-2.5 rounded-full inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
            isCriticalActive
              ? "bg-[var(--safety-critical-tint)] text-[var(--safety-critical-ink)] ring-1 ring-[var(--safety-critical-ring)] font-semibold"
              : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          }`}
          title={
            isBn
              ? "উচ্চ ঝুঁকি ফিল্টার করুন"
              : "Filter High Severity Threats"
          }
        >
          <span className="w-2 h-2 rounded-full bg-[var(--safety-critical)] shrink-0" />
          <span className="font-mono font-semibold tabular-nums">
            {criticalCount}
          </span>
          <span className="hidden lg:inline font-medium text-[var(--safety-critical-ink)]">
            {isBn ? "উচ্চ ঝুঁকি" : "Critical"}
          </span>
        </button>

        <span className="w-px h-3.5 bg-zinc-200 dark:bg-zinc-700 mx-0.5" />

        <button
          type="button"
          onClick={onResetFilters}
          className="h-7 px-2.5 rounded-full inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title={isBn ? "সকল বিপদ দেখুন" : "View All Active Incidents"}
        >
          <ShieldAlert
            className="w-3.5 h-3.5 text-[var(--safety-advisory)] shrink-0"
            strokeWidth={1.75}
          />
          <span className="font-mono font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
            {activeCount}
          </span>
          <span className="hidden lg:inline font-medium text-zinc-600 dark:text-zinc-400">
            {isBn ? "সক্রিয়" : "Active"}
          </span>
        </button>

        <span className="w-px h-3.5 bg-zinc-200 dark:bg-zinc-700 mx-0.5" />

        <div
          className="h-7 px-2.5 inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-200"
          title={
            isBn
              ? "যাচাইকৃত নিরাপদ আশ্রয়স্থল"
              : "Verified Safe Havens in Bangladesh"
          }
        >
          <Shield
            className="w-3.5 h-3.5 text-[var(--safety-safe)] shrink-0"
            strokeWidth={1.75}
          />
          <span className="font-mono font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
            {safeCount}
          </span>
          <span className="hidden lg:inline font-medium text-[var(--safety-safe-ink)]">
            {isBn ? "আশ্রয়" : "Havens"}
          </span>
        </div>
      </div>
    </div>
  );
}
