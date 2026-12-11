"use client";

import React from "react";
import { Alert, Button, Empty, Skeleton, Tag } from "antd";
import {
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Navigation,
  ShieldAlert,
} from "lucide-react";
import type { RouteAlternative, SafeRouteOutput, TransportMode } from "@repo/shared";

interface RouteResultsPanelProps {
  isBn: boolean;
  isLoading: boolean;
  error: string | null;
  result: SafeRouteOutput | null;
  activeRouteAlternative: RouteAlternative | null;
  mode: TransportMode;
  startLat: string;
  startLng: string;
  endLat: string;
  endLng: string;
  showGuidanceSteps: boolean;
  onToggleGuidanceSteps: () => void;
}

export default function RouteResultsPanel({
  isBn,
  isLoading,
  error,
  result,
  activeRouteAlternative,
  mode,
  startLat,
  startLng,
  endLat,
  endLng,
  showGuidanceSteps,
  onToggleGuidanceSteps,
}: RouteResultsPanelProps) {
  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        message={
          <span className="text-sm font-semibold text-[#B91C1C]">
            {isBn ? "রুট গণনা করা যায়নি" : "Unable to calculate route"}
          </span>
        }
        description={<span className="text-xs text-[#334155]">{error}</span>}
        className="!rounded-xl"
      />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="space-y-1.5">
              <Skeleton.Input active size="small" style={{ width: 80, height: 14 }} />
              <Skeleton.Input active size="small" style={{ width: 64, height: 22 }} />
            </div>
          ))}
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
          <Skeleton active title={{ width: "45%" }} paragraph={{ rows: 3, width: ["90%", "85%", "70%"] }} />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-10 text-center">
        <Empty
          image={
            <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#475569]">
              <Compass className="w-5 h-5" strokeWidth={1.5} />
            </div>
          }
          imageStyle={{ height: 48 }}
          description={
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[#0F172A]">
                {isBn ? "এখনো কোনো রুট গণনা করা হয়নি" : "No route calculated yet"}
              </h4>
              <p className="text-xs text-[#475569] max-w-sm mx-auto leading-relaxed">
                {isBn
                  ? "যাত্রার শুরু ও গন্তব্যের নাম খুঁজুন অথবা ম্যাপ থেকে পয়েন্ট নির্বাচন করে নিরাপদ পথ গণনা করুন।"
                  : "Search for your origin and destination or pick points on the map to compare safe routes."}
              </p>
            </div>
          }
        />
      </div>
    );
  }

  const telemetryItems = activeRouteAlternative
    ? [
        {
          label: isBn ? "সড়ক দূরত্ব" : "Road distance",
          value: `${(activeRouteAlternative.distanceMeters / 1000).toFixed(2)} km`,
          sub: `${activeRouteAlternative.distanceMeters.toLocaleString()} m`,
          valueClass: "text-[#0F172A]",
        },
        {
          label: isBn ? "আনুমানিক সময়" : "Estimated time",
          value: `${Math.round(activeRouteAlternative.durationSeconds / 60)} ${isBn ? "মি." : "min"}`,
          sub: mode === "walking" ? "4.5 km/h" : isBn ? "শহুরে ট্রাফিক" : "Urban profile",
          valueClass: "text-[#0F172A]",
        },
        {
          label: isBn ? "সুরক্ষা স্কোর" : "Safety score",
          value: `${activeRouteAlternative.safetyScore} / 95`,
          sub:
            activeRouteAlternative.safetyRating === "LOW_HAZARD_EXPOSURE"
              ? isBn
                ? "স্বল্প ঝুঁকি"
                : "Low risk"
              : activeRouteAlternative.safetyRating === "MODERATE_HAZARD_EXPOSURE"
                ? isBn
                  ? "মধ্যম ঝুঁকি"
                  : "Moderate risk"
                : isBn
                  ? "উচ্চ ঝুঁকি"
                  : "High risk",
          valueClass:
            activeRouteAlternative.safetyScore >= 80
              ? "text-[#065F46]"
              : activeRouteAlternative.safetyScore >= 50
                ? "text-[#1D4ED8]"
                : "text-[#B45309]",
        },
        {
          label: isBn ? "করিডোর বিপদ" : "Corridor hazards",
          value: `${activeRouteAlternative.hazardCount}`,
          sub: "80m–250m buffer",
          valueClass:
            activeRouteAlternative.hazardCount > 0 ? "text-[#B45309]" : "text-[#065F46]",
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      {result.tradeOffSummary && (
        <Alert
          type="info"
          showIcon
          message={
            <span className="text-xs font-semibold text-[#1E40AF]">
              {isBn ? "রুট বিশ্লেষণ ও সুরক্ষা সারসংক্ষেপ" : "Route recommendation & trade-off"}
            </span>
          }
          description={<span className="text-xs text-[#0F172A] leading-relaxed">{result.tradeOffSummary}</span>}
          className="!rounded-xl"
        />
      )}

      {/* Unified 4-Metric Telemetry Strip */}
      {activeRouteAlternative && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
          {telemetryItems.map((item, idx) => (
            <div
              key={item.label}
              className={`px-4 py-3 space-y-0.5 min-w-0 ${
                idx % 2 === 1 ? "border-l sm:border-l-0 border-[#E2E8F0]" : ""
              }`}
            >
              <span className="text-xs font-medium text-[#475569] block truncate">
                {item.label}
              </span>
              <span
                className={`text-base sm:text-lg font-semibold tabular-nums block ${item.valueClass}`}
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {item.value}
              </span>
              <span className="text-xs text-[#475569] block truncate">{item.sub}</span>
            </div>
          ))}
        </div>
      )}

      {/* Turn-by-Turn Guidance */}
      {activeRouteAlternative?.steps && activeRouteAlternative.steps.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2 min-w-0">
              <Navigation className="w-4 h-4 text-[#1D4ED8] shrink-0" strokeWidth={1.5} />
              <span className="truncate">
                {isBn ? "ধাপে ধাপে নির্দেশনা ও সতর্কতা" : "Turn-by-turn guidance"}
              </span>
            </h3>
            <Button
              size="small"
              onClick={onToggleGuidanceSteps}
              className="!text-xs !text-[#334155] shrink-0"
            >
              <span className="inline-flex items-center gap-1 tabular-nums">
                <span>
                  {activeRouteAlternative.steps.length} {isBn ? "ধাপ" : "steps"}
                </span>
                {showGuidanceSteps ? (
                  <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
              </span>
            </Button>
          </div>

          {showGuidanceSteps && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {activeRouteAlternative.steps.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    step.hazardWarning
                      ? "bg-[#FFFBEB] border-[#FDE68A] text-[#0F172A]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full bg-[#E2E8F0] text-[#0F172A] font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                      style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F172A] break-words">
                        {step.instruction}
                      </p>
                      <p
                        className="text-xs text-[#475569] tabular-nums mt-0.5"
                        style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                      >
                        {step.distanceMeters}m · ~{Math.round(step.durationSeconds)}s
                      </p>
                    </div>
                  </div>

                  {step.hazardWarning && (
                    <Tag className="!m-0 !inline-flex !items-center !gap-1.5 !bg-[#FEF3C7] !text-[#92400E] !border-[#FCD34D] !font-medium !whitespace-normal">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{step.hazardWarning}</span>
                    </Tag>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* External Google Maps Action */}
      <div className="flex items-center justify-end">
        <a
          href={`https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${endLat},${endLng}&travelmode=${mode}`}
          target="_blank"
          rel="noreferrer"
        >
          <Button
            className="dz-btn-dark !min-h-[40px]"
            icon={<ExternalLink className="w-4 h-4" strokeWidth={1.5} />}
          >
            {isBn ? "গুগল ম্যাপে নেভিগেশন খুলুন" : "Open in Google Maps"}
          </Button>
        </a>
      </div>
    </div>
  );
}
