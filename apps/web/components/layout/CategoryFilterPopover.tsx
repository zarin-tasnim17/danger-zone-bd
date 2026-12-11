"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { Button, Tag } from "antd";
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
        color: "text-orange-700",
        badgeClass: CATEGORY_VISUALS.SNATCHING.badgeClass,
      },
      {
        id: "ARMED_ASSAULT",
        labelEn: CATEGORY_VISUALS.ARMED_ASSAULT.labelEn,
        labelBn: CATEGORY_VISUALS.ARMED_ASSAULT.labelBn,
        icon: CATEGORY_VISUALS.ARMED_ASSAULT.icon,
        color: "text-rose-700",
        badgeClass: CATEGORY_VISUALS.ARMED_ASSAULT.badgeClass,
      },
      {
        id: "SNATCHING_ARMED_ASSAULT",
        labelEn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelEn,
        labelBn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelBn,
        icon: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.icon,
        color: "text-red-700",
        badgeClass: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.badgeClass,
      },
      {
        id: "ROBBERY",
        labelEn: CATEGORY_VISUALS.ROBBERY.labelEn,
        labelBn: CATEGORY_VISUALS.ROBBERY.labelBn,
        icon: CATEGORY_VISUALS.ROBBERY.icon,
        color: "text-red-700",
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
        color: "text-amber-700",
        badgeClass: CATEGORY_VISUALS.THEFT.badgeClass,
      },
      {
        id: "THEFT_ROBBERY",
        labelEn: CATEGORY_VISUALS.THEFT_ROBBERY.labelEn,
        labelBn: CATEGORY_VISUALS.THEFT_ROBBERY.labelBn,
        icon: CATEGORY_VISUALS.THEFT_ROBBERY.icon,
        color: "text-red-800",
        badgeClass: CATEGORY_VISUALS.THEFT_ROBBERY.badgeClass,
      },
      {
        id: "EXTORTION",
        labelEn: CATEGORY_VISUALS.EXTORTION.labelEn,
        labelBn: CATEGORY_VISUALS.EXTORTION.labelBn,
        icon: CATEGORY_VISUALS.EXTORTION.icon,
        color: "text-purple-700",
        badgeClass: CATEGORY_VISUALS.EXTORTION.badgeClass,
      },
      {
        id: "YOUTH_GANG_ACTIVITY",
        labelEn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelEn,
        labelBn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelBn,
        icon: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.icon,
        color: "text-violet-700",
        badgeClass: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.badgeClass,
      },
      {
        id: "DRUG_RELATED_CRIME",
        labelEn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelEn,
        labelBn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelBn,
        icon: CATEGORY_VISUALS.DRUG_RELATED_CRIME.icon,
        color: "text-blue-700",
        badgeClass: CATEGORY_VISUALS.DRUG_RELATED_CRIME.badgeClass,
      },
    ],
  },
  {
    groupEn: "Civic & Road Safety",
    groupBn: "ট্রাফিক ও নাগরিক পরিকাঠামো",
    options: [
      {
        id: "ROAD_ACCIDENT",
        labelEn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelEn,
        labelBn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelBn,
        icon: CATEGORY_VISUALS.ROAD_ACCIDENT.icon,
        color: "text-emerald-700",
        badgeClass: CATEGORY_VISUALS.ROAD_ACCIDENT.badgeClass,
      },
      {
        id: "UNLIT_ROAD",
        labelEn: CATEGORY_VISUALS.UNLIT_ROAD.labelEn,
        labelBn: CATEGORY_VISUALS.UNLIT_ROAD.labelBn,
        icon: CATEGORY_VISUALS.UNLIT_ROAD.icon,
        color: "text-slate-700",
        badgeClass: CATEGORY_VISUALS.UNLIT_ROAD.badgeClass,
      },
    ],
  },
];

interface CategoryFilterPopoverProps {
  selectedCategories?: IncidentCategory[];
  onToggleCategory?: (category: IncidentCategory) => void;
  onClearCategories?: () => void;
  selectedCategory?: IncidentCategory | "all";
  onSelectCategory?: (category: IncidentCategory | "all") => void;
  categoryCounts?: Record<string, number>;
  isBn: boolean;
}

