"use client";

import React from "react";
import Link from "next/link";
import { ChevronUp, PhoneCall, PlusCircle } from "lucide-react";

interface MobileActionDockProps {
  isBn: boolean;
  incidentCount: number;
  onOpenSheet: () => void;
  onOpenSos: () => void;
}

export default function MobileActionDock({
  isBn,
  incidentCount,
  onOpenSheet,
  onOpenSos,
}: MobileActionDockProps) {
  return (
    <div className="md:hidden fixed bottom-4 inset-x-3 z-[450] flex items-center gap-2 pointer-events-none">
      {/* Open Threat Feed Snap Sheet */}
      <button
        type="button"
        onClick={onOpenSheet}
        className="pointer-events-auto flex-1 min-h-[44px] px-3 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md text-zinc-950 dark:text-zinc-50 shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] flex items-center justify-between min-w-0 cursor-pointer"
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#C81E1E] shrink-0" />
          <span className="truncate text-xs font-semibold leading-normal">
            {isBn
              ? `${incidentCount}টি বিপদ`
              : `${incidentCount} Active`}
          </span>
        </span>
        <span className="text-[#1D4ED8] dark:text-blue-400 inline-flex items-center gap-0.5 font-semibold shrink-0 ml-1 text-xs">
          <span>{isBn ? "ফিড" : "Feed"}</span>
          <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.75} />
        </span>
      </button>

      {/* Quick Report Pill */}
      <Link
        href="/report"
        className="pointer-events-auto shrink-0 min-h-[44px] px-3 rounded-full bg-[#09090B] dark:bg-zinc-50 text-white dark:text-zinc-950 shadow-floating-day inline-flex items-center gap-1.5 text-xs font-semibold leading-normal"
        title={isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
      >
        <PlusCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
        <span>{isBn ? "রিপোর্ট" : "Report"}</span>
      </Link>

      {/* Single Mobile SOS 999 Trigger */}
      <button
        type="button"
        onClick={onOpenSos}
        className="pointer-events-auto shrink-0 min-h-[44px] px-3 rounded-full bg-[#C81E1E] hover:bg-[#991B1B] text-white shadow-floating-day inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer leading-normal"
        title={isBn ? "জরুরি জাতীয় সহায়তা (৯৯৯)" : "Emergency SOS Help (999)"}
      >
        <PhoneCall className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
        <span className="whitespace-nowrap">
          {isBn ? "৯৯৯" : "SOS 999"}
        </span>
      </button>
    </div>
  );
}
