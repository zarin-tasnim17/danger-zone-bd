"use client";

import React from "react";
import { Alert, Button, Segmented } from "antd";
import { Crosshair, Layers, LayoutGrid, Map as MapIcon, RefreshCw } from "lucide-react";

interface SafeZonesHeaderProps {
  isBn: boolean;
  isLoading: boolean;
  isLocatingUser: boolean;
  proximityMode: boolean;
  viewMode: "split" | "grid" | "map";
  gpsError: string | null;
  counts: {
    all: number;
    hospital: number;
    police: number;
    pharmacy: number;
  };
  onLocateMe: () => void;
  onViewModeChange: (mode: "split" | "grid" | "map") => void;
  onRefresh: () => void;
}

export default function SafeZonesHeader({
  isBn,
  isLoading,
  isLocatingUser,
  proximityMode,
  viewMode,
  gpsError,
  counts,
  onLocateMe,
  onViewModeChange,
  onRefresh,
}: SafeZonesHeaderProps) {
  const stats = [
    {
      label: isBn ? "সকল আশ্রয়স্থল" : "Verified shelters",
      value: counts.all,
      valueClass: "text-[#0F172A]",
    },
    {
      label: isBn ? "হাসপাতাল" : "Hospitals",
      value: counts.hospital,
      valueClass: "text-[#1D4ED8]",
    },
    {
      label: isBn ? "পুলিশ স্টেশন" : "Police stations",
      value: counts.police,
      valueClass: "text-[#3730A3]",
    },
    {
      label: isBn ? "২৪/৭ ফার্মেসি" : "24/7 Pharmacies",
      value: counts.pharmacy,
      valueClass: "text-[#065F46]",
    },
  ];

  return (
    <header className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[#0F172A] tracking-tight leading-tight">
            {isBn ? "যাচাইকৃত নিরাপদ আশ্রয়স্থল ডিরেক্টরি" : "Verified Safe Shelters"}
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
            {isBn
              ? "জরুরি পরিস্থিতিতে নিকটস্থ সরকারি হাসপাতাল, পুলিশ বক্স এবং সার্বক্ষণিক ফার্মেসির অবস্থান ও নিরাপদ পথ"
              : "Government hospitals, police stations, and 24/7 pharmacies across Bangladesh with safe path routing"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            onClick={onLocateMe}
            loading={isLocatingUser}
            className={`!min-h-[40px] ${
              proximityMode ? "dz-btn-info" : "!border-[#E2E8F0] !text-[#0F172A]"
            }`}
            icon={<Crosshair className="w-4 h-4" strokeWidth={1.5} />}
          >
            {isLocatingUser
              ? isBn
                ? "জিপিএস নির্ণয় হচ্ছে..."
                : "Locating..."
              : proximityMode
                ? isBn
                  ? "নিকটবর্তী কেন্দ্র সক্রিয়"
                  : "Near me active"
                : isBn
                  ? "আমার নিকটস্থ কেন্দ্র"
                  : "Find near me"}
          </Button>

          <Segmented
            value={viewMode}
            onChange={(val) => onViewModeChange(val as "split" | "grid" | "map")}
            options={[
              {
                value: "split",
                label: (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium py-0.5">
                    <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{isBn ? "বিভক্ত" : "Split"}</span>
                  </span>
                ),
              },
              {
                value: "grid",
                label: (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium py-0.5">
                    <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{isBn ? "তালিকা" : "Grid"}</span>
                  </span>
                ),
              },
              {
                value: "map",
                label: (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium py-0.5">
                    <MapIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{isBn ? "ম্যাপ" : "Map"}</span>
                  </span>
                ),
              },
            ]}
          />

          <Button
            onClick={onRefresh}
            loading={isLoading}
            className="!min-h-[40px]"
            icon={<RefreshCw className="w-4 h-4" strokeWidth={1.5} />}
            aria-label={isBn ? "তথ্য রিফ্রেশ করুন" : "Refresh safe shelters"}
          />
        </div>
      </div>

      {/* Unified 4-Metric Telemetry Strip */}
      <div
        className="bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]"
        aria-label={isBn ? "নিরাপদ আশ্রয়স্থলের পরিসংখ্যান" : "Safe shelters summary"}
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
              className={`text-lg font-semibold tabular-nums shrink-0 ${stat.valueClass}`}
              style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {gpsError && (
        <Alert
          type="warning"
          showIcon
          message={<span className="text-xs text-[#92400E]">{gpsError}</span>}
          className="!rounded-xl"
        />
      )}
    </header>
  );
}
