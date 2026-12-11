"use client";

import React from "react";
import { Button, Input, Segmented, Select } from "antd";
import { Hospital, MapPin, Pill, Search, Shield } from "lucide-react";
import type { SafeZoneType } from "@repo/shared";

export interface CityPreset {
  nameEn: string;
  nameBn: string;
  bounds?: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  center?: { lat: number; lng: number };
  radius?: number;
}

interface SafeZonesFiltersProps {
  isBn: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  cityPresets: CityPreset[];
  activeCityPreset: string;
  onSelectCityPreset: (preset: CityPreset) => void;
  typeFilter: "ALL" | SafeZoneType;
  onTypeFilterChange: (val: "ALL" | SafeZoneType) => void;
  counts: {
    all: number;
    hospital: number;
    police: number;
    pharmacy: number;
  };
  proximityMode: boolean;
  radiusMeters: string;
  onRadiusChange: (val: string) => void;
}

export default function SafeZonesFilters({
  isBn,
  searchQuery,
  onSearchChange,
  cityPresets,
  activeCityPreset,
  onSelectCityPreset,
  typeFilter,
  onTypeFilterChange,
  counts,
  proximityMode,
  radiusMeters,
  onRadiusChange,
}: SafeZonesFiltersProps) {
  const categoryItems: { value: "ALL" | SafeZoneType; label: string; icon: React.ReactNode }[] = [
    {
      value: "ALL",
      label: isBn ? `সকল (${counts.all})` : `All (${counts.all})`,
      icon: <Shield className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "HOSPITAL",
      label: isBn ? `হাসপাতাল (${counts.hospital})` : `Hospitals (${counts.hospital})`,
      icon: <Hospital className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "POLICE_BOX",
      label: isBn ? `পুলিশ (${counts.police})` : `Police (${counts.police})`,
      icon: <Shield className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "PHARMACY",
      label: isBn ? `ফার্মেসি (${counts.pharmacy})` : `Pharmacies (${counts.pharmacy})`,
      icon: <Pill className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
  ];

  const radiusOptions = [
    { value: "3000", label: "3 km" },
    { value: "5000", label: "5 km" },
    { value: "10000", label: "10 km" },
    { value: "15000", label: "15 km" },
    { value: "25000", label: "25 km" },
  ];

  return (
    <section
      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 space-y-3"
      aria-label={isBn ? "আশ্রয়স্থল অনুসন্ধান ও ফিল্টার" : "Search and filter safe shelters"}
    >
      {/* Row 1: Search Input & City Preset Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        <div className="flex-1 min-w-0">
          <Input
            allowClear
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            prefix={<Search className="w-4 h-4 text-[#475569] mr-1" strokeWidth={1.5} />}
            placeholder={
              isBn
                ? "হাসপাতাল, পুলিশ বক্স বা এলাকার নাম দিয়ে খুঁজুন"
                : "Search shelters by name or area (e.g. Dhanmondi, Chittagong)"
            }
            aria-label={isBn ? "আশ্রয়স্থল খুঁজুন" : "Search shelters"}
          />
        </div>

        {/* Mobile & Tablet (< lg): Select avoids clipping/overflow at 390px and 768px */}
        <div className="lg:hidden">
          <Select
            value={
              cityPresets.some((p) => p.nameEn === activeCityPreset)
                ? activeCityPreset
                : undefined
            }
            placeholder={isBn ? "নিকটবর্তী জিপিএস" : "Nearest to GPS"}
            onChange={(val) => {
              const found = cityPresets.find((p) => p.nameEn === val);
              if (found) onSelectCityPreset(found);
            }}
            options={cityPresets.map((p) => ({
              value: p.nameEn,
              label: isBn ? p.nameBn : p.nameEn,
            }))}
            className="w-full"
            suffixIcon={<MapPin className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />}
            aria-label={isBn ? "শহর নির্বাচন করুন" : "Select city"}
          />
        </div>

        {/* Desktop (lg+): Clean wrapping city quick-jump buttons */}
        <div className="hidden lg:flex items-center gap-1.5 flex-wrap shrink-0">
          <span className="text-xs font-medium text-[#475569] mr-0.5">
            {isBn ? "শহর:" : "City:"}
          </span>
          {cityPresets.map((p) => {
            const isActive = activeCityPreset === p.nameEn;
            return (
              <Button
                key={p.nameEn}
                size="small"
                onClick={() => onSelectCityPreset(p)}
                className={
                  isActive
                    ? "dz-btn-dark"
                    : "!bg-[#F8FAFC] !border-[#E2E8F0] !text-[#334155] hover:!text-[#0F172A]"
                }
              >
                {isBn ? p.nameBn : p.nameEn}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Category Filter & Proximity Radius */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-[#EEF1F5]">
        {/* Mobile (< md): Select prevents Bengali label clipping at 390px */}
        <div className="md:hidden">
          <Select
            value={typeFilter}
            onChange={(val) => onTypeFilterChange(val)}
            options={categoryItems.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            className="w-full"
            aria-label={isBn ? "ধরণ অনুযায়ী ফিল্টার" : "Filter by shelter category"}
          />
        </div>

        {/* Tablet & Desktop (md+): Ant Design Segmented */}
        <div className="hidden md:block">
          <Segmented
            value={typeFilter}
            onChange={(val) => onTypeFilterChange(val as "ALL" | SafeZoneType)}
            options={categoryItems.map((item) => ({
              value: item.value,
              label: (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ),
            }))}
          />
        </div>

        {proximityMode && (
          <div className="flex items-center gap-2 shrink-0 sm:ml-auto">
            <span className="text-xs font-medium text-[#475569]">
              {isBn ? "ব্যাসার্ধ:" : "Radius:"}
            </span>
            <Select
              value={radiusMeters}
              onChange={(val) => onRadiusChange(val)}
              options={radiusOptions}
              className="w-28"
              aria-label={isBn ? "অনুসন্ধান ব্যাসার্ধ" : "Search radius"}
            />
          </div>
        )}
      </div>
    </section>
  );
}
