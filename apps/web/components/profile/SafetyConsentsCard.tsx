"use client";

import React from "react";
import { Button, Tag } from "antd";
import { ArrowRight, CheckCircle2, FileText } from "lucide-react";

interface SafetyConsentsCardProps {
  isBn: boolean;
  onReviewTerms: () => void;
}

export default function SafetyConsentsCard({
  isBn,
  onReviewTerms,
}: SafetyConsentsCardProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            {isBn ? "ব্যবহারের শর্তাবলী ও নিরাপত্তা সম্মতি" : "Terms & safety consents"}
          </h3>
          <p className="text-xs text-[#475569]">
            {isBn
              ? "ডিভাইসে সংরক্ষিত আইনি ও সুরক্ষা নীতি"
              : "Device-bound legal and safety policies"}
          </p>
        </div>

        <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-semibold shrink-0">
          <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
          <span>{isBn ? "সক্রিয়" : "Active"}</span>
        </Tag>
      </div>

      <p className="text-xs text-[#334155] leading-relaxed">
        {isBn
          ? "জরুরি সেবা (৯৯৯) সতর্কতা, সাইবার নিরাপত্তা আইন, অবস্থান গোপনীয়তা ও কমিউনিটি ট্রাস্ট নীতিসমূহ এই ডিভাইসে নির্ধারিত রয়েছে।"
          : "Emergency 999 disclaimer, Cyber Security Act compliance, location privacy, and community trust policies are configured."}
      </p>

      <Button
        onClick={onReviewTerms}
        className="w-full dz-btn-info !min-h-[40px]"
        icon={<FileText className="w-4 h-4" strokeWidth={1.5} />}
      >
        <span className="inline-flex items-center gap-1.5">
          <span>
            {isBn ? "শর্তাবলী দেখুন বা পরিবর্তন করুন" : "Review or change terms"}
          </span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </span>
      </Button>
    </section>
  );
}
