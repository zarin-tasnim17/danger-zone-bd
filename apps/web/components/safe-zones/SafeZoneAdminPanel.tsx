"use client";

import React from "react";
import { Alert, Button, Input, Select, Tag } from "antd";
import { ChevronRight, PlusCircle } from "lucide-react";
import type { SafeZoneType } from "@repo/shared";

interface SafeZoneAdminPanelProps {
  isBn: boolean;
  showAdminDrawer: boolean;
  onToggleDrawer: () => void;
  newName: string;
  onNewNameChange: (val: string) => void;
  newType: SafeZoneType;
  onNewTypeChange: (val: SafeZoneType) => void;
  newLat: string;
  onNewLatChange: (val: string) => void;
  newLng: string;
  onNewLngChange: (val: string) => void;
  isCreating: boolean;
  createSuccess: string | null;
  createError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export default function SafeZoneAdminPanel({
  isBn,
  showAdminDrawer,
  onToggleDrawer,
  newName,
  onNewNameChange,
  newType,
  onNewTypeChange,
  newLat,
  onNewLatChange,
  newLng,
  onNewLngChange,
  isCreating,
  createSuccess,
  createError,
  onSubmit,
}: SafeZoneAdminPanelProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggleDrawer}
        className="w-full min-h-[48px] px-4 py-3 bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-between gap-3 text-left transition-colors border-b border-[#E2E8F0] cursor-pointer"
        aria-expanded={showAdminDrawer}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <PlusCircle className="w-4 h-4 text-[#1D4ED8] shrink-0" strokeWidth={1.5} />
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-[#0F172A] truncate">
              {isBn ? "নিরাপদ আশ্রয়স্থল সংযোজন" : "Manage verified safe shelters"}
            </h3>
            <p className="text-xs text-[#475569] truncate">
              {isBn
                ? "নতুন অনুমোদিত আশ্রয়স্থল ডিরেক্টরিতে যুক্ত করুন"
                : "Add a verified shelter entry to the directory"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Tag className="!m-0 !bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE] !font-semibold">
            {isBn ? "অ্যাডমিন" : "Admin"}
          </Tag>
          <ChevronRight
            className={`w-4 h-4 text-[#475569] transition-transform ${
              showAdminDrawer ? "rotate-90" : ""
            }`}
            strokeWidth={1.5}
          />
        </div>
      </button>

      {showAdminDrawer && (
        <div className="p-4 sm:p-5 space-y-4">
          {createSuccess && (
            <Alert type="success" showIcon message={<span className="text-xs">{createSuccess}</span>} />
          )}

          {createError && (
            <Alert type="error" showIcon message={<span className="text-xs">{createError}</span>} />
          )}

          <form
            onSubmit={onSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                {isBn ? "আশ্রয়স্থলের নাম" : "Shelter name"}
              </label>
              <Input
                placeholder="e.g. Uttara Model Police Outpost"
                value={newName}
                onChange={(e) => onNewNameChange(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                {isBn ? "ধরণ" : "Category"}
              </label>
              <Select
                value={newType}
                onChange={(val) => onNewTypeChange(val)}
                className="w-full"
                options={[
                  { value: "HOSPITAL", label: isBn ? "হাসপাতাল" : "Hospital" },
                  { value: "POLICE_BOX", label: isBn ? "পুলিশ বক্স" : "Police Box" },
                  { value: "PHARMACY", label: isBn ? "২৪/৭ ফার্মেসি" : "Pharmacy" },
                ]}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                {isBn ? "অক্ষাংশ (Lat)" : "Latitude"}
              </label>
              <Input
                placeholder="23.8103"
                value={newLat}
                onChange={(e) => onNewLatChange(e.target.value)}
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                {isBn ? "দ্রাঘিমাংশ (Lng)" : "Longitude"}
              </label>
              <Input
                placeholder="90.4125"
                value={newLng}
                onChange={(e) => onNewLngChange(e.target.value)}
                required
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              />
            </div>

            <div className="flex items-end">
              <Button
                htmlType="submit"
                loading={isCreating}
                disabled={isCreating}
                className="w-full dz-btn-info !min-h-[38px]"
                icon={<PlusCircle className="w-4 h-4" strokeWidth={1.5} />}
              >
                {isCreating
                  ? isBn
                    ? "সংরক্ষণ..."
                    : "Saving..."
                  : isBn
                    ? "যুক্ত করুন"
                    : "Add shelter"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
