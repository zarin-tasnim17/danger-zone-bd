import type React from "react";
import { Layers } from "lucide-react";
import { ReportCategory } from "@repo/shared";
import { CATEGORY_VISUALS } from "@/lib/incidentCategoryVisuals";

export interface ReportMedia {
  id: string;
  blurredUrl: string;
  createdAt: string;
}

export interface Incident {
  id: string;
  category: ReportCategory;
  severity: "LOW" | "MEDIUM" | "HIGH";
  isNightReport?: boolean;
  activeTimeStart?: string | null;
  activeTimeEnd?: string | null;
  latitude: number;
  longitude: number;
  description?: string | null;
  upvotes: number;
  downvotes: number;
  status: string;
  expiresAt: string;
  createdAt: string;
  sourceUrl?: string | null;
  sourceName?: string | null;
  media?: ReportMedia[];
  fuzzedRadiusMeters?: number;
  isGpsVerified?: boolean;
}

export interface IncidentComment {
  id: string;
  reportId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export type SortOption = "NEWEST" | "MOST_UPVOTED" | "SEVERITY_HIGH";
export type UserTypeFilter = "ALL" | "CITIZEN" | "PRESS" | "VERIFIED_RESPONDER" | "MY_REPORTS";
export type TimeFilterMode = "ALL" | "NIGHT" | "DAY" | "CUSTOM";

export interface CategoryTabItem {
  id: string;
  labelEn: string;
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const CATEGORY_TABS: CategoryTabItem[] = [
  { id: "ALL", labelEn: "All Reports", labelBn: "সকল বিপদ", icon: Layers },
  {
    id: "SNATCHING",
    labelEn: CATEGORY_VISUALS.SNATCHING.labelEn,
    labelBn: CATEGORY_VISUALS.SNATCHING.labelBn,
    icon: CATEGORY_VISUALS.SNATCHING.icon,
  },
  {
    id: "ARMED_ASSAULT",
    labelEn: CATEGORY_VISUALS.ARMED_ASSAULT.labelEn,
    labelBn: CATEGORY_VISUALS.ARMED_ASSAULT.labelBn,
    icon: CATEGORY_VISUALS.ARMED_ASSAULT.icon,
  },
  {
    id: "SNATCHING_ARMED_ASSAULT",
    labelEn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelEn,
    labelBn: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.labelBn,
    icon: CATEGORY_VISUALS.SNATCHING_ARMED_ASSAULT.icon,
  },
  {
    id: "THEFT",
    labelEn: CATEGORY_VISUALS.THEFT.labelEn,
    labelBn: CATEGORY_VISUALS.THEFT.labelBn,
    icon: CATEGORY_VISUALS.THEFT.icon,
  },
  {
    id: "ROBBERY",
    labelEn: CATEGORY_VISUALS.ROBBERY.labelEn,
    labelBn: CATEGORY_VISUALS.ROBBERY.labelBn,
    icon: CATEGORY_VISUALS.ROBBERY.icon,
  },
  {
    id: "THEFT_ROBBERY",
    labelEn: CATEGORY_VISUALS.THEFT_ROBBERY.labelEn,
    labelBn: CATEGORY_VISUALS.THEFT_ROBBERY.labelBn,
    icon: CATEGORY_VISUALS.THEFT_ROBBERY.icon,
  },
  {
    id: "EXTORTION",
    labelEn: CATEGORY_VISUALS.EXTORTION.labelEn,
    labelBn: CATEGORY_VISUALS.EXTORTION.labelBn,
    icon: CATEGORY_VISUALS.EXTORTION.icon,
  },
  {
    id: "YOUTH_GANG_ACTIVITY",
    labelEn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelEn,
    labelBn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelBn,
    icon: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.icon,
  },
  {
    id: "DRUG_RELATED_CRIME",
    labelEn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelEn,
    labelBn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelBn,
    icon: CATEGORY_VISUALS.DRUG_RELATED_CRIME.icon,
  },
  {
    id: "ROAD_ACCIDENT",
    labelEn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelEn,
    labelBn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelBn,
    icon: CATEGORY_VISUALS.ROAD_ACCIDENT.icon,
  },
  {
    id: "UNLIT_ROAD",
    labelEn: CATEGORY_VISUALS.UNLIT_ROAD.labelEn,
    labelBn: CATEGORY_VISUALS.UNLIT_ROAD.labelBn,
    icon: CATEGORY_VISUALS.UNLIT_ROAD.icon,
  },
];

export const SEVERITY_OPTIONS = [
  { id: "ALL", labelEn: "All", labelBn: "সকল" },
  { id: "HIGH", labelEn: "High", labelBn: "উচ্চ" },
  { id: "MEDIUM", labelEn: "Medium", labelBn: "মাঝারি" },
  { id: "LOW", labelEn: "Low", labelBn: "স্বল্প" },
] as const;

/**
 * Converts "HH:mm" time string into total minutes of the day [0 - 1439].
 */
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(":");
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return (((h * 60 + m) % 1440) + 1440) % 1440;
}

/**
 * Checks whether minuteOfDay [0 - 1439] falls inside a window [start, end].
 * Handles overnight intervals crossing midnight cleanly (e.g. 18:00 to 06:00).
 */
export function isMinuteInWindow(minuteOfDay: number, startStr: string, endStr: string): boolean {
  const s = parseTimeToMinutes(startStr);
  const e = parseTimeToMinutes(endStr);
  if (s <= e) {
    return minuteOfDay >= s && minuteOfDay <= e;
  }
  return minuteOfDay >= s || minuteOfDay <= e;
}

/**
 * Determines whether two 24-hour time windows overlap, properly handling midnight wraparound.
 */
export function checkTimeWindowOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const sA = parseTimeToMinutes(startA);
  const eA = parseTimeToMinutes(endA);
  const sB = parseTimeToMinutes(startB);
  const eB = parseTimeToMinutes(endB);

