"use client";

import React from "react";
import { Badge, Button, Empty, Tag } from "antd";
import { AlertTriangle, MapPin, ShieldAlert, Volume2 } from "lucide-react";

export interface GeofenceIncidentItem {
  id: string;
  title: string;
  description?: string;
  category?: string;
  severity?: string;
  coordinates?: { lat: number; lng: number };
  zoneName?: string;
  receivedAt?: string;
}

interface GeofenceIncidentsCardProps {
  isBn: boolean;
  incidents: GeofenceIncidentItem[];
  selectedZoneId: string | null;
  onSoundTopAlert: () => void;
  onSoundItemAlert: (item: GeofenceIncidentItem) => void;
  onFocusMap: (lat: number, lng: number) => void;
}

export default function GeofenceIncidentsCard({
  isBn,
  incidents,
  selectedZoneId,
  onSoundTopAlert,
  onSoundItemAlert,
  onFocusMap,
}: GeofenceIncidentsCardProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EEF1F5]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            {isBn ? "বলয়ের অভ্যন্তরীণ বিপদ" : "Geofence incidents"}
          </h3>
          <Badge
            count={incidents.length}
            showZero
            color={incidents.length > 0 ? "#C81E1E" : "#475569"}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedZoneId && (
            <span className="text-xs text-[#475569]">
              {isBn ? "নির্বাচিত জোন" : "Filtered by zone"}
            </span>
          )}
          {incidents.length > 0 && (
            <Button
              size="small"
              type="primary"
              onClick={onSoundTopAlert}
              icon={<Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
              title={
                isBn
                  ? "সক্রিয় বিপদের জন্য অ্যালার্ট বাজান"
                  : "Sound alarm for active incidents"
              }
            >
              {isBn ? "অ্যালার্ট বাজান" : "Sound alert"}
            </Button>
          )}
        </div>
      </div>

      {incidents.length === 0 ? (
        <div className="py-4">
          <Empty
            image={
              <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#475569]">
                <ShieldAlert className="w-5 h-5" strokeWidth={1.5} />
              </div>
            }
            imageStyle={{ height: 44 }}
            description={
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0F172A]">
                  {isBn ? "বলয়ের ভেতরে কোনো বিপদ নেই" : "No incidents inside perimeter"}
                </p>
                <p className="text-xs text-[#475569] max-w-xs mx-auto leading-relaxed">
                  {isBn
                    ? "আপনার নিরাপত্তা জোনের ভেতরে কোনো রিপোর্ট যুক্ত হলে তাৎক্ষণিকভাবে এখানে দেখা যাবে।"
                    : "Reports that fall inside your monitored zones appear here in real time."}
                </p>
              </div>
            }
          />
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
          {incidents.map((alert) => {
            const isHigh =
              (alert.severity || "").toUpperCase() === "HIGH" ||
              (alert.severity || "").toLowerCase() === "critical";

            return (
              <article
                key={alert.id}
                onClick={() => {
                  if (alert.coordinates?.lat && alert.coordinates?.lng) {
                    onFocusMap(alert.coordinates.lat, alert.coordinates.lng);
                  }
                }}
                className={`p-3.5 rounded-xl border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white transition-colors cursor-pointer space-y-2.5 ${
                  isHigh ? "border-l-[3px] border-l-[#C81E1E]" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isHigh ? "text-[#C81E1E]" : "text-[#B45309]"
                      }`}
                      strokeWidth={1.5}
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#0F172A] break-words">
                          {alert.title}
                        </span>
                        {alert.severity && (
                          <Tag
                            className={`!m-0 !font-semibold ${
                              isHigh
                                ? "!bg-[#FEF2F2] !text-[#B91C1C] !border-[#FECACA]"
                                : "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]"
                            }`}
                          >
                            {alert.severity}
                          </Tag>
                        )}
                        {alert.category && (
                          <Tag className="!m-0 !bg-[#F8FAFC] !text-[#334155] !border-[#E2E8F0]">
                            {alert.category}
                          </Tag>
                        )}
                      </div>

                      {alert.description && alert.description !== alert.title && (
                        <p className="text-xs text-[#334155] line-clamp-2 break-words">
                          {alert.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {alert.receivedAt && (
                    <span
                      className="text-xs text-[#475569] tabular-nums shrink-0"
                      style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                    >
                      {alert.receivedAt}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF1F5]">
                  {alert.zoneName ? (
                    <Tag className="!m-0 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-medium">
                      {isBn ? `জোন: ${alert.zoneName}` : `Zone: ${alert.zoneName}`}
                    </Tag>
                  ) : (
                    <span />
                  )}

                  <div
                    className="flex items-center gap-2 ml-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSoundItemAlert(alert);
                      }}
                      className="!text-[#B91C1C] !border-[#FECACA] !bg-[#FEF2F2] hover:!bg-[#FEE2E2]"
                      icon={<Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      title={
                        isBn
                          ? "সাউন্ড ও নোটিফিকেশন বাজান"
                          : "Play sound & notification"
                      }
                    >
                      {isBn ? "সাউন্ড অ্যালার্ট" : "Sound alert"}
                    </Button>

                    {alert.coordinates?.lat && alert.coordinates?.lng && (
                      <Button
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFocusMap(alert.coordinates!.lat, alert.coordinates!.lng);
                        }}
                        className="!text-[#1D4ED8] !border-[#BFDBFE]"
                        icon={<MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      >
                        {isBn ? "মানচিত্রে দেখুন" : "View on map"}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
