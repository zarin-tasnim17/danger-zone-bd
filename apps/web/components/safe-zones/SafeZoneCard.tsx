"use client";

import React from "react";
import { Button, Popconfirm, Tag, Tooltip } from "antd";
import { Check, Copy, ExternalLink, MapPin, Navigation, Trash2 } from "lucide-react";
import type { SafeZoneItem } from "@repo/shared";

interface SafeZoneCardProps {
  zone: SafeZoneItem;
  isBn: boolean;
  isSelected: boolean;
  isCopied: boolean;
  isAdmin: boolean;
  badgeLabel: string;
  badgeClass: string;
  Icon: React.ComponentType<{ className?: string }>;
  onSelect: (zone: SafeZoneItem) => void;
  onCopyCoords: (zone: SafeZoneItem) => void;
  onNavigateSafePath: (zone: SafeZoneItem) => void;
  onDelete: (id: string, name: string) => void;
}

export default function SafeZoneCard({
  zone,
  isBn,
  isSelected,
  isCopied,
  isAdmin,
  badgeLabel,
  badgeClass,
  Icon,
  onSelect,
  onCopyCoords,
  onNavigateSafePath,
  onDelete,
}: SafeZoneCardProps) {
  const displayName = isBn && zone.nameBn ? zone.nameBn : zone.name;
  const hasDistance = zone.distanceMeters !== undefined && zone.distanceMeters !== null;
  const formattedDistance = hasDistance
    ? Number(zone.distanceMeters) >= 1000
      ? `${(Number(zone.distanceMeters) / 1000).toFixed(1)} km`
      : `${Math.round(Number(zone.distanceMeters))} m`
    : null;

  return (
    <article
      onClick={() => onSelect(zone)}
      className={`bg-white border rounded-xl p-4 transition-colors cursor-pointer flex flex-col justify-between ${
        isSelected
          ? "border-[#1D4ED8] ring-1 ring-[#1D4ED8]"
          : "border-[#E2E8F0] hover:border-[#CBD5E1]"
      }`}
    >
      <div className="space-y-2.5">
        {/* Header: Category Tag, Distance Tag & Admin Delete */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-md border inline-flex items-center gap-1.5 ${badgeClass}`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{badgeLabel}</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
            {formattedDistance && (
              <Tag
                className="!m-0 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-semibold tabular-nums"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {formattedDistance} {isBn ? "দূরে" : "away"}
              </Tag>
            )}

            {isAdmin && (
              <Popconfirm
                title={isBn ? "আশ্রয়স্থল মুছে ফেলবেন?" : "Remove this safe shelter?"}
                description={displayName}
                okText={isBn ? "মুছুন" : "Delete"}
                cancelText={isBn ? "বাতিল" : "Cancel"}
                okButtonProps={{ danger: true }}
                onConfirm={(e) => {
                  e?.stopPropagation();
                  onDelete(zone.id, zone.name);
                }}
                onCancel={(e) => e?.stopPropagation()}
              >
                <Button
                  size="small"
                  danger
                  type="text"
                  onClick={(e) => e.stopPropagation()}
                  icon={<Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  aria-label={isBn ? "আশ্রয়স্থল মুছুন" : "Delete Shelter"}
                />
              </Popconfirm>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm sm:text-base font-semibold text-[#0F172A] leading-snug break-words">
          {displayName}
        </h3>

        {/* Coordinates & Copy */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className="inline-flex items-center gap-1.5 tabular-nums min-w-0"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            <MapPin className="w-3.5 h-3.5 text-[#475569] shrink-0" strokeWidth={1.5} />
            <span>
              {zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)}
            </span>
          </span>

          <Button
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onCopyCoords(zone);
            }}
            className="!text-xs !text-[#334155]"
            icon={
              isCopied ? (
                <Check className="w-3 h-3 text-[#047857]" strokeWidth={1.5} />
              ) : (
                <Copy className="w-3 h-3 text-[#475569]" strokeWidth={1.5} />
              )
            }
          >
            {isCopied ? (isBn ? "কপি হয়েছে" : "Copied") : isBn ? "কপি" : "Copy"}
          </Button>
        </div>
      </div>

      {/* Primary Emergency Actions (>= 40px tap targets) */}
      <div
        className="mt-3.5 pt-3 border-t border-[#EEF1F5] flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onNavigateSafePath(zone);
          }}
          className="flex-1 dz-btn-info !min-h-[40px]"
          icon={<Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />}
        >
          {isBn ? "নিরাপদ পথ দেখুন" : "Safe path"}
        </Button>

        <Tooltip title={isBn ? "গুগল ম্যাপে দিকনির্দেশনা" : "Open Google Maps Directions"}>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${zone.latitude},${zone.longitude}`}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={isBn ? "গুগল ম্যাপে খুলুন" : "Open Google Maps Directions"}
          >
            <Button
              className="!min-w-[40px] !min-h-[40px]"
              icon={<ExternalLink className="w-4 h-4 text-[#334155]" strokeWidth={1.5} />}
            />
          </a>
        </Tooltip>
      </div>
    </article>
  );
}
