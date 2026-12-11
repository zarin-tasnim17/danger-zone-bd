"use client";

import React from "react";
import { Button, Divider } from "antd";
import { ChevronLeft, ChevronRight, ListFilter, Shield, ShieldAlert } from "lucide-react";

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
  const isCriticalActive = selectedSeverity === "HIGH" || selectedSeverity === "critical";

  return (
    <div className="hidden md:flex absolute top-3.5 left-3.5 z-[400] flex-wrap items-center gap-2 pointer-events-none max-w-[calc(100%-72px)]">
      {/* Desktop Sidebar Toggle */}
      <div className="pointer-events-auto">
        <Button
          onClick={onToggleSidebar}
          className="!h-9 !px-3 !bg-white !border-[#E2E8F0] hover:!border-[#CBD5E1] !text-[#0F172A] !shadow-xs"
          title={
            desktopSidebarOpen
              ? isBn
                ? "ফিড লুকান"
                : "Collapse Feed"
              : isBn
                ? "ফিড দেখুন"
                : "Expand Feed"
          }
          icon={<ListFilter className="w-4 h-4 text-[#C81E1E]" strokeWidth={1.5} />}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <span>
              {desktopSidebarOpen
                ? isBn
                  ? "ফিড লুকান"
                  : "Hide Feed"
                : isBn
                  ? "ফিড দেখুন"
                  : "Show Feed"}
            </span>
            {desktopSidebarOpen ? (
              <ChevronLeft className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
            )}
          </span>
        </Button>
      </div>

      {/* Unified 3-Metric Situational Telemetry Bar */}
      <div className="pointer-events-auto flex items-center bg-white border border-[#E2E8F0] rounded-lg px-1.5 py-1 shadow-xs">
        <Button
          size="small"
          type="text"
          onClick={onToggleCritical}
          className={`!h-7 !px-2 !rounded-md !inline-flex !items-center !gap-1.5 ${
            isCriticalActive
              ? "dz-btn-hud-critical !border !font-semibold"
              : "!text-[#334155] hover:!bg-[#F8FAFC]"
          }`}
          title={isBn ? "উচ্চ ঝুঁকি ফিল্টার করুন" : "Filter High Severity Threats"}
        >
          <span className="w-2 h-2 rounded-full bg-[#C81E1E] shrink-0" />
          <span
            className="text-xs font-semibold tabular-nums text-[#0F172A]"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {criticalCount}
          </span>
          <span className="hidden lg:inline text-xs font-medium text-[#B91C1C]">
            {isBn ? "উচ্চ ঝুঁকি" : "Critical"}
          </span>
        </Button>

        <Divider type="vertical" className="!mx-1 !h-4 !border-[#E2E8F0]" />

        <Button
          size="small"
          type="text"
          onClick={onResetFilters}
          className="!h-7 !px-2 !rounded-md !inline-flex !items-center !gap-1.5 !text-[#334155] hover:!bg-[#F8FAFC]"
          title={isBn ? "সকল বিপদ দেখুন" : "View All Incidents"}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-[#B45309] shrink-0" strokeWidth={1.5} />
          <span
            className="text-xs font-semibold tabular-nums text-[#0F172A]"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {activeCount}
          </span>
          <span className="hidden lg:inline text-xs font-medium text-[#475569]">
            {isBn ? "সক্রিয়" : "Active"}
          </span>
        </Button>

        <Divider type="vertical" className="!mx-1 !h-4 !border-[#E2E8F0]" />

        <div
          className="h-7 px-2 inline-flex items-center gap-1.5 text-xs text-[#334155]"
          title={isBn ? "যাচাইকৃত নিরাপদ আশ্রয়স্থল" : "Verified Safe Havens in Bangladesh"}
        >
          <Shield className="w-3.5 h-3.5 text-[#047857] shrink-0" strokeWidth={1.5} />
          <span
            className="text-xs font-semibold tabular-nums text-[#0F172A]"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {safeCount}
          </span>
          <span className="hidden lg:inline text-xs font-medium text-[#065F46]">
            {isBn ? "আশ্রয়স্থল" : "Safe Havens"}
          </span>
        </div>
      </div>
    </div>
  );
}
