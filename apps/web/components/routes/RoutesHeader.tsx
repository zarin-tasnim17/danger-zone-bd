"use client";

import React from "react";
import { Button } from "antd";
import { Check, Share2 } from "lucide-react";

interface RoutesHeaderProps {
  isBn: boolean;
  hasResult: boolean;
  copiedLink: boolean;
  onShareRoute: () => void;
}

export default function RoutesHeader({
  isBn,
  hasResult,
  copiedLink,
  onShareRoute,
}: RoutesHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-semibold text-[#0F172A] tracking-tight leading-tight">
          {isBn ? "নিরাপদ পথ নেভিগেশন" : "Safe Route Navigation"}
        </h1>
        <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
          {isBn
            ? "বাস্তব সড়ক নেটওয়ার্ক বিশ্লেষণের মাধ্যমে সক্রিয় বিপদ এড়িয়ে চালক ও পথচারীদের জন্য নিরাপদ বিকল্প রুট"
            : "Compare road-network routes with active hazard avoidance and safety scoring for driving and walking"}
        </p>
      </div>

      {hasResult && (
        <div className="shrink-0">
          <Button
            onClick={onShareRoute}
            className="!min-h-[40px]"
            icon={
              copiedLink ? (
                <Check className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
              ) : (
                <Share2 className="w-4 h-4 text-[#475569]" strokeWidth={1.5} />
              )
            }
          >
            <span className={copiedLink ? "text-[#065F46]" : ""}>
              {copiedLink
                ? isBn
                  ? "লিংক কপি হয়েছে"
                  : "Link copied"
                : isBn
                  ? "রুট শেয়ার করুন"
                  : "Share route"}
            </span>
          </Button>
        </div>
      )}
    </header>
  );
}
