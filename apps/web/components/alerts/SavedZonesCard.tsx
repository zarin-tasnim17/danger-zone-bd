"use client";

import React from "react";
import { Button, Empty, Popconfirm, Skeleton, Tag } from "antd";
import { MapPin, RefreshCw, Trash2 } from "lucide-react";

export interface SavedAlertZone {
  id: string;
  name: string;
  userId: string;
  area?: {
    type: string;
    coordinates: [number, number][][];
  };
  coordinates?: [number, number][];
  createdAt: string;
}

interface SavedZonesCardProps {
  isBn: boolean;
  zones: SavedAlertZone[];
  isLoading: boolean;
  selectedZoneId: string | null;
  deletingId: string | null;
  calculateAreaKm2: (coords: [number, number][]) => number;
  onRefresh: () => void;
  onSelectZone: (zone: SavedAlertZone) => void;
  onDeleteZone: (id: string, name: string) => void;
}

export default function SavedZonesCard({
  isBn,
  zones,
  isLoading,
  selectedZoneId,
  deletingId,
  calculateAreaKm2,
  onRefresh,
  onSelectZone,
  onDeleteZone,
}: SavedZonesCardProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EEF1F5]">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          {isBn
            ? `আমার সংরক্ষিত জোন (${zones.length}/৫)`
            : `My active zones (${zones.length}/5)`}
        </h3>
        <Button
          size="small"
          onClick={onRefresh}
          loading={isLoading}
          icon={<RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />}
        >
          {isBn ? "রিফ্রেশ" : "Refresh"}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2].map((n) => (
            <div key={n} className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-2">
              <Skeleton active title={{ width: "60%" }} paragraph={{ rows: 1, width: "45%" }} />
            </div>
          ))}
        </div>
      ) : zones.length === 0 ? (
        <div className="py-4">
          <Empty
            image={
              <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#475569]">
                <MapPin className="w-5 h-5" strokeWidth={1.5} />
              </div>
            }
            imageStyle={{ height: 44 }}
            description={
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0F172A]">
                  {isBn ? "কোনো সক্রিয় অ্যালার্ট জোন নেই" : "No active alert zones"}
                </p>
                <p className="text-xs text-[#475569] max-w-xs mx-auto">
                  {isBn
                    ? "মানচিত্রে ক্লিক করে আপনার প্রথম নিরাপত্তা জোন তৈরি করুন।"
                    : "Click vertices on the map to create your first monitored perimeter."}
                </p>
              </div>
            }
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {zones.map((zone) => {
            const rawCoords = zone.area?.coordinates?.[0] || zone.coordinates || [];
            const count = rawCoords.length;
            const zoneArea = calculateAreaKm2(rawCoords);
            const isSelected = selectedZoneId === zone.id;

            return (
              <div
                key={zone.id}
                onClick={() => onSelectZone(zone)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                  isSelected
                    ? "bg-[#EFF6FF]/60 border-[#1D4ED8] ring-1 ring-[#1D4ED8]"
                    : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="text-sm font-semibold text-[#0F172A] break-words">
                        {zone.name}
                      </h4>
                      {isSelected && (
                        <Tag className="!m-0 !bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE] !font-medium">
                          {isBn ? "নির্বাচিত" : "Selected"}
                        </Tag>
                      )}
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums"
                      style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                    >
                      <span>
                        {isBn ? `${count}টি বিন্দু` : `${count} vertices`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1D4ED8]">~{zoneArea} km²</span>
                    </div>
                  </div>

                  <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                    <Popconfirm
                      title={isBn ? "অ্যালার্ট জোন মুছে ফেলবেন?" : "Delete this alert zone?"}
                      description={zone.name}
                      okText={isBn ? "মুছুন" : "Delete"}
                      cancelText={isBn ? "বাতিল" : "Cancel"}
                      okButtonProps={{ danger: true }}
                      zIndex={1100}
                      onConfirm={(e) => {
                        e?.stopPropagation();
                        onDeleteZone(zone.id, zone.name);
                      }}
                      onCancel={(e) => e?.stopPropagation()}
                    >
                      <Button
                        size="small"
                        danger
                        type="text"
                        loading={deletingId === zone.id}
                        onClick={(e) => e.stopPropagation()}
                        icon={<Trash2 className="w-4 h-4" strokeWidth={1.5} />}
                        aria-label={isBn ? "জোন মুছুন" : "Delete Zone"}
                      />
                    </Popconfirm>
                  </div>
                </div>

                <div
                  className="pt-2 border-t border-[#EEF1F5] flex items-center justify-between gap-2 text-xs text-[#475569] tabular-nums"
                  style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                >
                  <span>ID: {zone.id.substring(0, 8)}</span>
                  <span>
                    {new Date(zone.createdAt).toLocaleDateString(
                      isBn ? "bn-BD" : "en-US",
                      { month: "short", day: "numeric", year: "numeric" }
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
