"use client";

import React from "react";
import { Badge, Button, Checkbox, Divider, Input, Segmented, Select, Tag } from "antd";
import {
  AlertTriangle,
  ChevronDown,
  Clock,
  Layers,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Sunset,
  Users,
} from "lucide-react";
import { formatTimeTo12Hour } from "@repo/shared";
import {
  CATEGORY_TABS,
  SEVERITY_OPTIONS,
  type SortOption,
  type TimeFilterMode,
  type UserTypeFilter,
} from "./feedTypes";

type TimePresetKey = "ALL" | "NIGHT" | "DAY" | "EVENING" | "LATE_NIGHT" | "CUSTOM";

interface FeedFiltersProps {
  isBn: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  sortBy: SortOption;
  onSortChange: (val: SortOption) => void;
  categoryFilter: string;
  onSelectCategory: (catId: string) => void;
  userTypeFilter: UserTypeFilter;
  onUserTypeChange: (val: UserTypeFilter) => void;
  severityFilter: string;
  onSeverityChange: (val: string) => void;
  timeFilterMode: TimeFilterMode;
  onTimeFilterModeChange: (mode: TimeFilterMode) => void;
  customStartTime: string;
  onCustomStartTimeChange: (val: string) => void;
  customEndTime: string;
  onCustomEndTimeChange: (val: string) => void;
  includeContinuous: boolean;
  onIncludeContinuousChange: (val: boolean) => void;
  onApplyTimePreset: (start: string, end: string, mode: TimeFilterMode) => void;
  isFilterMenuOpen: boolean;
  onToggleFilterMenu: () => void;
  onCloseFilterMenu: () => void;
  hasActiveFilters: boolean;
  activeFiltersCount: number;
  onResetFilters: () => void;
  matchingCount: number;
  isAuthenticatedUser: boolean;
}