  const getIntervals = (s: number, e: number): [number, number][] => {
    if (s <= e) return [[s, e]];
    return [
      [s, 1439],
      [0, e],
    ];
  };

  const intervalsA = getIntervals(sA, eA);
  const intervalsB = getIntervals(sB, eB);

  for (const [a1, a2] of intervalsA) {
    for (const [b1, b2] of intervalsB) {
      if (Math.max(a1, b1) <= Math.min(a2, b2)) {
        return true;
      }
    }
  }
  return false;
}

export function formatRelativeTime(dateString: string, lang: "en" | "bn"): string {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffMin < 1) return lang === "bn" ? "এইমাত্র" : "Just now";
    if (diffMin < 60) return lang === "bn" ? `${diffMin} মিনিট আগে` : `${diffMin}m ago`;
    if (diffHour < 24) return lang === "bn" ? `${diffHour} ঘণ্টা আগে` : `${diffHour}h ago`;
    const days = Math.floor(diffHour / 24);
    return lang === "bn" ? `${days} দিন আগে` : `${days}d ago`;
  } catch {
    return lang === "bn" ? "সাম্প্রতিক" : "Recent";
  }
}

export function formatRemainingExpiry(expiresAtString: string, lang: "en" | "bn"): string {
  try {
    const remainingMs = new Date(expiresAtString).getTime() - Date.now();
    if (remainingMs <= 0) return lang === "bn" ? "মেয়াদ উত্তীর্ণ" : "Expired";
    const remainingMin = Math.floor(remainingMs / (1000 * 60));
    const remainingHours = Math.floor(remainingMin / 60);
    const remainingDays = Math.floor(remainingHours / 24);

    if (remainingDays >= 1) return lang === "bn" ? `${remainingDays} দিন বাকি` : `${remainingDays}d left`;
    if (remainingHours >= 1) return lang === "bn" ? `${remainingHours} ঘণ্টা বাকি` : `${remainingHours}h left`;
    return lang === "bn" ? `${remainingMin} মি. বাকি` : `${remainingMin}m left`;
  } catch {
    return "";
  }
}

export function extractLocationName(incident: Incident): string {
  const desc = incident.description || "";
  if (desc.includes("সাভার") || desc.includes("আশুলিয়া")) return "Savar / Ashulia, Dhaka";
  if (desc.includes("যশোর") || desc.includes("অভয়নগর")) return "Abhaynagar, Jessore";
  if (desc.includes("মিরপুর")) return "Mirpur, Dhaka";
  if (desc.includes("নারায়ণগঞ্জ")) return "Link Road, Narayanganj";
  if (desc.includes("ধানমন্ডি")) return "Dhanmondi, Dhaka";
  if (desc.includes("গুলশান") || desc.includes("বনানী")) return "Gulshan-Banani, Dhaka";
  if (desc.includes("খুলনা") || desc.includes("সোনাডাঙ্গা")) return "Khulna Metropolitan";
  if (desc.includes("চট্টগ্রাম")) return "Chittagong Port City";
  if (desc.includes("সিলেট")) return "Sylhet Sadar";
  return `Sector (${incident.latitude.toFixed(2)}°N, ${incident.longitude.toFixed(2)}°E)`;
}

export function extractIncidentTitle(incident: Incident, isBn: boolean): string {
  if (incident.description && incident.description.startsWith("[")) {
    return incident.description.split("] ")[1]?.split(" - ")[0] || incident.description;
  }
  return incident.description || (isBn ? "বিপদ সংক্রান্ত তথ্য" : "Hazard Incident Pin");
}
