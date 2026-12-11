"use client";

import React from "react";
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
  X,
} from "lucide-react";
import { formatTimeTo12Hour } from "@repo/shared";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Separator } from "@/components/shadcn/separator";
import {
  CATEGORY_TABS,
  SEVERITY_OPTIONS,
  type SortOption,
  type TimeFilterMode,
  type UserTypeFilter,
} from "./feedTypes";

type TimePresetKey =
  | "ALL"
  | "NIGHT"
  | "DAY"
  | "EVENING"
  | "LATE_NIGHT"
  | "CUSTOM";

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
  onApplyTimePreset: (
    start: string,
    end: string,
    mode: TimeFilterMode
  ) => void;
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
  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "NEWEST", label: isBn ? "সর্বশেষ প্রকাশিত" : "Newest first" },
    {
      value: "MOST_UPVOTED",
      label: isBn ? "সর্বাধিক সমর্থিত" : "Most upvoted",
    },
    {
      value: "SEVERITY_HIGH",
      label: isBn ? "উচ্চ বিপদ আগে" : "Highest severity",
    },
  ];

  const userSourceOptions: { value: UserTypeFilter; label: string }[] = [
    {
      value: "ALL",
      label: isBn ? "সকল ব্যবহারকারী ও উৎস" : "All users & sources",
    },
    { value: "CITIZEN", label: isBn ? "নাগরিক রিপোর্ট" : "Citizen reports" },
    { value: "PRESS", label: isBn ? "সংবাদ মাধ্যম" : "Press & news media" },
    {
      value: "VERIFIED_RESPONDER",
      label: isBn ? "যাচাইকৃত রেসপন্ডার" : "Verified responders",
    },
    ...(isAuthenticatedUser
      ? [
          {
            value: "MY_REPORTS" as const,
            label: isBn ? "আমার রিপোর্ট" : "My reports",
          },
        ]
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

  const timePresetItems: {
    value: TimePresetKey;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "ALL",
      label: isBn ? "সার্বক্ষণিক (২৪ ঘণ্টা)" : "All day (24h)",
      icon: <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      value: "NIGHT",
      label: isBn ? "রাত (৬টা–৬টা)" : "Night (6PM–6AM)",
      icon: <Moon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      value: "DAY",
      label: isBn ? "দিন (৬টা–৬টা)" : "Day (6AM–6PM)",
      icon: <Sun className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      value: "EVENING",
      label: isBn ? "সন্ধ্যা (৬টা–১০টা)" : "Evening (6PM–10PM)",
      icon: <Sunset className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      value: "LATE_NIGHT",
      label: isBn ? "গভীর রাত (১০টা–৪টা)" : "Late night (10PM–4AM)",
      icon: <Moon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      value: "CUSTOM",
      label: isBn ? "কাস্টম সময়" : "Custom",
      icon: (
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
      ),
    },
  ];

  const userFilterLabel =
    userSourceOptions.find((opt) => opt.value === userTypeFilter)?.label ||
    userTypeFilter;
  const categoryFilterLabel =
    categoryOptions.find((opt) => opt.value === categoryFilter)?.label ||
    categoryFilter;
  const severityFilterLabel =
    SEVERITY_OPTIONS.find((s) => s.id === severityFilter)?.[
      isBn ? "labelBn" : "labelEn"
    ] || severityFilter;

  const selectClass = `w-full min-h-[40px] px-3.5 py-2 rounded-full border-0 bg-[var(--surface-recessed)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#09090B] cursor-pointer ${
    isBn ? "leading-[1.55]" : "leading-normal"
  }`;

  return (
    <section
      className="bg-white rounded-2xl ring-1 ring-black/[0.06] p-3.5 sm:p-4 mb-5 space-y-3"
      aria-label={isBn ? "অনুসন্ধান ও ফিল্টার" : "Search and filters"}
    >
      {/* Primary Command Row */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] flex items-center">
          <Search
            className="w-4 h-4 text-[var(--ink-secondary)] absolute left-3.5 pointer-events-none"
            strokeWidth={1.75}
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              isBn
                ? "শিরোনাম, এলাকা বা উৎস দিয়ে খুঁজুন..."
                : "Search keyword, district, landmark, or press source..."
            }
            aria-label={isBn ? "বিপদ খুঁজুন" : "Search incidents"}
            className={`w-full min-h-[42px] pl-10 pr-9 rounded-full border-0 bg-[var(--surface-recessed)] text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] shadow-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
              isBn ? "leading-[1.55]" : ""
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-black/5 transition-colors cursor-pointer"
              aria-label={isBn ? "খোঁজা মুছুন" : "Clear search"}
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="hidden sm:block w-48 shrink-0">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label={isBn ? "সাজানোর ক্রম" : "Sort order"}
            className={selectClass}
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onToggleFilterMenu}
          aria-expanded={isFilterMenuOpen}
          aria-label={isBn ? "ফিল্টার সিস্টেম খুলুন" : "Toggle filters"}
          className={`shrink-0 rounded-full min-h-[42px] px-4 py-2 border-0 shadow-none font-semibold text-xs leading-[1.5] ${
            isFilterMenuOpen || activeFiltersCount > 0
              ? "bg-[#09090B] text-white hover:bg-[#27272A] hover:text-white"
              : "bg-[var(--surface-recessed)] text-[var(--ink-primary)] hover:bg-[#E4DFD5]"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>{isBn ? "ফিল্টার" : "Filters"}</span>
          {activeFiltersCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#C81E1E] text-white font-mono tabular-nums text-[11px] leading-none">
              {activeFiltersCount}
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              isFilterMenuOpen ? "rotate-180" : ""
            }`}
            strokeWidth={1.75}
          />
        </Button>
      </div>

      {/* Removable Active Filter Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className={`text-xs font-medium text-[var(--ink-secondary)] mr-1 ${
              isBn ? "leading-[1.55]" : ""
            }`}
          >
            {isBn ? "সক্রিয়:" : "Active:"}
          </span>

          {categoryFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => onSelectCategory("ALL")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[var(--surface-recessed)] text-[var(--ink-primary)] text-xs font-medium hover:bg-[#E4DFD5] transition-colors cursor-pointer ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <Layers className="w-3 h-3 text-[var(--ink-secondary)]" strokeWidth={1.75} />
              <span>{categoryFilterLabel}</span>
              <X className="w-3 h-3 text-[var(--ink-muted)]" strokeWidth={1.75} />
            </button>
          )}

          {userTypeFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => onUserTypeChange("ALL")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[#EFF6FF] ring-1 ring-[#BFDBFE] text-[#1E40AF] text-xs font-medium hover:bg-[#DBEAFE] transition-colors cursor-pointer ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <Users className="w-3 h-3" strokeWidth={1.75} />
              <span>{userFilterLabel}</span>
              <X className="w-3 h-3" strokeWidth={1.75} />
            </button>
          )}

          {severityFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => onSeverityChange("ALL")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[#FEF2F2] ring-1 ring-[#FECACA] text-[#991B1B] text-xs font-medium hover:bg-[#FEE2E2] transition-colors cursor-pointer ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <AlertTriangle className="w-3 h-3" strokeWidth={1.75} />
              <span>
                {severityFilterLabel} {isBn ? "ঝুঁকি" : "risk"}
              </span>
              <X className="w-3 h-3" strokeWidth={1.75} />
            </button>
          )}

          {timeFilterMode !== "ALL" && (
            <button
              type="button"
              onClick={() => onTimeFilterModeChange("ALL")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[#EFF6FF] ring-1 ring-[#BFDBFE] text-[#1E40AF] text-xs font-medium hover:bg-[#DBEAFE] transition-colors cursor-pointer ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <Clock className="w-3 h-3" strokeWidth={1.75} />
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
              <X className="w-3 h-3" strokeWidth={1.75} />
            </button>
          )}

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[var(--surface-recessed)] text-[var(--ink-primary)] text-xs font-medium hover:bg-[#E4DFD5] transition-colors cursor-pointer ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <Search className="w-3 h-3 text-[var(--ink-secondary)]" strokeWidth={1.75} />
              <span className="max-w-[140px] truncate">
                &ldquo;{searchQuery}&rdquo;
              </span>
              <X className="w-3 h-3 text-[var(--ink-muted)]" strokeWidth={1.75} />
            </button>
          )}

          <button
            type="button"
            onClick={onResetFilters}
            className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold text-[#C81E1E] hover:bg-[#FEF2F2] transition-colors cursor-pointer ${
              isBn ? "leading-[1.5]" : ""
            }`}
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
            <span>{isBn ? "সব মুছুন" : "Clear all"}</span>
          </button>
        </div>
      )}

      {/* Expandable Filter Tray (1px hairline divider, zero nested cards) */}
      {isFilterMenuOpen && (
        <div className="pt-3.5 space-y-4">
          <Separator className="bg-[var(--hairline)]" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Reporter / Source */}
            <div className="space-y-1.5 min-w-0">
              <label
                className={`text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 ${
                  isBn ? "leading-[1.55]" : ""
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[var(--ink-secondary)]" strokeWidth={1.75} />
                <span>{isBn ? "ব্যবহারকারী বা উৎস" : "Reporter source"}</span>
              </label>
              <select
                value={userTypeFilter}
                onChange={(e) =>
                  onUserTypeChange(e.target.value as UserTypeFilter)
                }
                aria-label={
                  isBn ? "ব্যবহারকারী বা উৎস ফিল্টার" : "Filter by reporter source"
                }
                className={selectClass}
              >
                {userSourceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="space-y-1.5 min-w-0">
              <label
                className={`text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 ${
                  isBn ? "leading-[1.55]" : ""
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[var(--ink-secondary)]" strokeWidth={1.75} />
                <span>
                  {isBn ? "বিপদের ধরন (ক্যাটাগরি)" : "Incident category"}
                </span>
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => onSelectCategory(e.target.value)}
                aria-label={
                  isBn ? "বিপদের ধরন ফিল্টার" : "Filter by incident category"
                }
                className={selectClass}
              >
                {categoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Severity Pill Track */}
            <div className="space-y-1.5 min-w-0">
              <label
                className={`text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 ${
                  isBn ? "leading-[1.55]" : ""
                }`}
              >
                <AlertTriangle
                  className="w-3.5 h-3.5 text-[var(--ink-secondary)]"
                  strokeWidth={1.75}
                />
                <span>{isBn ? "ঝুঁকির মাত্রা" : "Threat severity"}</span>
              </label>
              <div
                role="group"
                aria-label={isBn ? "ঝুঁকির মাত্রা" : "Threat severity"}
                className="flex items-center gap-1 p-1 rounded-full bg-[var(--surface-recessed)]"
              >
                {SEVERITY_OPTIONS.map((opt) => {
                  const isActive = severityFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSeverityChange(opt.id)}
                      className={`flex-1 px-2.5 min-h-[34px] py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isBn ? "leading-[1.5]" : "leading-normal"
                      } ${
                        isActive
                          ? "bg-[#09090B] text-white"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {isBn ? opt.labelBn : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Sort Order (shown below sm) */}
            <div className="space-y-1.5 sm:hidden min-w-0">
              <label
                className={`text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 ${
                  isBn ? "leading-[1.55]" : ""
                }`}
              >
                <SlidersHorizontal
                  className="w-3.5 h-3.5 text-[var(--ink-secondary)]"
                  strokeWidth={1.75}
                />
                <span>{isBn ? "সাজানোর ক্রম" : "Sort order"}</span>
              </label>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label={isBn ? "সাজানোর ক্রম" : "Sort order"}
                className={selectClass}
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Time Window Selector */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                className={`text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 ${
                  isBn ? "leading-[1.55]" : ""
                }`}
              >
                <Clock
                  className="w-3.5 h-3.5 text-[var(--ink-secondary)]"
                  strokeWidth={1.75}
                />
                <span>
                  {isBn ? "বিপদের সময়সীমা" : "Danger schedule & active hours"}
                </span>
              </label>
              {timeFilterMode !== "ALL" && (
                <span className="text-xs font-medium text-[#1E40AF] bg-[#EFF6FF] ring-1 ring-[#BFDBFE] px-2.5 py-0.5 rounded-full font-mono tabular-nums">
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

            {/* Mobile (< md): Native Select prevents Bangla text clipping */}
            <div className="md:hidden">
              <select
                value={currentTimePresetKey}
                onChange={(e) =>
                  handleTimePresetSelect(e.target.value as TimePresetKey)
                }
                aria-label={
                  isBn ? "সময়সীমা নির্বাচন করুন" : "Select time window"
                }
                className={selectClass}
              >
                {timePresetItems.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Desktop (md+): Wrapping Pill Track */}
            <div className="hidden md:flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--surface-recessed)]">
              {timePresetItems.map((item) => {
                const isActive = currentTimePresetKey === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleTimePresetSelect(item.value)}
                    className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isBn ? "leading-[1.5]" : "leading-normal"
                    } ${
                      isActive
                        ? "bg-[#09090B] text-white"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04]"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {timeFilterMode !== "ALL" && (
              <div className="pt-1.5 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-recessed)]">
                    <div className="min-w-0">
                      <span
                        className={`text-xs font-medium text-[var(--ink-secondary)] block ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn ? "শুরুর সময়" : "Start time"}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-primary)] font-mono tabular-nums">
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
                      className="h-9 px-2.5 bg-white ring-1 ring-black/[0.08] rounded-full text-xs font-mono font-medium text-[var(--ink-primary)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                      aria-label={
                        isBn ? "শুরুর সময় নির্বাচন করুন" : "Select start time"
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-recessed)]">
                    <div className="min-w-0">
                      <span
                        className={`text-xs font-medium text-[var(--ink-secondary)] block ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn ? "শেষ সময়" : "End time"}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-primary)] font-mono tabular-nums">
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
                      className="h-9 px-2.5 bg-white ring-1 ring-black/[0.08] rounded-full text-xs font-mono font-medium text-[var(--ink-primary)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                      aria-label={
                        isBn ? "শেষ সময় নির্বাচন করুন" : "Select end time"
                      }
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 min-h-[36px] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeContinuous}
                    onChange={(e) =>
                      onIncludeContinuousChange(e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#09090B] cursor-pointer"
                  />
                  <span
                    className={`text-xs text-[var(--ink-secondary)] ${
                      isBn ? "leading-[1.55]" : ""
                    }`}
                  >
                    {isBn
                      ? "সার্বক্ষণিক (২৪ ঘণ্টা) চলমান ঝুঁকিও অন্তর্ভুক্ত রাখুন"
                      : "Include 24/7 continuous hazards"}
                  </span>
                </label>
              </div>
            )}
          </div>

          <Separator className="bg-[var(--hairline)]" />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-medium text-[var(--ink-secondary)] font-mono tabular-nums ${
                isBn ? "leading-[1.55]" : ""
              }`}
            >
              {isBn
                ? `${matchingCount}টি ফলাফল পাওয়া গেছে`
                : `${matchingCount} matching incident(s)`}
            </span>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onResetFilters}
                  className="rounded-full min-h-[36px] px-3.5 py-1.5 bg-white border-0 ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none text-xs font-semibold leading-[1.5]"
                >
                  {isBn ? "রিসেট করুন" : "Reset all"}
                </Button>
              )}
              <Button
                type="button"
                onClick={onCloseFilterMenu}
                className="rounded-full min-h-[36px] px-4 py-1.5 bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold leading-[1.5]"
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
