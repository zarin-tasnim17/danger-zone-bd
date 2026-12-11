"use client";

import React from "react";

interface AlertsHeaderProps {
  isBn: boolean;
  zonesCount: number;
  geofenceAlertsCount: number;
  pushStatusLabel: string;
  pushStatusClass: string;
}

export default function AlertsHeader({
  isBn,
  zonesCount,
  geofenceAlertsCount,
  pushStatusLabel,
  pushStatusClass,
}: AlertsHeaderProps) {
  const stats = [
    {
      label: isBn ? "সক্রিয় জোন" : "Active zones",
      value: `${zonesCount} / 5`,
      valueClass: zonesCount >= 5 ? "text-[#B91C1C]" : "text-[#0F172A]",
    },
    {
      label: isBn ? "বলয়ে বিপদ" : "Perimeter alerts",
      value: `${geofenceAlertsCount}`,
      valueClass: geofenceAlertsCount > 0 ? "text-[#B91C1C]" : "text-[#065F46]",
    },
    {
      label: isBn ? "পুশ অবস্থা" : "Push alerts",
      value: pushStatusLabel,
      valueClass: pushStatusClass,
    },
    {
      label: isBn ? "সর্বোচ্চ পরিধি" : "Max zone area",
      value: "25 km²",
      valueClass: "text-[#0F172A]",
    },
  ];

  return (
    <header className="space-y-4">
      <div className="space-y-1 min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-semibold text-[#0F172A] tracking-tight leading-tight">
          {isBn
            ? "জিওফেন্সড অ্যালার্ট জোন ও নোটিফিকেশন"
            : "Alert Zones & Notifications"}
        </h1>
        <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
          {isBn
            ? "মানচিত্রে আপনার বাসস্থান বা যাতায়াতের পরিধি চিহ্নিত করুন। ২৫ বর্গকিমির মধ্যে কোনো বিপদ ঘটলে তাৎক্ষণিক অ্যালার্ট পান।"
            : "Draw custom perimeter boundaries (up to 25 km²) to receive instant alerts when hazards occur in your monitored areas."}
        </p>
      </div>

      {/* Unified 4-Metric Telemetry Strip */}
      <div
        className="bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]"
        aria-label={isBn ? "অ্যালার্ট পরিসংখ্যান" : "Alert zone summary"}
      >
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className={`px-4 py-3 flex items-baseline justify-between gap-2 min-w-0 ${
              idx % 2 === 1 ? "border-l sm:border-l-0 border-[#E2E8F0]" : ""
            }`}
          >
            <span className="text-xs font-medium text-[#475569] truncate" title={stat.label}>
              {stat.label}
            </span>
            <span
              className={`text-base sm:text-lg font-semibold tabular-nums shrink-0 ${stat.valueClass}`}
              style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
