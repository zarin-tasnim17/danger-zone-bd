"use client";

import React from "react";
import { Segmented, Select } from "antd";
import { BarChart3, ShieldAlert, Users, FileText } from "lucide-react";
import { AdminTab } from "./types";

interface AdminTabsNavProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  reportsCount: number;
  logsCount: number;
  isBn: boolean;
}

export default function AdminTabsNav({
  activeTab,
  onTabChange,
  reportsCount,
  logsCount,
  isBn,
}: AdminTabsNavProps) {
  const items = [
    {
      value: "overview" as const,
      label: isBn ? "সারাংশ ও ট্রেন্ড" : "Overview & Trends",
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      value: "reports" as const,
      label: isBn ? `রিপোর্ট (${reportsCount})` : `Reports (${reportsCount})`,
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      value: "users" as const,
      label: isBn ? "নাগরিক ও ব্যান" : "Citizens & Bans",
      icon: <Users className="w-4 h-4" />,
    },
    {
      value: "logs" as const,
      label: isBn ? `অডিট লগ (${logsCount})` : `Audit Logs (${logsCount})`,
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full">
      {/* Mobile selector (< md) */}
      <div className="md:hidden">
        <Select
          value={activeTab}
          onChange={(val) => onTabChange(val as AdminTab)}
          size="large"
          className="w-full"
          options={items.map((item) => ({
            value: item.value,
            label: (
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                {item.icon}
                <span>{item.label}</span>
              </span>
            ),
          }))}
        />
      </div>

      {/* Desktop / Tablet segmented control (md+) */}
      <div className="hidden md:block">
        <Segmented
          value={activeTab}
          onChange={(val) => onTabChange(val as AdminTab)}
          size="large"
          options={items.map((item) => ({
            value: item.value,
            label: (
              <span className="inline-flex items-center gap-2 px-1 py-0.5 font-semibold text-xs">
                {item.icon}
                <span>{item.label}</span>
              </span>
            ),
          }))}
        />
      </div>
    </div>
  );
}
