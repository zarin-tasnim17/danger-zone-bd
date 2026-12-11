"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { apiFetch } from "@/lib/api";
import { uploadReportEvidence, validateEvidenceFile } from "@/lib/mediaUpload";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useMapStore } from "@/store/useMapStore";
import { getTranslation } from "@/lib/translations";
import {
  Siren,
  AlertTriangle,
  LightbulbOff,
  AlertOctagon,
  Pill,
  Swords,
  Users,
  Car,
  Sparkles,
  MapPin,
  Crosshair,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Clock,
  Moon,
  Sun,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Info,
  FileText,
  Grab,
  Skull,
  KeyRound,
  PackageX,
  Banknote,
} from "lucide-react";

// Dynamically import Leaflet Map with ssr: false
import LocationSearchBar, { GeocodedLocation } from "@/components/map/LocationSearchBar";
const ReportPinMap = dynamic(() => import("@/components/report/ReportPinMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-72 sm:h-80 rounded-2xl bg-[var(--surface-recessed)] ring-1 ring-black/[0.06] flex flex-col items-center justify-center text-[var(--ink-secondary)] gap-2">
      <RefreshCw className="w-6 h-6 animate-spin text-[var(--ink-muted)]" />
      <span className="text-xs font-semibold">Loading interactive GPS map...</span>
    </div>
  ),
});

import {
  MAX_GPS_PROXIMITY_METERS,
  ReportCategory,
  isHazardWithinTimeWindow,
  formatTimeTo12Hour,
  convert12HourTo24Hour,
} from "@repo/shared";
import { CATEGORY_VISUALS, getCategoryVisual, normalizeCategoryKey } from "@/lib/incidentCategoryVisuals";
import {
  HardwareGpsFix,
  evaluateHardwareGpsProximity,
  buildHardwareGpsHeaders,
} from "@/lib/gpsVerification";
type IncidentCategory = ReportCategory;
type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH";

interface CategoryDefinition {
  id: IncidentCategory;
  labelEn: string;
  labelBn: string;
  descEn: string;
  descBn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
  expiryHintEn: string;
  expiryHintBn: string;
}

const CATEGORIES: CategoryDefinition[] = [
  {
    id: "SNATCHING",
    labelEn: "Snatching / Mugging",
    labelBn: "ছিনতাই",
    descEn: "Bag snatching, phone grabbing, fast intercept",
    descBn: "রাস্তায় ব্যাগ টানা, ফোন ছিনতাই বা গতিরোধ",
    icon: Grab,
    color: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    expiryHintEn: "Active for 3 hours",
    expiryHintBn: "৩ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "ARMED_ASSAULT",
    labelEn: "Armed Assault",
    labelBn: "অস্ত্রসহ হামলা",
    descEn: "Sharp weapons, stabbing, gunfire attack",
    descBn: "ধারালো অস্ত্র, কোপানো, ছুরিকাঘাত বা গুলি বর্ষণ",
    icon: Swords,
    color: "text-rose-700",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    expiryHintEn: "Active for 4 hours",
    expiryHintBn: "৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "SNATCHING_ARMED_ASSAULT",
    labelEn: "Armed Snatching & Assault",
    labelBn: "ছিনতাই ও অস্ত্রসহ হামলা",
    descEn: "Snatching accompanied by sharp weapon assault or gunfire",
    descBn: "ছিনতাইকালে ধারালো অস্ত্র দিয়ে কুপিয়ে বা গুলি করে জখম",
    icon: Crosshair,
    color: "text-red-800",
    bgColor: "bg-red-50",
    borderColor: "border-red-300",
    expiryHintEn: "Active for 4 hours",
    expiryHintBn: "৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "THEFT",
    labelEn: "Theft & Burglary",
    labelBn: "চুরি",
    descEn: "Residential burglary, vehicle theft, covert stealing",
    descBn: "বাসাবাড়িতে বা দোকানে চুরি, গাড়ি চুরি",
    icon: KeyRound,
    color: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    expiryHintEn: "Active for 3 hours",
    expiryHintBn: "৩ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "ROBBERY",
    labelEn: "Robbery",
    labelBn: "ডাকাতি",
    descEn: "Group armed robbery, home invasion, looting",
    descBn: "দলবদ্ধ সশস্ত্র ডাকাতি, মালামাল লুণ্ঠন",
    icon: Skull,
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    expiryHintEn: "Active for 4 hours",
    expiryHintBn: "৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "THEFT_ROBBERY",
    labelEn: "Theft & Robbery (Combined)",
    labelBn: "চুরি ডাকাতি",
    descEn: "Covert break-in escalating to armed gang robbery",
    descBn: "চুরির উদ্দেশ্যে প্রবেশ করে সশস্ত্র ডাকাতিতে রূপ নেওয়া",
    icon: PackageX,
    color: "text-red-800",
    bgColor: "bg-red-50",
    borderColor: "border-red-300",
    expiryHintEn: "Active for 4 hours",
    expiryHintBn: "৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "EXTORTION",
    labelEn: "Extortion",
    labelBn: "চাঁদাবাজি",
    descEn: "Illegal toll collection, blackmail, commercial harassment",
    descBn: "অবৈধ চাঁদা দাবি, হুমকি, দোকানে চাঁদা তোলা",
    icon: Banknote,
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    expiryHintEn: "Active for 3 hours",
    expiryHintBn: "৩ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "YOUTH_GANG_ACTIVITY",
    labelEn: "Youth Gang Activity",
    labelBn: "কিশোর গ্যাং",
    descEn: "Juvenile gang intimidation, turf clash, neighborhood menace",
    descBn: "কিশোর গ্যাংয়ের মহড়া, হুমকি, আধিপত্য বিস্তার",
    icon: Users,
    color: "text-violet-700",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    expiryHintEn: "Active for 24 hours",
    expiryHintBn: "২৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "DRUG_RELATED_CRIME",
    labelEn: "Drug-Related Crime",
    labelBn: "মাদক সংক্রান্ত অপরাধ",
    descEn: "Drug peddling, open narcotics dealing, illicit distribution",
    descBn: "প্রকাশ্যে মাদক কেনাবেচা, অপরাধীদের জমায়েত",
    icon: Pill,
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    expiryHintEn: "Active for 24 hours",
    expiryHintBn: "২৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "ROAD_ACCIDENT",
    labelEn: "Road / Traffic Accident",
    labelBn: "সড়ক দুর্ঘটনা / এক্সিডেন্ট",
    descEn: "Vehicular collisions, overturned buses, pedestrian hit-and-run",
    descBn: "যানবাহন দুর্ঘটনা, গাড়ি উল্টে যাওয়া, পথচারী আহত",
    icon: Car,
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    expiryHintEn: "Active for 6 hours",
    expiryHintBn: "৬ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "UNLIT_ROAD",
    labelEn: "Unlit or Broken Road Hazard",
    labelBn: "অন্ধকার রাস্তা",
    descEn: "Broken streetlamps, pitch black alleys, hazardous open manholes",
    descBn: "বাতিহীন অন্ধকার সড়ক, ভাঙা পথ, খোলা ম্যানহোল",
    icon: LightbulbOff,
    color: "text-slate-700",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-300",
    expiryHintEn: "Active for 14 days",
    expiryHintBn: "১৪ দিন সক্রিয় থাকবে",
  },
  {
    id: "MUGGING",
    labelEn: "Mugging",
    labelBn: "ছিনতাই",
    descEn: "Street mugging (legacy alias)",
    descBn: "ছিনতাই",
    icon: Siren,
    color: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    expiryHintEn: "Active for 3 hours",
    expiryHintBn: "৩ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "TEEN_GANG_ARMED_ASSAULT",
    labelEn: "Gang Armed Clash",
    labelBn: "কিশোর গ্যাং ও অস্ত্রসহ হামলা",
    descEn: "Youth gang clashes involving bladed weapons or firearms",
    descBn: "কিশোর গ্যাং কর্তৃক ধারালো অস্ত্র বা আগ্নেয়াস্ত্র নিয়ে হামলা",
    icon: Users,
    color: "text-violet-800",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-300",
    expiryHintEn: "Active for 12 hours",
    expiryHintBn: "১২ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "DACOITY",
    labelEn: "Robbery",
    labelBn: "ডাকাতি",
    descEn: "Group armed robbery, home invasion, looting",
    descBn: "দলবদ্ধ সশস্ত্র ডাকাতি, মালামাল লুণ্ঠন",
    icon: Skull,
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    expiryHintEn: "Active for 4 hours",
    expiryHintBn: "৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "TEEN_GANG",
    labelEn: "Youth Gang Activity",
    labelBn: "কিশোর গ্যাং",
    descEn: "Juvenile gang intimidation, turf clash, neighborhood menace",
    descBn: "কিশোর গ্যাংয়ের মহড়া, হুমকি, আধিপত্য বিস্তার",
    icon: Users,
    color: "text-violet-700",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    expiryHintEn: "Active for 24 hours",
    expiryHintBn: "২৪ ঘণ্টা সক্রিয় থাকবে",
  },
  {
    id: "DRUG_ACTIVITY",
    labelEn: "Drug-Related Crime",
    labelBn: "মাদক সংক্রান্ত অপরাধ",
    descEn: "Drug peddling, open narcotics dealing, illicit distribution",
    descBn: "প্রকাশ্যে মাদক কেনাবেচা, অপরাধীদের জমায়েত",
    icon: Pill,
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    expiryHintEn: "Active for 24 hours",
    expiryHintBn: "২৪ ঘণ্টা সক্রিয় থাকবে",
  },
];

