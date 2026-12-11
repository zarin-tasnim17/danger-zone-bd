"use client";

import React from "react";
import Link from "next/link";
import { Button } from "antd";
import { Map, PlusCircle, RefreshCw } from "lucide-react";

interface FeedHeaderProps {
  isBn: boolean;
  isLoading: boolean;
  activeCount: number;
  criticalCount: number;
  nightCount: number;
  totalVotes: number;
  onRefresh: () => void;
}

export default function FeedHeader({
  isBn,
  isLoading,
  activeCount,
  criticalCount,
  nightCount,
  totalVotes,
  onRefresh,
}: FeedHeaderProps) {
  const stats = [
    {
      label: isBn ? "সক্রিয় সতর্কতা" : "Active hazards",
      value: activeCount,
      valueClass: "text-[#0F172A]",
    },
    {
      label: isBn ? "উচ্চ ঝুঁকি" : "Critical zones",
      value: criticalCount,
      valueClass: "text-[#B91C1C]",
    },
    {
      label: isBn ? "রাত্রিকালীন ঘটনা" : "Night reports",
      value: nightCount,
      valueClass: "text-[#3730A3]",
    },
    {
      label: isBn ? "নাগরিক সমর্থন" : "Confirmations",
      value: totalVotes,
      valueClass: "text-[#065F46]",
    },
  ];

  return (
    <header className="mb-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[#0F172A] tracking-tight leading-tight">
            {isBn ? "নাগরিক নিরাপত্তা ও বিপদ সংকেত ফিড" : "Civic Safety Incident Feed"}
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
            {isBn
              ? "বাংলাদেশজুড়ে যাচাইকৃত ছিনতাই, চুরি, অন্ধকার সড়ক ও জননিরাপত্তা ঝুঁকির সরাসরি তথ্য"
              : "Verified community and press safety reports across 64 districts in Bangladesh"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            onClick={onRefresh}
            loading={isLoading}
            icon={<RefreshCw className="w-4 h-4" strokeWidth={1.5} />}
            title={isBn ? "ফিড রিফ্রেশ করুন" : "Refresh incident feed"}
          >
            {isBn ? "রিফ্রেশ" : "Refresh"}
          </Button>

          <Link href="/">
            <Button icon={<Map className="w-4 h-4" strokeWidth={1.5} />}>
              {isBn ? "ম্যাপে দেখুন" : "View map"}
            </Button>
          </Link>

          <Link href="/report">
            <Button type="primary" icon={<PlusCircle className="w-4 h-4" strokeWidth={1.5} />}>
              {isBn ? "নতুন বিপদ রিপোর্ট" : "Report hazard"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Unified 4-metric Telemetry Strip */}
      <div
        className="bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]"
        aria-label={isBn ? "পরিসংখ্যান সারাংশ" : "Feed telemetry summary"}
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
    </header>
  );
}
