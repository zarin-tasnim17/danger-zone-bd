"use client";

import React from "react";
import { Button } from "antd";
import { ChevronUp, PhoneCall } from "lucide-react";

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
    <div className="md:hidden fixed bottom-4 inset-x-3 z-[1000] flex items-center gap-2 pointer-events-none">
      <Button
        onClick={onOpenSheet}
        className="pointer-events-auto flex-1 !h-[42px] !px-3.5 !rounded-xl !bg-white !border-[#E2E8F0] !text-[#0F172A] !shadow-xs !flex !items-center !justify-between min-w-0"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#C81E1E] shrink-0" />
          <span className="truncate text-xs font-semibold text-[#0F172A]">
            {isBn ? `${incidentCount}টি সক্রিয় বিপদ` : `${incidentCount} Hazards in view`}
          </span>
        </span>
        <span className="text-[#1D4ED8] inline-flex items-center gap-0.5 font-semibold shrink-0 ml-2 text-xs">
          <span>{isBn ? "ফিড" : "Feed"}</span>
          <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
        </span>
      </Button>

      <Button
        onClick={onOpenSos}
        className="pointer-events-auto shrink-0 !h-[42px] !px-3.5 !rounded-xl dz-btn-dark !shadow-xs !inline-flex !items-center !gap-1.5"
        title={isBn ? "জরুরি জাতীয় সহায়তা (৯৯৯)" : "Emergency SOS Help (999)"}
      >
        <PhoneCall className="w-3.5 h-3.5 text-[#FCA5A5] shrink-0" strokeWidth={1.5} />
        <span className="text-xs font-semibold whitespace-nowrap">
          {isBn ? "৯৯৯" : "SOS 999"}
        </span>
      </Button>
    </div>
  );
}