export default function CategoryFilterPopover({
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  selectedCategory,
  onSelectCategory,
  categoryCounts = {},
  isBn,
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
    const popoverWidth = isMobile ? window.innerWidth - 24 : 480;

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
        className={`text-xs px-3 py-1.5 min-h-[40px] sm:min-h-[34px] rounded-lg font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer select-none shrink-0 ${
          activeCategories.length > 0
            ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
            : isOpen
            ? "bg-slate-100 text-slate-900 border-slate-300"
            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Filter
          className={`w-3.5 h-3.5 shrink-0 ${
            activeCategories.length > 0 ? "text-white" : "text-slate-600"
          }`}
        />

        {activeOptions.length > 0 ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate max-w-[90px] sm:max-w-[140px] text-xs">
              {activeOptions.length === 1
                ? isBn
                  ? activeOptions[0].labelBn
                  : activeOptions[0].labelEn
                : `${isBn ? activeOptions[0].labelBn : activeOptions[0].labelEn} +${
                    activeOptions.length - 1
                  }`}
            </span>
            {activeOptions.length > 1 && (
              <span className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/20 text-white shrink-0 hidden sm:inline">
                {activeOptions.length}
              </span>
            )}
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
              className="p-0.5 rounded hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              title={isBn ? "সব ফিল্টার মুছুন" : "Clear filters"}
            >
              <X className="w-3.5 h-3.5" />
            </span>
          </div>
        ) : (
          <>
            <span className="whitespace-nowrap">
              <span className="hidden sm:inline">
                {isBn ? "ক্যাটাগরি ফিল্টার" : "Category Filter"}
              </span>
              <span className="sm:hidden">
                {isBn ? "ক্যাটাগরি" : "Category"}
              </span>
            </span>
            <Tag className="m-0 font-mono tabular-nums text-xs">
              {totalCategoriesCount}
            </Tag>
          </>
        )}

        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          } ${activeCategories.length > 0 ? "text-white" : "text-slate-600"}`}
        />
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[1240] bg-slate-900/20"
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
              className="z-[1250] bg-white border border-slate-200 rounded-xl p-4 overflow-hidden flex flex-col fixed inset-x-3 bottom-4 sm:bottom-auto sm:inset-x-auto max-h-[84vh] sm:max-h-[78vh]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 shrink-0">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {isBn
                      ? "ঘটনার বিভাগ ফিল্টার (মাল্টি-সিলেক্ট)"
                      : "Filter by Incident Category"}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isBn
                      ? "এক বা একাধিক ক্যাটাগরি একসাথে নির্বাচন করুন"
                      : "Select one or multiple categories"}
                  </p>
                </div>

                {activeCategories.length > 0 && (
                  <Button size="small" onClick={handleClear}>
                    {isBn
                      ? `সব মুছুন (${activeCategories.length})`
                      : `Clear (${activeCategories.length})`}
                  </Button>
                )}
              </div>

              <div className="space-y-4 overflow-y-auto pr-1 flex-1">
                {FILTER_GROUPS.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 px-1">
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
                            className={`w-full p-2.5 min-h-[44px] rounded-lg text-left border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 border-[#1D4ED8]"
                                : "bg-white border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isSelected ? "text-[#1D4ED8]" : opt.color
                                }`}
                              />
                              <div className="min-w-0">
                                <span
                                  className={`text-xs block font-semibold truncate ${
                                    isSelected ? "text-[#1D4ED8]" : "text-slate-900"
                                  }`}
                                >
                                  {isBn ? opt.labelBn : opt.labelEn}
                                </span>
                                <span className="text-xs text-slate-600 block truncate">
                                  {isBn ? opt.labelEn : opt.labelBn}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {count > 0 && (
                                <Tag className="m-0 font-mono tabular-nums text-xs">
                                  {count}
                                </Tag>
                              )}

                              <div
                                className={`w-4 h-4 rounded flex items-center justify-center border ${
                                  isSelected
                                    ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                                    : "border-slate-300 bg-white"
                                }`}
                              >
                                {isSelected && (
                                  <Check className="w-3 h-3 text-white stroke-[3]" />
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

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
                <div className="text-xs text-slate-600 font-medium truncate">
                  {activeCategories.length === 0
                    ? isBn
                      ? "সব ক্যাটাগরি প্রদর্শিত হচ্ছে"
                      : "Showing all categories"
                    : isBn
                    ? `${activeCategories.length}টি ক্যাটাগরি সক্রিয়`
                    : `${activeCategories.length} categories active`}
                </div>
                <Button
                  type="primary"
                  className="dz-btn-info min-h-[40px] sm:min-h-[34px] font-semibold"
                  onClick={() => setIsOpen(false)}
                >
                  {isBn ? "প্রয়োগ করুন" : "Apply"}
                </Button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
