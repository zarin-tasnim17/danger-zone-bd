"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { Filter, ChevronDown, X, Check } from "lucide-react";
import { IncidentCategory } from "@repo/shared";
import { CATEGORY_VISUALS } from "@/lib/incidentCategoryVisuals";

interface FilterOption {
  id: IncidentCategory;
  labelEn: string;
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badgeClass: string;
}

interface FilterGroup {
  groupEn: string;
  groupBn: string;
  options: FilterOption[];
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    groupEn: "Violent & Armed Threats",
    groupBn: "সহিংস ও সশস্ত্র অপরাধ",
    options: [
      {
        id: "SNATCHING",
        labelEn: CATEGORY_VISUALS.SNATCHING.labelEn,
        labelBn: CATEGORY_VISUALS.SNATCHING.labelBn,
        icon: CATEGORY_VISUALS.SNATCHING.icon,
        color: "text-orange-700 dark:text-orange-300",
        badgeClass: CATEGORY_VISUALS.SNATCHING.badgeClass,
      },
      {
        id: "ARMED_ASSAULT",
        labelEn: CATEGORY_VISUALS.ARMED_ASSAULT.labelEn,
        labelBn: CATEGORY_VISUALS.ARMED_ASSAULT.labelBn,
        icon: CATEGORY_VISUALS.ARMED_ASSAULT.icon,
        color: "text-rose-700 dark:text-rose-300",
        badgeClass: CATEGORY_VISUALS.ARMED_ASSAULT.badgeClass,
      },
      {
        id: "SNATCHING_ARMED_ASSAULT",
        labelEn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelEn,
        labelBn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelBn,
        icon: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.icon,
        color: "text-red-700 dark:text-red-300",
        badgeClass: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.badgeClass,
      },
      {
        id: "ROBBERY",
        labelEn: CATEGORY_VISUALS.ROBBERY.labelEn,
        labelBn: CATEGORY_VISUALS.ROBBERY.labelBn,
        icon: CATEGORY_VISUALS.ROBBERY.icon,
        color: "text-red-700 dark:text-red-300",
        badgeClass: CATEGORY_VISUALS.ROBBERY.badgeClass,
      },
    ],
  },
  {
    groupEn: "Property & Gang Crime",
    groupBn: "সম্পত্তি ও সামাজিক অপরাধ",
    options: [
      {
        id: "THEFT",
        labelEn: CATEGORY_VISUALS.THEFT.labelEn,
        labelBn: CATEGORY_VISUALS.THEFT.labelBn,
        icon: CATEGORY_VISUALS.THEFT.icon,
        color: "text-amber-700 dark:text-amber-300",
        badgeClass: CATEGORY_VISUALS.THEFT.badgeClass,
      },
      {
        id: "THEFT_ROBBERY",
        labelEn: CATEGORY_VISUALS.THEFT_ROBBERY.labelEn,
        labelBn: CATEGORY_VISUALS.THEFT_ROBBERY.labelBn,
        icon: CATEGORY_VISUALS.THEFT_ROBBERY.icon,
        color: "text-red-800 dark:text-red-300",
        badgeClass: CATEGORY_VISUALS.THEFT_ROBBERY.badgeClass,
      },
      {
        id: "EXTORTION",
        labelEn: CATEGORY_VISUALS.EXTORTION.labelEn,
        labelBn: CATEGORY_VISUALS.EXTORTION.labelBn,
        icon: CATEGORY_VISUALS.EXTORTION.icon,
        color: "text-purple-700 dark:text-purple-300",
        badgeClass: CATEGORY_VISUALS.EXTORTION.badgeClass,
      },
      {
        id: "YOUTH_GANG_ACTIVITY",
        labelEn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelEn,
        labelBn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelBn,
        icon: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.icon,
        color: "text-violet-700 dark:text-violet-300",
        badgeClass: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.badgeClass,
      },
      {
        id: "DRUG_RELATED_CRIME",
        labelEn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelEn,
        labelBn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelBn,
        icon: CATEGORY_VISUALS.DRUG_RELATED_CRIME.icon,
        color: "text-blue-700 dark:text-blue-300",
        badgeClass: CATEGORY_VISUALS.DRUG_RELATED_CRIME.badgeClass,
      },
    ],
  },
  {
    groupEn: "Environmental & Traffic Hazards",
    groupBn: "রাস্তা ও পরিবেশগত ঝুঁকি",
    options: [
      {
        id: "ROAD_ACCIDENT",
        labelEn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelEn,
        labelBn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelBn,
        icon: CATEGORY_VISUALS.ROAD_ACCIDENT.icon,
        color: "text-emerald-700 dark:text-emerald-300",
        badgeClass: CATEGORY_VISUALS.ROAD_ACCIDENT.badgeClass,
      },
      {
        id: "UNLIT_ROAD",
        labelEn: CATEGORY_VISUALS.UNLIT_ROAD.labelEn,
        labelBn: CATEGORY_VISUALS.UNLIT_ROAD.labelBn,
        icon: CATEGORY_VISUALS.UNLIT_ROAD.icon,
        color: "text-slate-700 dark:text-zinc-300",
        badgeClass: CATEGORY_VISUALS.UNLIT_ROAD.badgeClass,
      },
    ],
  },
];

