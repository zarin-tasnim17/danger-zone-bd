"use client";

import React from "react";
import { Button } from "antd";
import { RefreshCw } from "lucide-react";

interface ProfileHeaderProps {
  isBn: boolean;
  isLoading: boolean;
  trustScore: number;
  reportsCount: number;
  votesCount: number;
  alertZonesCount: number;
  onRefresh: () => void;
}

export default function ProfileHeader({
  isBn,
  isLoading,
  trustScore,
  reportsCount,
  votesCount,
  alertZonesCount,
  onRefresh,
}: ProfileHeaderProps) {
  const stats = [
    {
      label: isBn ? "ট্রাস্ট স্কোর" : "Trust score",
      value: `${trustScore} / 100`,
      valueClass:
        trustScore >= 75
          ? "text-[#065F46]"
          : trustScore >= 50
            ? "text-[#1D4ED8]"
            : "text-[#0F172A]",
    },
    {
      label: isBn ? "রিপোর্ট দাখিল" : "Reports filed",
      value: `${reportsCount}`,
      valueClass: "text-[#0F172A]",
    },
    {
      label: isBn ? "ভোট ও যাচাই" : "Votes cast",
      value: `${votesCount}`,
      valueClass: "text-[#0F172A]",
    },
    {
      label: isBn ? "অ্যালার্ট জোন" : "Alert zones",
      value: `${alertZonesCount}`,
      valueClass: "text-[#1D4ED8]",
    },
  ];

  return (
    <header className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[#0F172A] tracking-tight leading-tight">
            {isBn ? "নাগরিক পরিচয় ও ট্রাস্ট স্কোর" : "Citizen Identity & Trust"}
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
            {isBn
              ? "আপনার ডিভাইস সেশন, রিপোর্ট অবদান এবং কমিউনিটি ট্রাস্ট স্কোরের বিবরণ।"
              : "Manage your device session, contribution metrics, and community trust score."}
          </p>
        </div>

        <div className="shrink-0">
          <Button
            onClick={onRefresh}
            loading={isLoading}
            className="!min-h-[40px]"
            icon={<RefreshCw className="w-4 h-4 text-[#475569]" strokeWidth={1.5} />}
          >
            {isBn ? "প্রোফাইল রিফ্রেশ" : "Refresh profile"}
          </Button>
        </div>
      </div>

      {/* Unified 4-Metric Telemetry Strip */}
      <div
        className="bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]"
        aria-label={isBn ? "প্রোফাইল পরিসংখ্যান" : "Profile contribution summary"}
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
