"use client";

import React from "react";
import { Button, Divider, Input, Segmented, Tag } from "antd";
import { ArrowDownUp, Car, Crosshair, Footprints, MapPin, Navigation } from "lucide-react";
import type { TransportMode } from "@repo/shared";
import LocationSearchBar, { type GeocodedLocation } from "@/components/map/LocationSearchBar";

interface RoutePlannerPanelProps {
  isBn: boolean;
  mode: TransportMode;
  onModeChange: (mode: TransportMode) => void;
  startLat: string;
  startLng: string;
  endLat: string;
  endLng: string;
  onStartLatChange: (val: string) => void;
  onStartLngChange: (val: string) => void;
  onEndLatChange: (val: string) => void;
  onEndLngChange: (val: string) => void;
  destinationLabel: string | null;
  onClearDestinationLabel: () => void;
  onSelectOriginLocation: (loc: GeocodedLocation) => void;
  onSelectDestLocation: (loc: GeocodedLocation) => void;
  clickMode: "START" | "END" | "NONE";
  onToggleClickMode: (target: "START" | "END") => void;
  onUseMyLocation: () => void;
  isLocatingUser: boolean;
  onSwapEndpoints: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export default function RoutePlannerPanel({
  isBn,
  mode,
  onModeChange,
  startLat,
  startLng,
  endLat,
  endLng,
  onStartLatChange,
  onStartLngChange,
  onEndLatChange,
  onEndLngChange,
  destinationLabel,
  onClearDestinationLabel,
  onSelectOriginLocation,
  onSelectDestLocation,
  clickMode,
  onToggleClickMode,
  onUseMyLocation,
  isLocatingUser,
  onSwapEndpoints,
  onSubmit,
  isLoading,
}: RoutePlannerPanelProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          {isBn ? "যাত্রাপথ নির্ধারণ" : "Route parameters"}
        </h2>
        <Button
          size="small"
          onClick={onSwapEndpoints}
          icon={<ArrowDownUp className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />}
          title={isBn ? "শুরু ও গন্তব্য অদলবদল করুন" : "Swap origin and destination"}
        >
          {isBn ? "অদলবদল" : "Swap"}
        </Button>
      </div>

      {/* Transport Mode */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-[#475569]">
          {isBn ? "পরিবহন মাধ্যম" : "Travel mode"}
        </span>
        <Segmented
          block
          value={mode}
          onChange={(val) => onModeChange(val as TransportMode)}
          options={[
            {
              value: "driving",
              label: (
                <span className="inline-flex items-center justify-center gap-1.5 text-xs font-medium py-0.5">
                  <Car className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{isBn ? "গাড়ি / ড্রাইভ" : "Driving"}</span>
                </span>
              ),
            },
            {
              value: "walking",
              label: (
                <span className="inline-flex items-center justify-center gap-1.5 text-xs font-medium py-0.5">
                  <Footprints className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{isBn ? "হাঁটার পথ" : "Walking"}</span>
                </span>
              ),
            },
          ]}
        />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Divider className="!my-1" />

        {/* Origin */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#047857] shrink-0" />
              <span>{isBn ? "যাত্রার শুরু (Origin)" : "Origin"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="small"
                onClick={onUseMyLocation}
                loading={isLocatingUser}
                className="!text-[#1D4ED8] !border-[#BFDBFE] !bg-[#EFF6FF] hover:!bg-[#DBEAFE]"
                icon={<Crosshair className="w-3.5 h-3.5" strokeWidth={1.5} />}
              >
                {isBn ? "আমার লোকেশন" : "My GPS"}
              </Button>

              <Button
                size="small"
                onClick={() => onToggleClickMode("START")}
                className={clickMode === "START" ? "dz-btn-dark" : "!text-[#334155]"}
                icon={<MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />}
              >
                {clickMode === "START"
                  ? isBn
                    ? "বাতিল"
                    : "Cancel"
                  : isBn
                    ? "ম্যাপ থেকে নিন"
                    : "Pick on map"}
              </Button>
            </div>
          </div>

          <LocationSearchBar
            placeholder={
              isBn
                ? "যাত্রার শুরু খুঁজুন (যেমন: ফার্মগেট)..."
                : "Search origin (e.g. Farmgate)..."
            }
            onSelectLocation={onSelectOriginLocation}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#475569]">
                {isBn ? "অক্ষাংশ (Lat)" : "Latitude"}
              </label>
              <Input
                value={startLat}
                onChange={(e) => onStartLatChange(e.target.value)}
                placeholder="23.7570"
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#475569]">
                {isBn ? "দ্রাঘিমাংশ (Lng)" : "Longitude"}
              </label>
              <Input
                value={startLng}
                onChange={(e) => onStartLngChange(e.target.value)}
                placeholder="90.3905"
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>
          </div>
        </div>

        <Divider className="!my-1" />

        {/* Destination */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C81E1E] shrink-0" />
              <span>{isBn ? "গন্তব্য (Destination)" : "Destination"}</span>
            </div>

            <Button
              size="small"
              onClick={() => onToggleClickMode("END")}
              className={clickMode === "END" ? "dz-btn-dark" : "!text-[#334155]"}
              icon={<MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />}
            >
              {clickMode === "END"
                ? isBn
                  ? "বাতিল"
                  : "Cancel"
                : isBn
                  ? "ম্যাপ থেকে নিন"
                  : "Pick on map"}
            </Button>
          </div>

          {destinationLabel && (
            <Tag
              closable
              onClose={onClearDestinationLabel}
              className="!inline-flex !items-center !gap-1.5 !max-w-full !bg-[#EFF6FF] !border-[#BFDBFE] !text-[#1E40AF] !py-1 !px-2.5"
            >
              <span className="truncate max-w-[240px]">{destinationLabel}</span>
            </Tag>
          )}

          <LocationSearchBar
            placeholder={
              isBn
                ? "গন্তব্য খুঁজুন (যেমন: বনানী ১১)..."
                : "Search destination (e.g. Banani 11)..."
            }
            onSelectLocation={onSelectDestLocation}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#475569]">
                {isBn ? "অক্ষাংশ (Lat)" : "Latitude"}
              </label>
              <Input
                value={endLat}
                onChange={(e) => onEndLatChange(e.target.value)}
                placeholder="23.7925"
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#475569]">
                {isBn ? "দ্রাঘিমাংশ (Lng)" : "Longitude"}
              </label>
              <Input
                value={endLng}
                onChange={(e) => onEndLngChange(e.target.value)}
                placeholder="90.4078"
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>
          </div>
        </div>

        <Button
          htmlType="submit"
          loading={isLoading}
          disabled={isLoading}
          className="w-full dz-btn-info !min-h-[42px]"
          icon={<Navigation className="w-4 h-4" strokeWidth={1.5} />}
        >
          {isLoading
            ? isBn
              ? "নিরাপদ পথ গণনা হচ্ছে..."
              : "Calculating safe route..."
            : isBn
              ? "নিরাপদ সড়ক পথ খুঁজুন"
              : "Calculate safe route"}
        </Button>
      </form>
    </section>
  );
}