interface CategoryFilterPopoverProps {
  selectedCategories?: IncidentCategory[];
  selectedCategory?: IncidentCategory | "all";
  onToggleCategory?: (cat: IncidentCategory) => void;
  onSelectCategory?: (cat: IncidentCategory | "all") => void;
  onClearCategories?: () => void;
  categoryCounts?: Record<string, number>;
  isBn: boolean;
  compact?: boolean;
}

export default function CategoryFilterPopover({
  selectedCategories,
  selectedCategory,
  onToggleCategory,
  onSelectCategory,
  onClearCategories,
  categoryCounts = {},
  isBn,
  compact = false,
}: CategoryFilterPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const activeCategories: IncidentCategory[] = useMemo(() => {
    if (selectedCategories && Array.isArray(selectedCategories)) {
      return selectedCategories;
    }
    if (selectedCategory && selectedCategory !== "all") {
      return [selectedCategory];
    }
    return [];
  }, [selectedCategories, selectedCategory]);

  const handleToggle = (catId: IncidentCategory) => {
    if (onToggleCategory) {
      onToggleCategory(catId);
    } else if (onSelectCategory) {
      const isSelected = activeCategories.includes(catId);
      onSelectCategory(isSelected ? "all" : catId);
    }
  };

  const handleClear = () => {
    if (onClearCategories) {
      onClearCategories();
    } else if (onSelectCategory) {
      onSelectCategory("all");
    }
  };

  const updateCoords = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth < 640;
    const popoverWidth = isMobile ? window.innerWidth - 24 : 460;

    let left = rect.left;
    if (left + popoverWidth > window.innerWidth - 16) {
      left = window.innerWidth - popoverWidth - 16;
    }
    if (left < 12) left = 12;

    setCoords({
      top: rect.bottom + 8,
      left,
      width: popoverWidth,
    });
  }, []);

  useEffect(() => {
    setMounted(true);
    updateCoords();
  }, [updateCoords]);

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      const handleReposition = () => updateCoords();
      window.addEventListener("resize", handleReposition);
      window.addEventListener("scroll", handleReposition, true);
      return () => {
        window.removeEventListener("resize", handleReposition);
        window.removeEventListener("scroll", handleReposition, true);
      };
    }
  }, [isOpen, updateCoords]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside, {
        passive: true,
      });
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const totalCategoriesCount = useMemo(() => {
    return FILTER_GROUPS.reduce((acc, g) => acc + g.options.length, 0);
  }, []);

  const activeOptions = useMemo(() => {
    if (activeCategories.length === 0) return [];
    const list: FilterOption[] = [];
    for (const group of FILTER_GROUPS) {
      for (const opt of group.options) {
        if (activeCategories.includes(opt.id)) {
          list.push(opt);
        }
      }
    }
    return list;
  }, [activeCategories]);

  return (
    <div className="relative inline-block text-left shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          updateCoords();
          setIsOpen(!isOpen);
        }}
        className={`text-xs px-3 py-1.5 min-h-[34px] rounded-full font-semibold flex items-center gap-1.5 transition-colors cursor-pointer select-none shrink-0 leading-normal ${
          activeCategories.length > 0
            ? "bg-[#1D4ED8] text-white"
            : isOpen
              ? "bg-zinc-200/80 dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50"
              : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title={isBn ? "ক্যাটাগরি ফিল্টার" : "Filter by category"}
      >
        <Filter
          className={`w-3.5 h-3.5 shrink-0 ${
            activeCategories.length > 0
              ? "text-white"
              : "text-zinc-600 dark:text-zinc-300"
          }`}
          strokeWidth={1.75}
        />

        {activeOptions.length > 0 ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate max-w-[90px] sm:max-w-[130px] text-xs">
              {activeOptions.length === 1
                ? isBn
                  ? activeOptions[0].labelBn
                  : activeOptions[0].labelEn
                : `${isBn ? activeOptions[0].labelBn : activeOptions[0].labelEn} +${
                    activeOptions.length - 1
                  }`}
            </span>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  handleClear();
                }
              }}
              className="p-0.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              title={isBn ? "সব ফিল্টার মুছুন" : "Clear filters"}
            >
              <X className="w-3 h-3" />
            </span>
          </div>
        ) : (
          <>
            {!compact && (
              <span className="whitespace-nowrap">
                {isBn ? "ধরন" : "Categories"}
              </span>
            )}
            <span className="font-mono tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400">
              {totalCategoriesCount}
            </span>
          </>
        )}

        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          } ${
            activeCategories.length > 0
              ? "text-white"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        />
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[1240] bg-black/25 backdrop-blur-[1px]"
              onClick={() => setIsOpen(false)}
            />

            <div
              ref={popoverRef}
              style={
                coords && typeof window !== "undefined" && window.innerWidth >= 640
                  ? {
                      position: "fixed",
                      top: `${coords.top}px`,
                      left: `${coords.left}px`,
                      width: `${coords.width}px`,
                    }
                  : undefined
              }
              className="z-[1250] bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 rounded-2xl p-4 shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] overflow-hidden flex flex-col fixed inset-x-3 bottom-4 sm:bottom-auto sm:inset-x-auto max-h-[82vh] sm:max-h-[75vh]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200/80 dark:border-zinc-800 shrink-0">
                <div>
                  <h4 className="text-xs font-bold text-zinc-950 dark:text-zinc-50 leading-normal">
                    {isBn
                      ? "ঘটনার বিভাগ ফিল্টার (মাল্টি-সিলেক্ট)"
                      : "Filter by Incident Category"}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-normal">
                    {isBn
                      ? "এক বা একাধিক ক্যাটাগরি নির্বাচন করুন"
                      : "Select one or multiple categories"}
                  </p>
                </div>

                {activeCategories.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer"
                  >
                    {isBn
                      ? `সব মুছুন (${activeCategories.length})`
                      : `Clear (${activeCategories.length})`}
                  </button>
                )}
              </div>

              <div className="space-y-4 overflow-y-auto pr-1 flex-1">
                {FILTER_GROUPS.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1 leading-normal">
                      {isBn ? group.groupBn : group.groupEn}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {group.options.map((opt) => {
                        const Icon = opt.icon;
                        const isSelected = activeCategories.includes(opt.id);
                        const count = categoryCounts[opt.id] ?? 0;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleToggle(opt.id)}
                            className={`w-full px-3 py-2 min-h-[44px] rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 dark:bg-blue-950/60 ring-1 ring-[#1D4ED8]"
                                : "bg-zinc-50 dark:bg-zinc-800/70 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isSelected
                                    ? "text-[#1D4ED8] dark:text-blue-400"
                                    : opt.color
                                }`}
                              />
                              <div className="min-w-0">
                                <span
                                  className={`text-xs block font-semibold truncate leading-normal ${
                                    isSelected
                                      ? "text-[#1D4ED8] dark:text-blue-300"
                                      : "text-zinc-900 dark:text-zinc-100"
                                  }`}
                                >
                                  {isBn ? opt.labelBn : opt.labelEn}
                                </span>
                                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate leading-normal">
                                  {isBn ? opt.labelEn : opt.labelBn}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {count > 0 && (
                                <span className="font-mono tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {count}
                                </span>
                              )}

                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                                  isSelected
                                    ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                                    : "border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900"
                                }`}
                              >
                                {isSelected && (
                                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 mt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 shrink-0">
                <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate">
                  {activeCategories.length === 0
                    ? isBn
                      ? "সব ক্যাটাগরি প্রদর্শিত হচ্ছে"
                      : "Showing all categories"
                    : isBn
                      ? `${activeCategories.length}টি ক্যাটাগরি সক্রিয়`
                      : `${activeCategories.length} categories active`}
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 min-h-[36px] rounded-full bg-[#09090B] hover:bg-[#27272A] dark:bg-zinc-50 dark:text-zinc-950 text-white text-xs font-semibold cursor-pointer"
                >
                  {isBn ? "প্রয়োগ করুন" : "Apply"}
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
