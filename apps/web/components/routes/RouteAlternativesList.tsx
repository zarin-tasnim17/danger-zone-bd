"use client";

import React from "react";
import { Tag } from "antd";
import { AlertTriangle, Clock, Route, ShieldCheck } from "lucide-react";
import type { RouteAlternative } from "@repo/shared";

interface RouteAlternativesListProps {
  isBn: boolean;
  routes: RouteAlternative[];
  selectedRouteId: string;
  onSelectRoute: (routeId: string) => void;
}

export default function RouteAlternativesList({
  isBn,
  routes,
  selectedRouteId,
  onSelectRoute,
}: RouteAlternativesListProps) {
  if (!routes || routes.length === 0) return null;

  return (
    <section className="space-y-2.5" aria-label={isBn ? "উপলব্ধ রুট বিকল্প" : "Route alternatives"}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[#334155]">
          {isBn ? "উপলব্ধ সড়ক রুট বিকল্পসমূহ" : "Available route options"}
        </h3>
        <span
          className="text-xs font-medium text-[#475569] tabular-nums"
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          {routes.length} {isBn ? "টি রুট" : "options"}
        </span>
      </div>

      <div className="space-y-2.5">
        {routes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          const durationMins = Math.round(route.durationSeconds / 60);
          const distanceKm = (route.distanceMeters / 1000).toFixed(2);

          const scoreBadgeClass =
            route.safetyScore >= 80
              ? "!bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]"
              : route.safetyScore >= 50
                ? "!bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE]"
                : "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]";

          const ratingLabel =
            route.safetyRating === "LOW_HAZARD_EXPOSURE"
              ? isBn
                ? "স্বল্প ঝুঁকি"
                : "Low exposure"
              : route.safetyRating === "MODERATE_HAZARD_EXPOSURE"
                ? isBn
                  ? "মধ্যম ঝুঁকি"
                  : "Moderate exposure"
                : isBn
                  ? "উচ্চ ঝুঁকি"
                  : "High exposure";

          return (
            <button
              key={route.id}
              type="button"
              onClick={() => onSelectRoute(route.id)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#EFF6FF]/60 border-[#1D4ED8] ring-1 ring-[#1D4ED8]"
                  : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#0F172A] break-words">
                      {route.title}
                    </span>
                    {route.isRecommended && (
                      <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-semibold">
                        <ShieldCheck className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                        <span>{isBn ? "প্রস্তাবিত নিরাপদ পথ" : "Recommended"}</span>
                      </Tag>
                    )}
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#334155] tabular-nums"
                    style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                      <strong className="text-[#0F172A]">{durationMins}</strong>{" "}
                      {isBn ? "মি." : "min"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Route className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                      <strong className="text-[#0F172A]">{distanceKm}</strong> km
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <AlertTriangle
                        className={`w-3.5 h-3.5 ${
                          route.hazardCount > 0 ? "text-[#B45309]" : "text-[#047857]"
                        }`}
                        strokeWidth={1.5}
                      />
                      <span>
                        {route.hazardCount} {isBn ? "ঝুঁকি" : "hazards"}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Safety Score */}
                <div className="text-right shrink-0 space-y-0.5">
                  <Tag
                    className={`!m-0 !font-semibold tabular-nums ${scoreBadgeClass}`}
                    style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                  >
                    {route.safetyScore} / 95
                  </Tag>
                  <div className="text-xs text-[#475569]">{ratingLabel}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
