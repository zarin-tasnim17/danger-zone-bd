"use client";

import React from "react";
import { Alert, Button, Input, Tag } from "antd";
import { Check, LocateFixed, PlusCircle, Trash2, Undo2 } from "lucide-react";

interface GeofenceBuilderCardProps {
  isBn: boolean;
  areaKm2: number;
  isAreaExceeded: boolean;
  isClosed: boolean;
  activeCoordsCount: number;
  isLocatingUser: boolean;
  zoneName: string;
  onZoneNameChange: (val: string) => void;
  isCreating: boolean;
  zonesCount: number;
  createSuccess: string | null;
  createError: string | null;
  onDismissSuccess: () => void;
  onDismissError: () => void;
  onUndoPoint: () => void;
  onCompleteRing: () => void;
  onClearPolygon: () => void;
  onGeolocate: () => void;
  onSubmit: (e: React.FormEvent) => void;
  mapElement: React.ReactNode;
}

export default function GeofenceBuilderCard({
  isBn,
  areaKm2,
  isAreaExceeded,
  isClosed,
  activeCoordsCount,
  isLocatingUser,
  zoneName,
  onZoneNameChange,
  isCreating,
  zonesCount,
  createSuccess,
  createError,
  onDismissSuccess,
  onDismissError,
  onUndoPoint,
  onCompleteRing,
  onClearPolygon,
  onGeolocate,
  onSubmit,
  mapElement,
}: GeofenceBuilderCardProps) {
  const areaTagClass = isAreaExceeded
    ? "!bg-[#FEF2F2] !border-[#FECACA] !text-[#B91C1C]"
    : areaKm2 > 20
      ? "!bg-[#FFFBEB] !border-[#FDE68A] !text-[#92400E]"
      : "!bg-[#EFF6FF] !border-[#BFDBFE] !text-[#1D4ED8]";

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-4">
      {/* Header & Live Area */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF1F5]">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          {isBn ? "জিওফেন্স পেরিমিটার বিল্ডার" : "Geofence perimeter builder"}
        </h2>

        <Tag
          className={`!m-0 !font-semibold tabular-nums ${areaTagClass}`}
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          {isBn ? `আয়তন: ${areaKm2} বর্গকিমি` : `Area: ${areaKm2} km²`} / 25 km²
        </Tag>
      </div>

      {/* Drawing Controls Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="small"
          onClick={onUndoPoint}
          disabled={activeCoordsCount === 0}
          className="!min-h-[36px]"
          icon={<Undo2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
        >
          {isBn ? "পূর্বাবস্থায়" : "Undo"}
        </Button>

        <Button
          size="small"
          onClick={onCompleteRing}
          disabled={activeCoordsCount < 3 || isClosed}
          className="!min-h-[36px] !text-[#1D4ED8] !border-[#BFDBFE]"
          icon={<Check className="w-3.5 h-3.5" strokeWidth={1.5} />}
        >
          {isBn ? "রিং সম্পূর্ণ করুন" : "Close ring"}
        </Button>

        <Button
          size="small"
          danger
          onClick={onClearPolygon}
          disabled={activeCoordsCount === 0}
          className="!min-h-[36px]"
          icon={<Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
        >
          {isBn ? "মুছুন" : "Clear"}
        </Button>

        <Button
          size="small"
          onClick={onGeolocate}
          loading={isLocatingUser}
          className="!min-h-[36px] sm:ml-auto !text-[#0F172A] !border-[#CBD5E1]"
          icon={<LocateFixed className="w-3.5 h-3.5 text-[#1D4ED8]" strokeWidth={1.5} />}
        >
          {isLocatingUser
            ? isBn
              ? "অবস্থান খুঁজছে..."
              : "Locating..."
            : isBn
              ? "আমার অবস্থান"
              : "Locate me"}
        </Button>
      </div>

      {/* Perimeter Guidance Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isClosed ? "bg-[#047857]" : "bg-[#1D4ED8]"
            }`}
          />
          <span className="font-medium text-[#0F172A] break-words">
            {activeCoordsCount === 0
              ? isBn
                ? "মানচিত্রে ক্লিক করে আপনার এলাকার চারপাশে পয়েন্ট বসান"
                : "Click on the map to place perimeter vertices around your area"
              : !isClosed
                ? isBn
                  ? `${activeCoordsCount}টি পয়েন্ট চিহ্নিত হয়েছে। রিং সম্পূর্ণ করতে ১ম পয়েন্টে চাপুন`
                  : `${activeCoordsCount} vertices placed. Click the first point or 'Close ring' to finish`
                : isBn
                  ? `নিরাপত্তা বলয় আবদ্ধ হয়েছে (${areaKm2} বর্গকিমি)। নিচে নাম দিয়ে সংরক্ষণ করুন`
                  : `Perimeter closed (${areaKm2} km²). Enter a zone name below to save`}
          </span>
        </div>

        {activeCoordsCount > 0 && !isClosed && (
          <span
            className="text-xs text-[#475569] tabular-nums shrink-0"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {Math.max(0, 3 - activeCoordsCount) > 0
              ? isBn
                ? `আরও ${3 - activeCoordsCount}টি প্রয়োজন`
                : `Need ${3 - activeCoordsCount} more`
              : isBn
                ? "সম্পূর্ণের জন্য প্রস্তুত"
                : "Ready to close"}
          </span>
        )}
      </div>

      {/* Interactive Map Canvas */}
      {mapElement}

      {/* Status & Validation Alerts */}
      {isAreaExceeded && (
        <Alert
          type="error"
          showIcon
          message={
            <span className="text-xs font-semibold">
              {isBn ? "অনুমোদিত সর্বোচ্চ সীমা অতিক্রম করেছে" : "Area limit exceeded"}
            </span>
          }
          description={
            <span className="text-xs">
              {isBn
                ? `আয়তন ${areaKm2} বর্গকিমি। সর্বোচ্চ অনুমোদিত সীমা ২৫ বর্গকিমি। শীর্ষবিন্দুগুলো সংকুচিত করুন।`
                : `Your geofence area is ${areaKm2} km², exceeding the 25 km² limit.`}
            </span>
          }
          className="!rounded-xl"
        />
      )}

      {createSuccess && (
        <Alert
          type="success"
          showIcon
          closable
          onClose={onDismissSuccess}
          message={<span className="text-xs font-medium">{createSuccess}</span>}
          className="!rounded-xl"
        />
      )}

      {createError && (
        <Alert
          type="error"
          showIcon
          closable
          onClose={onDismissError}
          message={<span className="text-xs font-medium">{createError}</span>}
          className="!rounded-xl"
        />
      )}

      {/* Save Zone Form */}
      <form onSubmit={onSubmit} className="space-y-3 pt-1">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#334155]">
            {isBn ? "জোনের নাম" : "Zone name"}
          </label>
          <Input
            placeholder={
              isBn ? "যেমন: বাসা ও অফিস যাতায়াত রুট" : "e.g. Home & Office Commute"
            }
            value={zoneName}
            onChange={(e) => onZoneNameChange(e.target.value)}
            required
          />
        </div>

        <Button
          htmlType="submit"
          loading={isCreating}
          disabled={isCreating || isAreaExceeded || zonesCount >= 5}
          className="w-full dz-btn-info !min-h-[42px]"
          icon={<PlusCircle className="w-4 h-4" strokeWidth={1.5} />}
        >
          {isCreating
            ? isBn
              ? "জোন সংরক্ষণ হচ্ছে..."
              : "Saving zone..."
            : zonesCount >= 5
              ? isBn
                ? "জোন কোটা পূর্ণ (সর্বোচ্চ ৫টি)"
                : "Zone quota reached (max 5)"
              : isBn
                ? "অ্যালার্ট জোন সংরক্ষণ করুন"
                : "Save geofence zone"}
        </Button>
      </form>
    </section>
  );
}
