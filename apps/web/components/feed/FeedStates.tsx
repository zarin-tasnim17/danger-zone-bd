"use client";

import React from "react";
import Link from "next/link";
import { Button, Empty, Skeleton } from "antd";
import { AlertTriangle, RotateCcw, ShieldCheck } from "lucide-react";

export function FeedLoadingState() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading incidents">
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton.Button active size="small" style={{ width: 130, height: 22 }} />
            <Skeleton.Input active size="small" style={{ width: 88, height: 18 }} />
          </div>
          <Skeleton active title={{ width: "68%" }} paragraph={{ rows: 2, width: ["92%", "48%"] }} />
          <div className="pt-2 border-t border-[#EEF1F5] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton.Button active size="small" style={{ width: 64, height: 32 }} />
              <Skeleton.Button active size="small" style={{ width: 64, height: 32 }} />
              <Skeleton.Button active size="small" style={{ width: 36, height: 32 }} />
            </div>
            <Skeleton.Button active size="small" style={{ width: 96, height: 32 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

interface FeedErrorStateProps {
  isBn: boolean;
  error: string;
  onRetry: () => void;
}

export function FeedErrorState({ isBn, error, onRetry }: FeedErrorStateProps) {
  return (
    <div className="bg-white border border-[#FECACA] rounded-xl p-8 sm:p-10 text-center max-w-lg mx-auto space-y-3">
      <div className="w-10 h-10 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto text-[#B91C1C]">
        <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">
        {isBn ? "তথ্য লোড করতে ত্রুটি হয়েছে" : "Unable to load incident feed"}
      </h3>
      <p className="text-sm text-[#334155] leading-relaxed max-w-sm mx-auto">{error}</p>
      <div className="pt-1">
        <Button
          type="primary"
          onClick={onRetry}
          icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
        >
          {isBn ? "পুনরায় চেষ্টা করুন" : "Retry connection"}
        </Button>
      </div>
    </div>
  );
}

interface FeedEmptyStateProps {
  isBn: boolean;
  onResetFilters: () => void;
}

export function FeedEmptyState({ isBn, onResetFilters }: FeedEmptyStateProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-12 text-center max-w-lg mx-auto">
      <Empty
        image={
          <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center mx-auto text-[#065F46]">
            <ShieldCheck className="w-6 h-6" strokeWidth={1.5} />
          </div>
        }
        imageStyle={{ height: 52 }}
        description={
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#0F172A]">
              {isBn ? "কোনো সক্রিয় বিপদ পাওয়া যায়নি" : "No matching incidents"}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed max-w-sm mx-auto">
              {isBn
                ? "নির্বাচিত ফিল্টার বা ক্যাটাগরিতে বর্তমানে কোনো বিপদ সংকেত নেই। ফিল্টার পরিবর্তন করুন অথবা নতুন ঘটনা রিপোর্ট করুন।"
                : "No active safety reports match your current filters. Reset filters or submit a new report."}
            </p>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Button onClick={onResetFilters}>
            {isBn ? "ফিল্টার মুছুন" : "Reset filters"}
          </Button>
          <Link href="/report">
            <Button type="primary">
              {isBn ? "নতুন রিপোর্ট করুন" : "Report hazard"}
            </Button>
          </Link>
        </div>
      </Empty>
    </div>
  );
}
