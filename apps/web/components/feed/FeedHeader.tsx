"use client";

import React from "react";
import Link from "next/link";
import { Map, PlusCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/shadcn/button";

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
      valueClass: "text-[var(--ink-primary)]",
    },
    {
      label: isBn ? "উচ্চ ঝুঁকি" : "Critical zones",
      value: criticalCount,
      valueClass: "text-[#C81E1E]",
    },
    {
      label: isBn ? "রাত্রিকালীন ঘটনা" : "Night reports",
      value: nightCount,
      valueClass: "text-[#1D4ED8]",
    },
    {
      label: isBn ? "নাগরিক সমর্থন" : "Confirmations",
      value: totalVotes,
      valueClass: "text-[#047857]",
    },
  ];

  return (
    <header className="mb-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h1
            className={`text-2xl sm:text-[28px] font-bold text-[var(--ink-primary)] ${
              isBn
                ? "leading-[1.4] tracking-normal"
                : "leading-[1.2] tracking-tight"
            }`}
          >
            {isBn
              ? "নাগরিক নিরাপত্তা ও বিপদ সংকেত ফিড"
              : "Civic Safety Incident Feed"}
          </h1>
          <p
            className={`text-sm text-[var(--ink-secondary)] max-w-2xl ${
              isBn ? "leading-[1.65]" : "leading-relaxed"
            }`}
          >
            {isBn
              ? "বাংলাদেশজুড়ে যাচাইকৃত ছিনতাই, চুরি, অন্ধকার সড়ক ও জননিরাপত্তা ঝুঁকির সরাসরি তথ্য"
              : "Verified community and press safety reports across 64 districts in Bangladesh"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onRefresh}
            disabled={isLoading}
            title={isBn ? "ফিড রিফ্রেশ করুন" : "Refresh incident feed"}
            className="rounded-full min-h-[40px] px-4 py-2 bg-white border-0 ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none font-semibold text-xs leading-[1.5]"
          >
            <RefreshCw
              className={`w-4 h-4 text-[var(--ink-secondary)] ${
                isLoading ? "animate-spin" : ""
              }`}
              strokeWidth={1.75}
            />
            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
          </Button>

          <Button
            asChild
            variant="outline"
            className="rounded-full min-h-[40px] px-4 py-2 bg-white border-0 ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none font-semibold text-xs leading-[1.5]"
          >
            <Link href="/">
              <Map className="w-4 h-4 text-[var(--ink-secondary)]" strokeWidth={1.75} />
              <span>{isBn ? "ম্যাপে দেখুন" : "View map"}</span>
            </Link>
          </Button>

          <Button
            asChild
            className="rounded-full min-h-[40px] px-4 py-2 bg-[#09090B] hover:bg-[#27272A] text-white shadow-none font-semibold text-xs leading-[1.5]"
          >
            <Link href="/report">
              <PlusCircle className="w-4 h-4 text-[#EF4444]" strokeWidth={1.75} />
              <span>{isBn ? "নতুন বিপদ রিপোর্ট" : "Report hazard"}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Unified 4-metric Typographic Telemetry Strip (1px hairline dividers, zero KPI boxes) */}
      <div
        className="bg-white rounded-2xl ring-1 ring-black/[0.06] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)] overflow-hidden"
        aria-label={isBn ? "পরিসংখ্যান সারাংশ" : "Feed telemetry summary"}
      >
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className={`px-4 py-3.5 flex items-baseline justify-between gap-2 min-w-0 ${
              idx % 2 === 1 ? "border-l sm:border-l-0 border-[var(--hairline)]" : ""
            }`}
          >
            <span
              className={`text-xs font-medium text-[var(--ink-secondary)] truncate py-0.5 ${
                isBn ? "leading-[1.55]" : "leading-snug"
              }`}
              title={stat.label}
            >
              {stat.label}
            </span>
            <span
              className={`text-lg font-bold font-mono tabular-nums shrink-0 ${stat.valueClass}`}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