export default function ReportPage() {
  const router = useRouter();
  const { user, initAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const t = getTranslation(language);
  const isBn = language === "bn";

  // Form State (Option A Smart Combine)
  const [selectedTags, setSelectedTags] = useState<string[]>(["SNATCHING"]);
  const resolvedCategory = useMemo<ReportCategory>(() => {
    const normalizedTags = selectedTags.map((t) => normalizeCategoryKey(t));
    const hasTheft = normalizedTags.includes("THEFT");
    const hasRobbery = normalizedTags.includes("ROBBERY");
    const hasSnatching = normalizedTags.includes("SNATCHING");
    const hasArmedAssault = normalizedTags.includes("ARMED_ASSAULT");
    const hasYouthGang = normalizedTags.includes("YOUTH_GANG_ACTIVITY");

    if (hasTheft && hasRobbery) return "THEFT_ROBBERY";
    if (hasSnatching && hasArmedAssault) return "SNATCHING_ARMED_ASSAULT";
    if (hasYouthGang && hasArmedAssault) return "TEEN_GANG_ARMED_ASSAULT";

    const lastTag = selectedTags[selectedTags.length - 1];
    if (lastTag) {
      const canonical = normalizeCategoryKey(lastTag);
      if (canonical && canonical !== "UNKNOWN") return canonical as ReportCategory;
      return lastTag as ReportCategory;
    }
    return "SNATCHING";
  }, [selectedTags]);

  const handleToggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId) || selectedTags.some((t) => normalizeCategoryKey(t) === normalizeCategoryKey(tagId))) {
      if (selectedTags.length > 1) {
        setSelectedTags((prev) => prev.filter((id) => id !== tagId && normalizeCategoryKey(id) !== normalizeCategoryKey(tagId)));
      }
      return;
    }

    const norm = normalizeCategoryKey(tagId);

    // 1. THEFT + ROBBERY
    if (norm === "THEFT") {
      if (selectedTags.some((t) => normalizeCategoryKey(t) === "ROBBERY")) {
        setSelectedTags(["ROBBERY", tagId]);
      } else {
        setSelectedTags([tagId]);
      }
      return;
    }
    if (norm === "ROBBERY") {
      if (selectedTags.some((t) => normalizeCategoryKey(t) === "THEFT")) {
        setSelectedTags(["THEFT", tagId]);
      } else {
        setSelectedTags([tagId]);
      }
      return;
    }

    // 2. SNATCHING + ARMED_ASSAULT
    if (norm === "SNATCHING") {
      if (selectedTags.some((t) => normalizeCategoryKey(t) === "ARMED_ASSAULT")) {
        setSelectedTags(["ARMED_ASSAULT", tagId]);
      } else {
        setSelectedTags([tagId]);
      }
      return;
    }

    // 3. ARMED_ASSAULT + SNATCHING or YOUTH_GANG_ACTIVITY
    if (norm === "ARMED_ASSAULT") {
      if (selectedTags.some((t) => normalizeCategoryKey(t) === "SNATCHING")) {
        setSelectedTags(["SNATCHING", tagId]);
      } else if (selectedTags.some((t) => normalizeCategoryKey(t) === "YOUTH_GANG_ACTIVITY")) {
        setSelectedTags(["YOUTH_GANG_ACTIVITY", tagId]);
      } else {
        setSelectedTags([tagId]);
      }
      return;
    }

    // 4. YOUTH_GANG_ACTIVITY + ARMED_ASSAULT
    if (norm === "YOUTH_GANG_ACTIVITY") {
      if (selectedTags.some((t) => normalizeCategoryKey(t) === "ARMED_ASSAULT")) {
        setSelectedTags(["ARMED_ASSAULT", tagId]);
      } else {
        setSelectedTags([tagId]);
      }
      return;
    }

    // Standalone tag selection
    setSelectedTags([tagId]);
  };
  const [severity, setSeverity] = useState<IncidentSeverity>("HIGH");
  const [latitude, setLatitude] = useState<number>(23.7925);
  const [longitude, setLongitude] = useState<number>(90.4078);
  const [latInput, setLatInput] = useState<string>("23.7925");
  const [lngInput, setLngInput] = useState<string>("90.4078");
  const [description, setDescription] = useState<string>("");

  const syncCoordinates = useCallback((lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    setLatInput(String(lat));
    setLngInput(String(lng));
  }, []);

  // Unmodified live hardware GPS (never populated from calibrated store or manual pin actions)
  const [hardwareGps, setHardwareGps] = useState<HardwareGpsFix | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  // File Upload State
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mediaUploadStatus, setMediaUploadStatus] = useState<"none" | "uploading" | "uploaded" | "failed">("none");
  const [mediaUploadError, setMediaUploadError] = useState<string | null>(null);
  const [isRetryingMedia, setIsRetryingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReport, setCreatedReport] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Auto-authenticate device on page load
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Seed initial map pin from saved location if any, and always query genuine hardware geolocation separately.
  useEffect(() => {
    let hasSavedPin = false;
    if (typeof window !== "undefined") {
      const saved = useMapStore.getState().loadSavedLocation();
      if (saved) {
        hasSavedPin = true;
        syncCoordinates(saved.lat, saved.lng);
      }
    }

    if (typeof window !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          const accuracy = Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : Infinity;
          setHardwareGps({ lat, lng, accuracy });

          if (!hasSavedPin) {
            syncCoordinates(lat, lng);
          }
        },
        (err) => {
          console.warn("[Report] Geolocation notice:", err.message);
          setHardwareGps(null);
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
      );
    }
  }, [syncCoordinates]);

  // Evaluate whether unmodified hardware GPS verifies the current pin within 200m & <=250m accuracy
  const gpsEvaluation = useMemo(
    () => evaluateHardwareGpsProximity(hardwareGps, latitude, longitude),
    [hardwareGps, latitude, longitude]
  );
  // Danger Schedule / Active Time-Window State (12-hour AM/PM format with direct minute typing)
  const [isTimeBounded, setIsTimeBounded] = useState(false);
  const [startHour, setStartHour] = useState(6);
  const [startHourStr, setStartHourStr] = useState("06");
  const [startMinute, setStartMinute] = useState(0);
  const [startMinuteStr, setStartMinuteStr] = useState("00");
  const [startMeridiem, setStartMeridiem] = useState<"AM" | "PM">("PM");

  const [endHour, setEndHour] = useState(6);
  const [endHourStr, setEndHourStr] = useState("06");
  const [endMinute, setEndMinute] = useState(0);
  const [endMinuteStr, setEndMinuteStr] = useState("00");
  const [endMeridiem, setEndMeridiem] = useState<"AM" | "PM">("AM");

  const handleHourInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
    setterStr(raw);
    const num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      setterNum(num);
    }
  };

  const handleHourBlur = (
    raw: string,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    const num = parseInt(raw, 10);
    if (isNaN(num) || num < 1 || num > 12) {
      setterNum(12);
      setterStr("12");
    } else {
      setterNum(num);
      setterStr(String(num).padStart(2, "0"));
    }
  };

  const handleMinuteInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
    setterStr(raw);
    const num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 0 && num <= 59) {
      setterNum(num);
    }
  };

  const handleMinuteBlur = (
    raw: string,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    const num = parseInt(raw, 10);
    if (isNaN(num) || num < 0 || num > 59) {
      setterNum(0);
      setterStr("00");
    } else {
      setterNum(num);
      setterStr(String(num).padStart(2, "0"));
    }
  };

  const handleHourKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    currentHour: number,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = currentHour >= 12 ? 1 : currentHour + 1;
      setterNum(next);
      setterStr(String(next).padStart(2, "0"));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const prev = currentHour <= 1 ? 12 : currentHour - 1;
      setterNum(prev);
      setterStr(String(prev).padStart(2, "0"));
    }
  };

  const handleMinuteKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    currentMinute: number,
    setterNum: (n: number) => void,
    setterStr: (s: string) => void
  ) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = (currentMinute + 1) % 60;
      setterNum(next);
      setterStr(String(next).padStart(2, "0"));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const prev = (currentMinute - 1 + 60) % 60;
      setterNum(prev);
      setterStr(String(prev).padStart(2, "0"));
    }
  };

  const formattedTimeStart = useMemo(
    () => convert12HourTo24Hour(startHour, startMinute, startMeridiem),
    [startHour, startMinute, startMeridiem]
  );
  const formattedTimeEnd = useMemo(
    () => convert12HourTo24Hour(endHour, endMinute, endMeridiem),
    [endHour, endMinute, endMeridiem]
  );
  const isScheduleCurrentlyActive = useMemo(
    () => isHazardWithinTimeWindow(formattedTimeStart, formattedTimeEnd),
    [formattedTimeStart, formattedTimeEnd]
  );

  // Location handlers
  const handleMapLocationChange = useCallback(
    (lat: number, lng: number) => {
      syncCoordinates(lat, lng);
    },
    [syncCoordinates]
  );

  const handleLocateCurrentPosition = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setLocationNotice(
        isBn ? "আপনার ডিভাইসে জিপিএস সমর্থিত নয়।" : "Geolocation is not supported on this device."
      );
      return;
    }

    setIsLocating(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const accuracy = Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : Infinity;
        setHardwareGps({ lat, lng, accuracy });
        syncCoordinates(lat, lng);
        setIsLocating(false);
      },
      (err) => {
        console.warn("[Report] Live geolocation error:", err.message);
        setIsLocating(false);
        const msg =
          err.code === 1
            ? isBn
              ? "ব্রাউজারে লোকেশন পারমিশন দিন বা ম্যাপে ক্লিক করে পিন বসান।"
              : "Location permission denied. Please allow GPS access or click the map."
            : err.code === 2
            ? isBn
              ? "অবস্থান সংকেত পাওয়া যায়নি।"
              : "Unable to retrieve device position. Please check your GPS."
            : isBn
            ? "অবস্থান নির্ণয়ে সময় শেষ হয়েছে।"
            : "Location request timed out. Please try again.";
        setLocationNotice(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [isBn, syncCoordinates]);

  const handleSnapToDeviceGps = () => {
    if (hardwareGps) {
      syncCoordinates(hardwareGps.lat, hardwareGps.lng);
    } else {
      handleLocateCurrentPosition();
    }
  };

  const processSelectedFile = (selected: File) => {
    const validation = validateEvidenceFile(selected);
    if (!validation.valid) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      handleRemoveFile();
      const localizedMsg =
        validation.code === "FILE_TOO_LARGE"
          ? isBn
            ? "ফাইলের সাইজ ৫ মেগাবাইটের বেশি হতে পারবে না।"
            : validation.message
          : validation.code === "UNSUPPORTED_TYPE"
            ? isBn
              ? "শুধুমাত্র JPEG, PNG বা WebP ছবি সমর্থিত।"
              : validation.message
            : isBn
              ? "নির্বাচিত ছবি ফাইলটি খালি।"
              : validation.message;
      setErrorMessage(localizedMsg);
      return;
    }

    if (filePreview) URL.revokeObjectURL(filePreview);
    setFile(selected);
    const url = URL.createObjectURL(selected);
    setFilePreview(url);
    setMediaUploadStatus("none");
    setMediaUploadError(null);
    setErrorMessage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    processSelectedFile(selected);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      processSelectedFile(dropped);
    }
  };

  const handleRemoveFile = () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setFile(null);
    setFilePreview(null);
    setMediaUploadStatus("none");
    setMediaUploadError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const parsedLat = parseFloat(latInput);
    const parsedLng = parseFloat(lngInput);
    if (
      !Number.isFinite(parsedLat) ||
      !Number.isFinite(parsedLng) ||
      parsedLat < 20.0 ||
      parsedLat > 27.5 ||
      parsedLng < 88.0 ||
      parsedLng > 93.5
    ) {
      setErrorMessage(
        isBn
          ? "অনুগ্রহ করে বাংলাদেশের সীমার মধ্যে সঠিক অক্ষাংশ (20.0–27.5) ও দ্রাঘিমাংশ (88.0–93.5) দিন।"
          : "Please enter valid Bangladesh coordinates (Lat 20.0–27.5, Lng 88.0–93.5)."
      );
      return;
    }

    setIsSubmitting(true);
    setMediaUploadError(null);
    setMediaUploadStatus(file ? "uploading" : "none");

    try {
      // Only attach hardware GPS headers when unmodified browser geolocation (<= 250m accuracy)
      // matches the pin within 200m; manual pins omit these headers so backend records isGpsVerified=false.
      const gpsHeaders = buildHardwareGpsHeaders(hardwareGps, gpsEvaluation);

      // Submit report to backend
      const reportPayload = {
        category: resolvedCategory,
        severity,
        latitude: parsedLat,
        longitude: parsedLng,
        description: description.trim() || undefined,
        activeTimeStart: isTimeBounded ? formattedTimeStart : undefined,
        activeTimeEnd: isTimeBounded ? formattedTimeEnd : undefined,
      };

      const result = await apiFetch<any>("/reports", {
        method: "POST",
        headers: gpsHeaders,
        body: JSON.stringify(reportPayload),
      });

      // 3. Optional media upload if an image was attached
      if (file && result?.id) {
        try {
          await uploadReportEvidence(result.id, file);
          setMediaUploadStatus("uploaded");
        } catch (mediaErr: any) {
          console.warn("[Media Attachment Notice]", mediaErr?.message);
          setMediaUploadStatus("failed");
          setMediaUploadError(
            mediaErr?.message ||
              (isBn
                ? "ছবি প্রমাণ আপলোড ব্যর্থ হয়েছে।"
                : "Photo evidence upload failed.")
          );
        }
      }

      setCreatedReport(result);
    } catch (err: any) {
      console.error("[Report Submission Error]", err);
      setMediaUploadStatus("none");
      setErrorMessage(
        err.message ||
          (isBn ? "রিপোর্ট জমা দিতে ব্যর্থ হয়েছে।" : "Failed to submit report.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryMediaUpload = async () => {
    if (!createdReport?.id || !file || isRetryingMedia) return;
    setIsRetryingMedia(true);
    setMediaUploadStatus("uploading");
    setMediaUploadError(null);
    try {
      await uploadReportEvidence(createdReport.id, file);
      setMediaUploadStatus("uploaded");
    } catch (mediaErr: any) {
      setMediaUploadStatus("failed");
      setMediaUploadError(
        mediaErr?.message ||
          (isBn ? "ছবি পুনরায় আপলোড ব্যর্থ হয়েছে।" : "Photo retry upload failed.")
      );
    } finally {
      setIsRetryingMedia(false);
    }
  };

  const handleCopyLink = () => {
    if (!createdReport?.id) return;
    const url = `${window.location.origin}/reports/${createdReport.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleResetForm = () => {
    setCreatedReport(null);
    setDescription("");
    handleRemoveFile();
    setMediaUploadStatus("none");
    setMediaUploadError(null);
    setIsRetryingMedia(false);
    setErrorMessage(null);
  };

  const selectedCategoryDef = useMemo(() => {
    const direct = CATEGORIES.find((c) => c.id === resolvedCategory);
    if (direct) return direct;
    const canonical = normalizeCategoryKey(resolvedCategory);
    const byCanonical = CATEGORIES.find(
      (c) => c.id === canonical || normalizeCategoryKey(c.id) === canonical
    );
    return byCanonical || CATEGORIES[0];
  }, [resolvedCategory]);

  return (
    <div
      data-lang={isBn ? "bn" : "en"}
      className="min-h-screen flex flex-col bg-[var(--bg-page-stone)] text-[var(--ink-primary)] font-sans overflow-x-clip w-full"
    >
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Success Confirmation Sheet */}
        {createdReport ? (
          <section className="bg-white rounded-2xl ring-1 ring-[#A7F3D0] p-5 sm:p-8 space-y-6 animate-in fade-in-50 zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider text-[#065F46] bg-[#ECFDF5] px-3 py-1 rounded-full ring-1 ring-[#A7F3D0] ${
                      isBn ? "leading-[1.5]" : ""
                    }`}
                  >
                    {isBn ? "রিপোর্ট সফলভাবে প্রকাশিত" : "Incident Published Successfully"}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                    ID: {createdReport.id?.substring(0, 8)}
                  </span>
                </div>
                <h1
                  className={`text-xl sm:text-2xl font-bold text-[var(--ink-primary)] ${
                    isBn ? "leading-[1.4] tracking-normal" : "leading-[1.2] tracking-tight"
                  }`}
                >
                  {isBn
                    ? "নাগরিক নিরাপত্তা তথ্য ডাটাবেসে সংরক্ষিত হয়েছে"
                    : "Hazard Verified & Live on Bangladesh Safety Grid"}
                </h1>
                <p
                  className={`text-xs sm:text-sm text-[var(--ink-secondary)] ${
                    isBn ? "leading-[1.65]" : "leading-relaxed"
                  }`}
                >
                  {isBn
                    ? "আপনার রিপোর্টটি পোস্টজিআইএস স্থানিক ইনডেক্সিং এবং ১৫০ মিটার গোপনীয়তা ফাজিং সম্পন্ন করে জনসাধারণের জন্য লাইভ করা হয়েছে। নিকটবর্তী নাগরিকগণ এই সংকেত পাবেন।"
                    : "Your report has been spatially indexed with PostGIS and broadcasted across the live civic safety network with 150m privacy fuzzing applied."}
                </p>
              </div>
            </div>

            {/* Unified 4-Metric Hairline Summary Strip (zero boxed sub-cards) */}
            <div className="bg-[var(--surface-recessed)]/60 rounded-2xl ring-1 ring-[var(--hairline)] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hairline)] text-xs overflow-hidden">
              <div className="p-4 space-y-1">
                <span className={`text-[var(--ink-muted)] font-medium block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? "শ্রেণি" : "Category"}
                </span>
                <span className={`font-semibold text-[var(--ink-primary)] block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? selectedCategoryDef.labelBn : selectedCategoryDef.labelEn}
                </span>
              </div>
              <div className="p-4 space-y-1 border-l sm:border-l-0 border-[var(--hairline)]">
                <span className={`text-[var(--ink-muted)] font-medium block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? "ঝুঁকির মাত্রা" : "Severity"}
                </span>
                <span
                  className={`font-bold block ${
                    severity === "HIGH"
                      ? "text-[#C81E1E]"
                      : severity === "MEDIUM"
                        ? "text-[#C2410C]"
                        : "text-[#047857]"
                  }`}
                >
                  {severity}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <span className={`text-[var(--ink-muted)] font-medium block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? "স্থান স্থানাঙ্ক" : "Coordinates"}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink-primary)] block">
                  {latitude.toFixed(4)}, {longitude.toFixed(4)}
                </span>
              </div>
              <div className="p-4 space-y-1 border-l sm:border-l-0 border-[var(--hairline)]">
                <span className={`text-[var(--ink-muted)] font-medium block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? "মেয়াদকাল" : "Expiry"}
                </span>
                <span className={`font-semibold text-[var(--ink-primary)] block ${isBn ? "leading-[1.5]" : ""}`}>
                  {isBn ? selectedCategoryDef.expiryHintBn : selectedCategoryDef.expiryHintEn}
                </span>
              </div>
            </div>

            {mediaUploadStatus === "uploaded" && (
              <div className="p-3.5 rounded-2xl bg-[#ECFDF5] ring-1 ring-[#A7F3D0] text-[#065F46] text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                <span className={`font-semibold ${isBn ? "leading-[1.55]" : ""}`}>
                  {isBn
                    ? "সংযুক্ত ছবির প্রমাণ সফলভাবে আপলোড এবং গোপনীয়তা প্রক্রিয়াকরণ সম্পন্ন হয়েছে।"
                    : "Attached photo evidence was uploaded and processed through the privacy pipeline."}
                </span>
              </div>
            )}

            {(mediaUploadStatus === "failed" ||
              (mediaUploadStatus === "uploading" && isRetryingMedia)) && (
              <div className="p-4 rounded-2xl bg-[#FFFBEB] ring-1 ring-[#FDE68A] text-[#92400E] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div className="space-y-0.5">
                    <p className={`font-bold ${isBn ? "leading-[1.5]" : ""}`}>
                      {isBn
                        ? "রিপোর্টটি ছবি ছাড়াই প্রকাশিত হয়েছে"
                        : "Incident published without photo evidence"}
                    </p>
                    <p className={isBn ? "leading-[1.55]" : ""}>
                      {mediaUploadError ||
                        (isBn
                          ? "ছবি আপলোডের সময় একটি ত্রুটি ঘটেছে।"
                          : "Photo upload encountered an error.")}
                    </p>
                  </div>
                </div>
                {file && (
                  <button
                    type="button"
                    onClick={handleRetryMediaUpload}
                    disabled={isRetryingMedia}
                    className="shrink-0 min-h-[38px] py-2 px-4 rounded-full bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRetryingMedia ? "animate-spin" : ""}`}
                      strokeWidth={1.75}
                    />
                    <span>
                      {isRetryingMedia
                        ? isBn
                          ? "আপলোড হচ্ছে..."
                          : "Retrying..."
                        : isBn
                          ? "ছবি পুনরায় আপলোড করুন"
                          : "Retry Photo Upload"}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Confirmation Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <Link
                href={`/reports/${createdReport.id}`}
                className={`w-full sm:flex-1 min-h-[44px] py-2.5 px-5 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isBn ? "leading-[1.5]" : ""
                }`}
              >
                <span>
                  {isBn ? "লাইভ ফিডে রিপোর্ট দেখুন" : "View Live Report on Safety Map"}
                </span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>

              <button
                type="button"
                onClick={handleCopyLink}
                className={`w-full sm:w-auto min-h-[44px] py-2.5 px-5 rounded-full bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isBn ? "leading-[1.5]" : ""
                }`}
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                ) : (
                  <Copy className="w-4 h-4 text-[var(--ink-secondary)]" strokeWidth={1.75} />
                )}
                <span>
                  {copiedLink
                    ? isBn
                      ? "লিঙ্ক কপি হয়েছে"
                      : "Link Copied!"
                    : isBn
                      ? "শেয়ার লিঙ্ক"
                      : "Share Alert"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                className={`w-full sm:w-auto min-h-[44px] py-2.5 px-5 rounded-full bg-white hover:bg-[var(--surface-hover)] text-[var(--ink-primary)] ring-1 ring-black/[0.08] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isBn ? "leading-[1.5]" : ""
                }`}
              >
                <span>{isBn ? "নতুন রিপোর্ট করুন" : "Report Another Hazard"}</span>
              </button>
            </div>
          </section>
        ) : (
          /* Main Submission Experience */
          <form onSubmit={handleSubmit} className="space-y-6 pb-4">
            {/* Clean Open Page Header */}
            <header className="pb-3 border-b border-[var(--hairline)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FEF2F2] text-[#C81E1E] ring-1 ring-[#FECACA] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h1
                  className={`text-xl sm:text-[26px] font-bold text-[var(--ink-primary)] ${
                    isBn ? "leading-[1.4] tracking-normal" : "leading-[1.2] tracking-tight"
                  }`}
                >
                  {isBn ? "নাগরিক বিপদ সংকেত রিপোর্ট" : "Report Hazard & Danger Zone"}
                </h1>
              </div>
            </header>

            {/* Validation Error Alert */}
            {errorMessage && (
              <div className="p-4 rounded-2xl bg-[#FEF2F2] ring-1 ring-[#FECACA] text-[#991B1B] text-xs sm:text-sm flex items-start gap-3 animate-in fade-in-50 duration-150">
                <AlertTriangle className="w-5 h-5 text-[#C81E1E] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div className="flex-1 space-y-1">
                  <p className={`font-bold ${isBn ? "leading-[1.5]" : ""}`}>
                    {isBn ? "রিপোর্ট জমা সংক্রান্ত ত্রুটি:" : "Submission Validation Alert:"}
                  </p>
                  <p className={isBn ? "leading-[1.6]" : "leading-relaxed"}>{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="p-1.5 rounded-full hover:bg-[#FEE2E2] text-[#991B1B] cursor-pointer"
                  aria-label="Dismiss error"
                >
                  <XCircle className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Consolidated Sheet: Steps 1–4 (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl ring-1 ring-black/[0.06] divide-y divide-[var(--hairline)]">
                {/* Step 1: Category Selection (Smart Auto-Combine) */}
                <section className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-[#09090B] text-white inline-flex items-center justify-center text-[10px] font-mono font-bold">
                        1
                      </span>
                      <span>
                        {isBn ? "বিপদের ক্যাটাগরি ট্যাগ নির্বাচন" : "Select Incident Category Tags"}
                      </span>
                    </label>
                    <span className={`text-xs font-medium text-[var(--ink-muted)] ${isBn ? "leading-[1.5]" : ""}`}>
                      {isBn ? "প্রয়োজনে দুটি ট্যাগ একসাথে নির্বাচন করুন" : "Select tags (auto-combines)"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 p-3 bg-[var(--surface-recessed)] rounded-2xl">
                    {[
                      { id: "SNATCHING", labelEn: CATEGORY_VISUALS.SNATCHING.labelEn, labelBn: CATEGORY_VISUALS.SNATCHING.labelBn, icon: CATEGORY_VISUALS.SNATCHING.icon, color: "text-[#C2410C]" },
                      { id: "ARMED_ASSAULT", labelEn: CATEGORY_VISUALS.ARMED_ASSAULT.labelEn, labelBn: CATEGORY_VISUALS.ARMED_ASSAULT.labelBn, icon: CATEGORY_VISUALS.ARMED_ASSAULT.icon, color: "text-[#C81E1E]" },
                      { id: "THEFT", labelEn: CATEGORY_VISUALS.THEFT.labelEn, labelBn: CATEGORY_VISUALS.THEFT.labelBn, icon: CATEGORY_VISUALS.THEFT.icon, color: "text-[#B45309]" },
                      { id: "ROBBERY", labelEn: CATEGORY_VISUALS.ROBBERY.labelEn, labelBn: CATEGORY_VISUALS.ROBBERY.labelBn, icon: CATEGORY_VISUALS.ROBBERY.icon, color: "text-[#991B1B]" },
                      { id: "YOUTH_GANG_ACTIVITY", labelEn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelEn, labelBn: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.labelBn, icon: CATEGORY_VISUALS.YOUTH_GANG_ACTIVITY.icon, color: "text-[#C2410C]" },
                      { id: "EXTORTION", labelEn: CATEGORY_VISUALS.EXTORTION.labelEn, labelBn: CATEGORY_VISUALS.EXTORTION.labelBn, icon: CATEGORY_VISUALS.EXTORTION.icon, color: "text-[#B45309]" },
                      { id: "DRUG_RELATED_CRIME", labelEn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelEn, labelBn: CATEGORY_VISUALS.DRUG_RELATED_CRIME.labelBn, icon: CATEGORY_VISUALS.DRUG_RELATED_CRIME.icon, color: "text-[#1D4ED8]" },
                      { id: "ROAD_ACCIDENT", labelEn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelEn, labelBn: CATEGORY_VISUALS.ROAD_ACCIDENT.labelBn, icon: CATEGORY_VISUALS.ROAD_ACCIDENT.icon, color: "text-[#047857]" },
                      { id: "UNLIT_ROAD", labelEn: CATEGORY_VISUALS.UNLIT_ROAD.labelEn, labelBn: CATEGORY_VISUALS.UNLIT_ROAD.labelBn, icon: CATEGORY_VISUALS.UNLIT_ROAD.icon, color: "text-[var(--ink-secondary)]" },
                    ].map((tag) => {
                      const isSelected =
                        selectedTags.includes(tag.id) ||
                        selectedTags.some((t) => normalizeCategoryKey(t) === tag.id);
                      const Icon = tag.icon;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleTag(tag.id)}
                          className={`text-xs px-3.5 py-2 min-h-[38px] rounded-full font-semibold inline-flex items-center gap-2 transition-colors select-none cursor-pointer ${
                            isBn ? "leading-[1.5]" : "leading-normal"
                          } ${
                            isSelected
                              ? "bg-[#09090B] text-white"
                              : "bg-white text-[var(--ink-primary)] ring-1 ring-black/[0.06] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : tag.color}`} />
                          <span>{isBn ? tag.labelBn : tag.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Step 2: Severity Level */}
                <section className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-[#09090B] text-white inline-flex items-center justify-center text-[10px] font-mono font-bold">
                        2
                      </span>
                      <span>{isBn ? "ঝুঁকির তীব্রতা" : "Severity Level"}</span>
                    </label>
                    <span className="text-xs font-medium text-[var(--ink-muted)] font-mono tabular-nums">
                      {isBn ? selectedCategoryDef.expiryHintBn : selectedCategoryDef.expiryHintEn}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: "LOW" as IncidentSeverity,
                        labelEn: "Low Advisory",
                        labelBn: "সাধারণ সতর্কতা",
                        subEn: "Minor disturbance",
                        subBn: "ছোটখাটো সমস্যা",
                        activeClass: "bg-[#ECFDF5] ring-2 ring-[#047857] text-[#065F46]",
                        dotClass: "bg-[#047857]",
                      },
                      {
                        id: "MEDIUM" as IncidentSeverity,
                        labelEn: "Medium Caution",
                        labelBn: "মধ্যম সতর্কতা",
                        subEn: "Escalating risk",
                        subBn: "ক্রমবর্ধমান ঝুঁকি",
                        activeClass: "bg-[#FFF7ED] ring-2 ring-[#C2410C] text-[#9A3412]",
                        dotClass: "bg-[#C2410C]",
                      },
                      {
                        id: "HIGH" as IncidentSeverity,
                        labelEn: "Critical Threat",
                        labelBn: "উচ্চ ঝুঁকি",
                        subEn: "Immediate threat",
                        subBn: "সরাসরি বিপদ",
                        activeClass: "bg-[#FEF2F2] ring-2 ring-[#C81E1E] text-[#991B1B]",
                        dotClass: "bg-[#C81E1E]",
                      },
                    ].map((sev) => {
                      const isSelected = severity === sev.id;
                      return (
                        <button
                          key={sev.id}
                          type="button"
                          onClick={() => setSeverity(sev.id)}
                          className={`p-3 min-h-[56px] rounded-2xl text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                            isSelected
                              ? sev.activeClass + " font-semibold"
                              : "bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)]"
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${sev.dotClass}`} />
                            <span className={`text-xs font-semibold ${isBn ? "leading-[1.5]" : ""}`}>
                              {isBn ? sev.labelBn : sev.labelEn}
                            </span>
                          </div>
                          <span className={`text-[11px] text-[var(--ink-secondary)] font-normal ${isBn ? "leading-[1.5]" : ""}`}>
                            {isBn ? sev.subBn : sev.subEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Step 3: Description & Quick Contextual Prompts */}
                <section className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-[#09090B] text-white inline-flex items-center justify-center text-[10px] font-mono font-bold">
                        3
                      </span>
                      <span>{isBn ? "ঘটনার বিস্তারিত বিবরণ" : "Incident Details"}</span>
                    </label>
                    <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                      {description.length}/500 {isBn ? "অক্ষর" : "chars"}
                    </span>
                  </div>

                  <textarea
                    value={description}
                    onChange={(e) => {
                      const next = e.target.value;
                      setDescription(next.slice(0, 500));
                    }}
                    placeholder={
                      isBn
                        ? "ঘটনার পরিস্থিতি, আশপাশের ল্যান্ডমার্ক, সন্দেহভাজনদের সংখ্যা বা নিরাপদ বিকল্প পথ উল্লেখ করুন..."
                        : "Describe situational context, landmarks, suspect count, or safe alternate pathways..."
                    }
                    rows={4}
                    maxLength={500}
                    className={`w-full p-3.5 text-xs sm:text-sm bg-[var(--surface-recessed)] border-0 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#09090B] transition-colors resize-none text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] ${
                      isBn ? "leading-[1.6]" : "leading-relaxed"
                    }`}
                  />
                </section>

                {/* Step 4: Photo Evidence Upload */}
                <section className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-[#09090B] text-white inline-flex items-center justify-center text-[10px] font-mono font-bold">
                        4
                      </span>
                      <span>
                        {isBn ? "ছবি / প্রমাণের প্রমাণক (ঐচ্ছিক)" : "Photo Evidence (Optional)"}
                      </span>
                    </label>
                    <span className="text-xs text-[var(--ink-muted)] font-medium">
                      {isBn ? "সর্বোচ্চ ৫ মেগাবাইট" : "Max 5MB"}
                    </span>
                  </div>

                  {!filePreview ? (
                    <label
                      onDragOver={handleDragOver}
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer group ${
                        isDragging
                          ? "border-[#1D4ED8] bg-[#EFF6FF] ring-2 ring-[#1D4ED8]/20"
                          : "border-[var(--hairline)] bg-[var(--surface-recessed)]/70 hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/40"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          isDragging
                            ? "bg-[#1D4ED8] text-white"
                            : "bg-white text-[var(--ink-secondary)] group-hover:text-[#1D4ED8] ring-1 ring-black/[0.06]"
                        }`}
                      >
                        <Upload className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div className="space-y-0.5">
                        <span
                          className={`text-xs font-semibold block transition-colors ${
                            isBn ? "leading-[1.55]" : ""
                          } ${
                            isDragging
                              ? "text-[#1D4ED8]"
                              : "text-[var(--ink-primary)] group-hover:text-[#1D4ED8]"
                          }`}
                        >
                          {isDragging
                            ? isBn
                              ? "ছবিটি এখানে ছেড়ে দিন"
                              : "Drop photo here to attach"
                            : isBn
                              ? "ছবি আপলোড করতে ক্লিক করুন বা টেনে আনুন"
                              : "Click or drag photo here to attach"}
                        </span>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          JPEG, PNG, WebP (Max 5MB)
                        </p>
                      </div>
                      <div
                        className={`inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)] bg-white ring-1 ring-black/[0.06] px-2.5 py-1 rounded-full mt-1 ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.75} />
                        <span>
                          {isBn
                            ? "স্বয়ংক্রিয় চেহারা ও নম্বরপ্লেট ব্লার সক্রিয়"
                            : "Automated Face & Plate Blurring Active"}
                        </span>
                      </div>
                    </label>
                  ) : (
                    <div className="relative rounded-2xl bg-[var(--surface-recessed)] p-3.5 flex items-center gap-3.5">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 ring-1 ring-black/[0.08] bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={filePreview}
                          alt="Evidence preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-semibold text-[var(--ink-primary)] truncate block">
                          {file?.name}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
                          {file ? (file.size / 1024 / 1024).toFixed(2) : 0} MB
                        </span>
                        <div
                          className={`flex items-center gap-1.5 text-[11px] font-semibold text-[#065F46] mt-0.5 ${
                            isBn ? "leading-[1.5]" : ""
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.75} />
                          <span>
                            {isBn
                              ? "প্রমাণের জন্য প্রস্তুত (ব্লারিং সক্রিয়)"
                              : "Ready for privacy pipeline"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[34px] py-1.5 px-3 rounded-full bg-white hover:bg-[var(--surface-hover)] text-[var(--ink-primary)] ring-1 ring-black/[0.08] text-xs font-semibold transition-colors cursor-pointer"
                          title={isBn ? "ছবি পরিবর্তন করুন" : "Change photo"}
                        >
                          {isBn ? "পরিবর্তন" : "Change"}
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="min-h-[34px] w-[34px] rounded-full bg-white hover:bg-[#FEF2F2] text-[var(--ink-secondary)] hover:text-[#C81E1E] ring-1 ring-black/[0.08] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                          title={isBn ? "ছবি মুছে ফেলুন" : "Remove photo"}
                        >
                          <XCircle className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Step 5 Location + Schedule + Submit CTA (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                {/* Consolidated Right Sheet (overflow-visible so LocationSearchBar suggestions never clip) */}
                <div className="bg-white rounded-2xl ring-1 ring-black/[0.06] divide-y divide-[var(--hairline)] overflow-visible">
                  {/* Step 5: Location Map & Coordinates */}
                  <section className="p-5 space-y-3.5 overflow-visible">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-[#09090B] text-white inline-flex items-center justify-center text-[10px] font-mono font-bold">
                          5
                        </span>
                        <span>{isBn ? "ঘটনাস্থল ও জিপিএস রাডার" : "Incident Location & GPS"}</span>
                      </label>
                    </div>

                    {/* Fast Geocoding Location Search (z-20 floats cleanly over z-0 map) */}
                    <div className="relative z-20">
                      <LocationSearchBar
                        onSelectLocation={(loc: GeocodedLocation) => {
                          syncCoordinates(loc.lat, loc.lng);
                        }}
                      />
                    </div>

                    {/* Borderless Map Container (isolated stacking context) */}
                    <div className="relative isolate z-0 rounded-2xl overflow-hidden">
                      <ReportPinMap
                        incidentLat={latitude}
                        incidentLng={longitude}
                        deviceLat={hardwareGps?.lat}
                        deviceLng={hardwareGps?.lng}
                        proximityDistance={
                          gpsEvaluation.isEligibleHardwareGps
                            ? gpsEvaluation.distanceMeters
                            : null
                        }
                        proximityRadius={MAX_GPS_PROXIMITY_METERS}
                        onLocationChange={handleMapLocationChange}
                        onSnapToDevice={handleSnapToDeviceGps}
                        onLocateMe={handleLocateCurrentPosition}
                        isLocating={isLocating}
                        severity={severity}
                        language={language}
                      />
                    </div>

                    {/* GPS Verification Status Indicator */}
                    {gpsEvaluation.isVerified ? (
                      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#ECFDF5] ring-1 ring-[#A7F3D0] text-[#065F46] text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                          <span className={`font-semibold ${isBn ? "leading-[1.5]" : ""}`}>
                            {isBn ? "হার্ডওয়্যার জিপিএস যাচাইকৃত" : "Hardware GPS Verified"}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-[#065F46] ring-1 ring-[#A7F3D0] shrink-0">
                          {isBn ? "যাচাইকৃত" : "Verified"}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] px-1 py-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" strokeWidth={1.75} />
                        <span className={isBn ? "leading-[1.55]" : ""}>
                          {isBn
                            ? "ম্যাপের মাধ্যমে কাস্টম অবস্থান পিন করুন — ম্যাপে ক্লিক করুন"
                            : "Pin custom location through map — click anywhere on the map"}
                        </span>
                      </div>
                    )}

                    {/* Optional Geolocation Notice */}
                    {locationNotice && (
                      <div className="p-3 rounded-2xl bg-[#FFFBEB] ring-1 ring-[#FDE68A] text-[#92400E] text-xs flex items-center justify-between gap-2 animate-in fade-in-50 duration-150">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0" strokeWidth={1.75} />
                          <span className={isBn ? "leading-[1.55]" : ""}>{locationNotice}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLocationNotice(null)}
                          className="p-1 rounded-full hover:bg-[#FEF3C7] text-[#92400E] cursor-pointer shrink-0"
                        >
                          <XCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    )}

                    {/* Manual Coordinates Wells */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-2xl bg-[var(--surface-recessed)] space-y-1">
                        <span
                          className={`text-[11px] text-[var(--ink-secondary)] font-semibold block uppercase ${
                            isBn ? "leading-[1.45]" : ""
                          }`}
                        >
                          {isBn ? "অক্ষাংশ (Lat)" : "Latitude"}
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={latInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setLatInput(raw);
                            const parsed = parseFloat(raw);
                            if (Number.isFinite(parsed)) {
                              setLatitude(parsed);
                            }
                          }}
                          className="w-full bg-transparent font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-xs focus:outline-none"
                        />
                      </div>
                      <div className="p-3 rounded-2xl bg-[var(--surface-recessed)] space-y-1">
                        <span
                          className={`text-[11px] text-[var(--ink-secondary)] font-semibold block uppercase ${
                            isBn ? "leading-[1.45]" : ""
                          }`}
                        >
                          {isBn ? "দ্রাঘিমাংশ (Lng)" : "Longitude"}
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={lngInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setLngInput(raw);
                            const parsed = parseFloat(raw);
                            if (Number.isFinite(parsed)) {
                              setLongitude(parsed);
                            }
                          }}
                          className="w-full bg-transparent font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Danger Schedule & Active Hours */}
                  <section className="p-5 space-y-3.5">
                    <label
                      className={`text-xs font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <Clock className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.75} />
                      <span>
                        {isBn ? "বিপদের সময়সূচী ও প্রদর্শন সময়সীমা" : "Hazard Schedule & Active Hours"}
                      </span>
                    </label>

                    {/* Pill Track: All Day vs Specific Time Window */}
                    <div className="grid grid-cols-2 gap-1.5 bg-[var(--surface-recessed)] p-1.5 rounded-full">
                      <button
                        type="button"
                        onClick={() => setIsTimeBounded(false)}
                        className={`min-h-[36px] py-1.5 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          isBn ? "leading-[1.5]" : ""
                        } ${
                          !isTimeBounded
                            ? "bg-[#09090B] text-white"
                            : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        }`}
                      >
                        {isBn ? "সারাদিন (২৪ ঘণ্টা)" : "All Day (24 Hours)"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsTimeBounded(true)}
                        className={`min-h-[36px] py-1.5 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          isBn ? "leading-[1.5]" : ""
                        } ${
                          isTimeBounded
                            ? "bg-[#09090B] text-white"
                            : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        }`}
                      >
                        {isBn ? "নির্দিষ্ট সময়সীমা" : "Specific Time Window"}
                      </button>
                    </div>

                    {!isTimeBounded ? (
                      <p
                        className={`text-xs text-[var(--ink-secondary)] ${
                          isBn ? "leading-[1.6]" : "leading-relaxed"
                        }`}
                      >
                        {isBn
                          ? "বিপদ পিনটি সবসময় ম্যাপে সক্রিয় থাকবে এবং ২৪ ঘণ্টা সার্বক্ষণিক দৃশ্যমান হবে।"
                          : "Continuous danger alert: The pin will remain actively visible on the map 24/7 until expiration."}
                      </p>
                    ) : (
                      <div className="space-y-3 pt-0.5">
                        {/* Start Time Row */}
                        <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--surface-recessed)]">
                          <label
                            className={`text-xs font-semibold text-[var(--ink-primary)] ${
                              isBn ? "leading-[1.5]" : ""
                            }`}
                          >
                            {isBn ? "শুরুর সময় (Start Time)" : "Start Time"}
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={2}
                              value={startHourStr}
                              onChange={(e) => handleHourInput(e, setStartHour, setStartHourStr)}
                              onBlur={() => handleHourBlur(startHourStr, setStartHour, setStartHourStr)}
                              onKeyDown={(e) => handleHourKeyDown(e, startHour, setStartHour, setStartHourStr)}
                              className="w-11 h-9 px-1.5 rounded-full bg-white ring-1 ring-black/[0.08] text-xs font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-center focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                              title={isBn ? "ঘণ্টা টাইপ করুন (০১–১২)" : "Type hour (01–12)"}
                            />
                            <span className="font-mono font-bold text-[var(--ink-muted)]">:</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={2}
                              value={startMinuteStr}
                              onChange={(e) => handleMinuteInput(e, setStartMinute, setStartMinuteStr)}
                              onBlur={() => handleMinuteBlur(startMinuteStr, setStartMinute, setStartMinuteStr)}
                              onKeyDown={(e) => handleMinuteKeyDown(e, startMinute, setStartMinute, setStartMinuteStr)}
                              className="w-11 h-9 px-1.5 rounded-full bg-white ring-1 ring-black/[0.08] text-xs font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-center focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                              title={isBn ? "যেকোনো মিনিট টাইপ করুন (০০–৫৯)" : "Type any minute (00–59)"}
                            />
                            <div className="flex rounded-full p-0.5 bg-white ring-1 ring-black/[0.06] text-[11px] font-semibold">
                              <button
                                type="button"
                                onClick={() => setStartMeridiem("AM")}
                                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                                  startMeridiem === "AM"
                                    ? "bg-[#09090B] text-white"
                                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                AM
                              </button>
                              <button
                                type="button"
                                onClick={() => setStartMeridiem("PM")}
                                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                                  startMeridiem === "PM"
                                    ? "bg-[#09090B] text-white"
                                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                PM
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* End Time Row */}
                        <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--surface-recessed)]">
                          <label
                            className={`text-xs font-semibold text-[var(--ink-primary)] ${
                              isBn ? "leading-[1.5]" : ""
                            }`}
                          >
                            {isBn ? "শেষের সময় (End Time)" : "End Time"}
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={2}
                              value={endHourStr}
                              onChange={(e) => handleHourInput(e, setEndHour, setEndHourStr)}
                              onBlur={() => handleHourBlur(endHourStr, setEndHour, setEndHourStr)}
                              onKeyDown={(e) => handleHourKeyDown(e, endHour, setEndHour, setEndHourStr)}
                              className="w-11 h-9 px-1.5 rounded-full bg-white ring-1 ring-black/[0.08] text-xs font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-center focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                              title={isBn ? "ঘণ্টা টাইপ করুন (০১–১২)" : "Type hour (01–12)"}
                            />
                            <span className="font-mono font-bold text-[var(--ink-muted)]">:</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={2}
                              value={endMinuteStr}
                              onChange={(e) => handleMinuteInput(e, setEndMinute, setEndMinuteStr)}
                              onBlur={() => handleMinuteBlur(endMinuteStr, setEndMinute, setEndMinuteStr)}
                              onKeyDown={(e) => handleMinuteKeyDown(e, endMinute, setEndMinute, setEndMinuteStr)}
                              className="w-11 h-9 px-1.5 rounded-full bg-white ring-1 ring-black/[0.08] text-xs font-mono tabular-nums font-semibold text-[var(--ink-primary)] text-center focus:outline-none focus:ring-2 focus:ring-[#09090B]"
                              title={isBn ? "যেকোনো মিনিট টাইপ করুন (০০–৫৯)" : "Type any minute (00–59)"}
                            />
                            <div className="flex rounded-full p-0.5 bg-white ring-1 ring-black/[0.06] text-[11px] font-semibold">
                              <button
                                type="button"
                                onClick={() => setEndMeridiem("AM")}
                                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                                  endMeridiem === "AM"
                                    ? "bg-[#09090B] text-white"
                                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                AM
                              </button>
                              <button
                                type="button"
                                onClick={() => setEndMeridiem("PM")}
                                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                                  endMeridiem === "PM"
                                    ? "bg-[#09090B] text-white"
                                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                PM
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Dynamic Real-Time BST Status Strip */}
                        <div
                          className={`p-3.5 rounded-2xl ring-1 flex items-start gap-2.5 text-xs ${
                            isScheduleCurrentlyActive
                              ? "bg-[#ECFDF5] ring-[#A7F3D0] text-[#065F46]"
                              : "bg-[var(--surface-recessed)] ring-[var(--hairline)] text-[var(--ink-secondary)]"
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                              isScheduleCurrentlyActive ? "bg-[#047857]" : "bg-[var(--ink-muted)]"
                            }`}
                          />
                          <div className="space-y-0.5">
                            <span className={`font-semibold block ${isBn ? "leading-[1.5]" : ""}`}>
                              {isScheduleCurrentlyActive
                                ? isBn
                                  ? "বর্তমান সময়ে ম্যাপে সক্রিয়ভাবে প্রদর্শিত হবে"
                                  : "Currently Active: Visible on live map right now"
                                : isBn
                                  ? "বর্তমান সময়ে ম্যাপ থেকে লুকানো থাকবে"
                                  : "Currently Inactive: Hidden from map right now"}
                            </span>
                            <span className={`text-[11px] block ${isBn ? "leading-[1.55]" : ""}`}>
                              {isBn
                                ? `বিপদ পিনটি শুধুমাত্র প্রতিদিন ${formatTimeTo12Hour(formattedTimeStart)} থেকে ${formatTimeTo12Hour(formattedTimeEnd)} পর্যন্ত ম্যাপে দৃশ্যমান থাকবে।`
                                : `Pin will show on map only between ${formatTimeTo12Hour(formattedTimeStart)} and ${formatTimeTo12Hour(formattedTimeEnd)} BST.`}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                {/* Citizen Anonymity & Trust Notice */}
                <div className="p-4 rounded-2xl bg-[var(--surface-recessed)] text-xs text-[var(--ink-secondary)] space-y-1.5">
                  <div className="flex items-center gap-2 text-[var(--ink-primary)] font-semibold">
                    <Shield className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.75} />
                    <span className={isBn ? "leading-[1.5]" : ""}>
                      {isBn ? "নাগরিক গোপনীয়তা ও ট্রাস্ট স্কোর" : "Citizen Anonymity & Trust"}
                    </span>
                  </div>
                  <p className={`text-[11px] text-[var(--ink-secondary)] ${isBn ? "leading-[1.6]" : "leading-relaxed"}`}>
                    {isBn
                      ? "আপনার রিপোর্টটি বেনামে প্রকাশিত হবে। আপনার ফোন বা ডিভাইসের আইডেন্টিটি ক্রিপ্টোগ্রাফিকভাবে সুরক্ষিত থাকে এবং জনসাধারণের নিকট প্রকাশ করা হয় না।"
                      : "Reports are anonymous by default. Your device UUID is cryptographically signed to maintain community trust without disclosing personal info."}
                  </p>
                </div>

                {/* Primary Solid Crimson Submission Pill (Sticky on < md inside <form>, static on md+) */}
                <div className="sticky bottom-3 z-20 md:static">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full min-h-[48px] py-3 px-6 rounded-full bg-[#C81E1E] hover:bg-[#991B1B] disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-floating-day md:shadow-none transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      isBn ? "leading-[1.5]" : ""
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                        <span>
                          {file
                            ? isBn
                              ? "রিপোর্ট ও ছবি প্রমাণ আপলোড হচ্ছে..."
                              : "Submitting Incident & Photo..."
                            : isBn
                              ? "রিপোর্ট প্রকাশ হচ্ছে..."
                              : "Submitting Incident..."}
                        </span>
                      </>
                    ) : (
                      <>
                        <Siren className="w-5 h-5" strokeWidth={1.75} />
                        <span>
                          {isBn ? "জরুরি বিপদ সংকেত প্রকাশ করুন" : "Publish Incident to Safety Network"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