export default function FeedFilters({
  isBn,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  categoryFilter,
  onSelectCategory,
  userTypeFilter,
  onUserTypeChange,
  severityFilter,
  onSeverityChange,
  timeFilterMode,
  onTimeFilterModeChange,
  customStartTime,
  onCustomStartTimeChange,
  customEndTime,
  onCustomEndTimeChange,
  includeContinuous,
  onIncludeContinuousChange,
  onApplyTimePreset,
  isFilterMenuOpen,
  onToggleFilterMenu,
  onCloseFilterMenu,
  hasActiveFilters,
  activeFiltersCount,
  onResetFilters,
  matchingCount,
  isAuthenticatedUser,
}: FeedFiltersProps) {
  const sortOptions = [
    { value: "NEWEST", label: isBn ? "সর্বশেষ প্রকাশিত" : "Newest first" },
    { value: "MOST_UPVOTED", label: isBn ? "সর্বাধিক সমর্থিত" : "Most upvoted" },
    { value: "SEVERITY_HIGH", label: isBn ? "উচ্চ বিপদ আগে" : "Highest severity" },
  ];

  const userSourceOptions = [
    { value: "ALL", label: isBn ? "সকল ব্যবহারকারী ও উৎস" : "All users & sources" },
    { value: "CITIZEN", label: isBn ? "নাগরিক রিপোর্ট" : "Citizen reports" },
    { value: "PRESS", label: isBn ? "সংবাদ মাধ্যম" : "Press & news media" },
    { value: "VERIFIED_RESPONDER", label: isBn ? "যাচাইকৃত রেসপন্ডার" : "Verified responders" },
    ...(isAuthenticatedUser
      ? [{ value: "MY_REPORTS", label: isBn ? "আমার রিপোর্ট" : "My reports" }]
      : []),
  ];

  const categoryOptions = CATEGORY_TABS.map((tab) => ({
    value: tab.id,
    label: isBn ? tab.labelBn : tab.labelEn,
  }));

  const currentTimePresetKey: TimePresetKey =
    timeFilterMode === "ALL"
      ? "ALL"
      : timeFilterMode === "NIGHT"
        ? "NIGHT"
        : timeFilterMode === "DAY"
          ? "DAY"
          : customStartTime === "18:00" && customEndTime === "22:00"
            ? "EVENING"
            : customStartTime === "22:00" && customEndTime === "04:00"
              ? "LATE_NIGHT"
              : "CUSTOM";

  const handleTimePresetSelect = (preset: TimePresetKey) => {
    switch (preset) {
      case "ALL":
        onTimeFilterModeChange("ALL");
        break;
      case "NIGHT":
        onApplyTimePreset("18:00", "06:00", "NIGHT");
        break;
      case "DAY":
        onApplyTimePreset("06:00", "18:00", "DAY");
        break;
      case "EVENING":
        onApplyTimePreset("18:00", "22:00", "CUSTOM");
        break;
      case "LATE_NIGHT":
        onApplyTimePreset("22:00", "04:00", "CUSTOM");
        break;
      case "CUSTOM":
        onTimeFilterModeChange("CUSTOM");
        break;
    }
  };

  const timePresetItems: { value: TimePresetKey; label: string; icon: React.ReactNode }[] = [
    {
      value: "ALL",
      label: isBn ? "সার্বক্ষণিক (২৪ ঘণ্টা)" : "All day (24h)",
      icon: <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "NIGHT",
      label: isBn ? "রাত (৬টা–৬টা)" : "Night (6PM–6AM)",
      icon: <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "DAY",
      label: isBn ? "দিন (৬টা–৬টা)" : "Day (6AM–6PM)",
      icon: <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "EVENING",
      label: isBn ? "সন্ধ্যা (৬টা–১০টা)" : "Evening (6PM–10PM)",
      icon: <Sunset className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "LATE_NIGHT",
      label: isBn ? "গভীর রাত (১০টা–৪টা)" : "Late night (10PM–4AM)",
      icon: <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
    {
      value: "CUSTOM",
      label: isBn ? "কাস্টম সময়" : "Custom",
      icon: <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />,
    },
  ];

  const userFilterLabel =
    userSourceOptions.find((opt) => opt.value === userTypeFilter)?.label || userTypeFilter;
  const categoryFilterLabel =
    categoryOptions.find((opt) => opt.value === categoryFilter)?.label || categoryFilter;
  const severityFilterLabel =
    SEVERITY_OPTIONS.find((s) => s.id === severityFilter)?.[isBn ? "labelBn" : "labelEn"] ||
    severityFilter;

  return (
    <section
      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 mb-5 space-y-3"
      aria-label={isBn ? "অনুসন্ধান ও ফিল্টার" : "Search and filters"}
    >
      {/* Primary Command Row */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <div className="flex-1 min-w-[200px]">
          <Input
            allowClear
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            prefix={<Search className="w-4 h-4 text-[#475569] mr-1" strokeWidth={1.5} />}
            placeholder={
              isBn
                ? "শিরোনাম, এলাকা বা উৎস দিয়ে খুঁজুন"
                : "Search keyword, district, landmark, or press source"
            }
            aria-label={isBn ? "বিপদ খুঁজুন" : "Search incidents"}
          />
        </div>

        <div className="hidden sm:block w-44 shrink-0">
          <Select
            value={sortBy}
            onChange={(val) => onSortChange(val)}
            options={sortOptions}
            className="w-full"
            aria-label={isBn ? "সাজানোর ক্রম" : "Sort order"}
          />
        </div>

        <Button
          type={isFilterMenuOpen || activeFiltersCount > 0 ? "default" : "default"}
          onClick={onToggleFilterMenu}
          aria-expanded={isFilterMenuOpen}
          aria-label={isBn ? "ফিল্টার সিস্টেম খুলুন" : "Toggle filters"}
          className={`shrink-0 ${
            isFilterMenuOpen || activeFiltersCount > 0
              ? "!border-[#0F172A] !text-[#0F172A] !bg-[#F8FAFC]"
              : ""
          }`}
          icon={<SlidersHorizontal className="w-4 h-4" strokeWidth={1.5} />}
        >
          <span className="inline-flex items-center gap-1.5">
            <span>{isBn ? "ফিল্টার" : "Filters"}</span>
            {activeFiltersCount > 0 && (
              <Badge
                count={activeFiltersCount}
                color="#C81E1E"
                style={{ fontSize: 11, fontWeight: 600 }}
              />
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#475569] transition-transform duration-150 ${
                isFilterMenuOpen ? "rotate-180" : ""
              }`}
              strokeWidth={1.5}
            />
          </span>
        </Button>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-xs font-medium text-[#475569] mr-1">
            {isBn ? "সক্রিয়:" : "Active:"}
          </span>

          {categoryFilter !== "ALL" && (
            <Tag
              closable
              onClose={() => onSelectCategory("ALL")}
              className="!inline-flex !items-center !gap-1 !bg-[#F1F5F9] !border-[#CBD5E1] !text-[#0F172A] !m-0"
            >
              <Layers className="w-3 h-3 text-[#334155]" strokeWidth={1.5} />
              <span>{categoryFilterLabel}</span>
            </Tag>
          )}

          {userTypeFilter !== "ALL" && (
            <Tag
              closable
              onClose={() => onUserTypeChange("ALL")}
              className="!inline-flex !items-center !gap-1 !bg-[#EFF6FF] !border-[#BFDBFE] !text-[#1E40AF] !m-0"
            >
              <Users className="w-3 h-3" strokeWidth={1.5} />
              <span>{userFilterLabel}</span>
            </Tag>
          )}

          {severityFilter !== "ALL" && (
            <Tag
              closable
              onClose={() => onSeverityChange("ALL")}
              className="!inline-flex !items-center !gap-1 !bg-[#FEF2F2] !border-[#FECACA] !text-[#B91C1C] !m-0"
            >
              <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
              <span>
                {severityFilterLabel} {isBn ? "ঝুঁকি" : "risk"}
              </span>
            </Tag>
          )}

          {timeFilterMode !== "ALL" && (
            <Tag
              closable
              onClose={() => onTimeFilterModeChange("ALL")}
              className="!inline-flex !items-center !gap-1 !bg-[#EEF2FF] !border-[#C7D2FE] !text-[#3730A3] !m-0"
            >
              <Clock className="w-3 h-3" strokeWidth={1.5} />
              <span>
                {timeFilterMode === "NIGHT"
                  ? isBn
                    ? "রাত (৬টা–৬টা)"
                    : "Night (6PM–6AM)"
                  : timeFilterMode === "DAY"
                    ? isBn
                      ? "দিন (৬টা–৬টা)"
                      : "Daytime (6AM–6PM)"
                    : `${formatTimeTo12Hour(customStartTime)} – ${formatTimeTo12Hour(customEndTime)}`}
              </span>
            </Tag>
          )}

          {searchQuery.trim() && (
            <Tag
              closable
              onClose={() => onSearchChange("")}
              className="!inline-flex !items-center !gap-1 !bg-[#F8FAFC] !border-[#CBD5E1] !text-[#0F172A] !m-0"
            >
              <Search className="w-3 h-3 text-[#475569]" strokeWidth={1.5} />
              <span className="max-w-[140px] truncate">&ldquo;{searchQuery}&rdquo;</span>
            </Tag>
          )}

          <Button
            type="link"
            size="small"
            onClick={onResetFilters}
            className="!px-1.5 !h-auto !text-xs !text-[#B91C1C]"
            icon={<RotateCcw className="w-3 h-3" strokeWidth={1.5} />}
          >
            {isBn ? "সব মুছুন" : "Clear all"}
          </Button>
        </div>
      )}

      {/* Expandable Filter Panel */}
      {isFilterMenuOpen && (
        <div className="pt-3 border-t border-[#E2E8F0] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Reporter / Source */}
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-medium text-[#334155] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                <span>{isBn ? "ব্যবহারকারী বা উৎস" : "Reporter source"}</span>
              </label>
              <Select
                value={userTypeFilter}
                onChange={(val) => onUserTypeChange(val)}
                options={userSourceOptions}
                className="w-full"
                aria-label={isBn ? "ব্যবহারকারী বা উৎস ফিল্টার" : "Filter by reporter source"}
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-medium text-[#334155] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                <span>{isBn ? "বিপদের ধরন (ক্যাটাগরি)" : "Incident category"}</span>
              </label>
              <Select
                value={categoryFilter}
                onChange={(val) => onSelectCategory(val)}
                options={categoryOptions}
                className="w-full"
                aria-label={isBn ? "বিপদের ধরন ফিল্টার" : "Filter by incident category"}
              />
            </div>

            {/* Severity */}
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-medium text-[#334155] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                <span>{isBn ? "ঝুঁকির মাত্রা" : "Threat severity"}</span>
              </label>
              <Segmented
                block
                value={severityFilter}
                onChange={(val) => onSeverityChange(String(val))}
                options={SEVERITY_OPTIONS.map((opt) => ({
                  value: opt.id,
                  label: isBn ? opt.labelBn : opt.labelEn,
                }))}
              />
            </div>

            {/* Mobile Sort Order (shown below sm) */}
            <div className="space-y-1.5 sm:hidden min-w-0">
              <label className="text-xs font-medium text-[#334155] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                <span>{isBn ? "সাজানোর ক্রম" : "Sort order"}</span>
              </label>
              <Select
                value={sortBy}
                onChange={(val) => onSortChange(val)}
                options={sortOptions}
                className="w-full"
                aria-label={isBn ? "সাজানোর ক্রম" : "Sort order"}
              />
            </div>
          </div>

          {/* Time Window Selector: Select on < md (390px/768px overflow safety), Segmented on md+ */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-[#334155] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                <span>{isBn ? "বিপদের সময়সীমা" : "Danger schedule & active hours"}</span>
              </label>
              {timeFilterMode !== "ALL" && (
                <span
                  className="text-xs font-medium text-[#3730A3] bg-[#EEF2FF] border border-[#C7D2FE] px-2 py-0.5 rounded-md tabular-nums"
                  style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                >
                  {timeFilterMode === "NIGHT"
                    ? isBn
                      ? "রাত ৬:০০ PM — সকাল ৬:০০ AM"
                      : "06:00 PM — 06:00 AM (BST)"
                    : timeFilterMode === "DAY"
                      ? isBn
                        ? "সকাল ৬:০০ AM — সন্ধ্যা ৬:০০ PM"
                        : "06:00 AM — 06:00 PM (BST)"
                      : `${formatTimeTo12Hour(customStartTime)} — ${formatTimeTo12Hour(customEndTime)} (BST)`}
                </span>
              )}
            </div>

            {/* Mobile & Tablet (< md): Responsive Select prevents Bengali text clipping at 390px */}
            <div className="md:hidden">
              <Select
                value={currentTimePresetKey}
                onChange={(val) => handleTimePresetSelect(val as TimePresetKey)}
                options={timePresetItems.map((item) => ({
                  value: item.value,
                  label: item.label,
                }))}
                className="w-full"
                aria-label={isBn ? "সময়সীমা নির্বাচন করুন" : "Select time window"}
              />
            </div>

            {/* Desktop (md+): Clean Ant Design Segmented control */}
            <div className="hidden md:block overflow-x-auto">
              <Segmented
                value={currentTimePresetKey}
                onChange={(val) => handleTimePresetSelect(val as TimePresetKey)}
                options={timePresetItems.map((item) => ({
                  value: item.value,
                  label: (
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                  ),
                }))}
              />
            </div>

            {timeFilterMode !== "ALL" && (
              <div className="pt-2 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-[#475569] block">
                        {isBn ? "শুরুর সময়" : "Start time"}
                      </span>
                      <span
                        className="text-xs font-semibold text-[#0F172A] tabular-nums"
                        style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                      >
                        {formatTimeTo12Hour(customStartTime)}
                      </span>
                    </div>
                    <input
                      type="time"
                      value={customStartTime}
                      onChange={(e) => {
                        onCustomStartTimeChange(e.target.value);
                        onTimeFilterModeChange("CUSTOM");
                      }}
                      className="h-8 px-2 bg-white border border-[#CBD5E1] rounded-md text-xs font-medium text-[#0F172A] cursor-pointer"
                      aria-label={isBn ? "শুরুর সময় নির্বাচন করুন" : "Select start time"}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-[#475569] block">
                        {isBn ? "শেষ সময়" : "End time"}
                      </span>
                      <span
                        className="text-xs font-semibold text-[#0F172A] tabular-nums"
                        style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                      >
                        {formatTimeTo12Hour(customEndTime)}
                      </span>
                    </div>
                    <input
                      type="time"
                      value={customEndTime}
                      onChange={(e) => {
                        onCustomEndTimeChange(e.target.value);
                        onTimeFilterModeChange("CUSTOM");
                      }}
                      className="h-8 px-2 bg-white border border-[#CBD5E1] rounded-md text-xs font-medium text-[#0F172A] cursor-pointer"
                      aria-label={isBn ? "শেষ সময় নির্বাচন করুন" : "Select end time"}
                    />
                  </div>
                </div>

                <Checkbox
                  checked={includeContinuous}
                  onChange={(e) => onIncludeContinuousChange(e.target.checked)}
                >
                  <span className="text-xs text-[#334155]">
                    {isBn
                      ? "সার্বক্ষণিক (২৪ ঘণ্টা) চলমান ঝুঁকিও অন্তর্ভুক্ত রাখুন"
                      : "Include 24/7 continuous hazards"}
                  </span>
                </Checkbox>
              </div>
            )}
          </div>

          <Divider className="!my-2" />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#475569] tabular-nums">
              {isBn
                ? `${matchingCount}টি ফলাফল পাওয়া গেছে`
                : `${matchingCount} matching incident(s)`}
            </span>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button size="small" onClick={onResetFilters}>
                  {isBn ? "রিসেট করুন" : "Reset all"}
                </Button>
              )}
              <Button
                type="primary"
                size="small"
                onClick={onCloseFilterMenu}
                className="!bg-[#0F172A] !border-[#0F172A]"
              >
                {isBn ? "প্রয়োগ ও সম্পন্ন" : "Done"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
