"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/shadcn/button";

export function FeedLoadingState() {
  return (
    <div
      className="bg-white rounded-2xl ring-1 ring-black/[0.06] divide-y divide-[var(--hairline)] overflow-hidden"
      aria-busy="true"
      aria-label="Loading incidents"
    >
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="p-4 sm:p-5 space-y-3 animate-pulse">
          <div className="flex items-center justify-between gap-3">
            <div className="h-6 w-32 rounded-full bg-[var(--surface-recessed)]" />
            <div className="h-4 w-24 rounded-full bg-[var(--surface-recessed)]" />
          </div>
          <div className="space-y-2">
            <div className="h-5 w-3/4 rounded-md bg-[var(--surface-recessed)]" />
            <div className="h-4 w-1/2 rounded-md bg-[var(--surface-recessed)]" />
          </div>
          <div className="pt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-16 rounded-full bg-[var(--surface-recessed)]" />
              <div className="h-8 w-16 rounded-full bg-[var(--surface-recessed)]" />
              <div className="h-8 w-20 rounded-full bg-[var(--surface-recessed)]" />
            </div>
            <div className="h-8 w-24 rounded-full bg-[var(--surface-recessed)]" />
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
    <div className="bg-white rounded-2xl ring-1 ring-[#FECACA] p-8 sm:p-10 text-center max-w-lg mx-auto space-y-3.5">
      <div className="w-11 h-11 rounded-full bg-[#FEF2F2] ring-1 ring-[#FECACA] flex items-center justify-center mx-auto text-[#C81E1E]">
        <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <h3
        className={`text-base font-semibold text-[var(--ink-primary)] ${
          isBn ? "leading-[1.5]" : "leading-snug"
        }`}
      >
        {isBn ? "তথ্য লোড করতে ত্রুটি হয়েছে" : "Unable to load incident feed"}
      </h3>
      <p
        className={`text-sm text-[var(--ink-secondary)] max-w-sm mx-auto ${
          isBn ? "leading-[1.65]" : "leading-relaxed"
        }`}
      >
        {error}
      </p>
      <div className="pt-1">
        <Button
          type="button"
          onClick={onRetry}
          className="rounded-full min-h-[40px] px-5 py-2 bg-[#09090B] hover:bg-[#27272A] text-white font-semibold text-xs leading-[1.5]"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
          <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Retry connection"}</span>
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
    <div className="bg-white rounded-2xl ring-1 ring-black/[0.06] p-8 sm:p-12 text-center max-w-lg mx-auto space-y-4">
      <div className="w-12 h-12 rounded-full bg-[#ECFDF5] ring-1 ring-[#A7F3D0] flex items-center justify-center mx-auto text-[#047857]">
        <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
      </div>
      <div className="space-y-1.5">
        <h3
          className={`text-base font-semibold text-[var(--ink-primary)] ${
            isBn ? "leading-[1.5]" : "leading-snug"
          }`}
        >
          {isBn ? "কোনো সক্রিয় বিপদ পাওয়া যায়নি" : "No matching incidents"}
        </h3>
        <p
          className={`text-sm text-[var(--ink-secondary)] max-w-sm mx-auto ${
            isBn ? "leading-[1.65]" : "leading-relaxed"
          }`}
        >
          {isBn
            ? "নির্বাচিত ফিল্টার বা ক্যাটাগরিতে বর্তমানে কোনো বিপদ সংকেত নেই। ফিল্টার পরিবর্তন করুন অথবা নতুন ঘটনা রিপোর্ট করুন।"
            : "No active safety reports match your current filters. Reset filters or submit a new report."}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilters}
          className="rounded-full min-h-[40px] px-4 py-2 bg-white border-0 ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none font-semibold text-xs leading-[1.5]"
        >
          {isBn ? "ফিল্টার মুছুন" : "Reset filters"}
        </Button>
        <Button
          asChild
          className="rounded-full min-h-[40px] px-5 py-2 bg-[#09090B] hover:bg-[#27272A] text-white font-semibold text-xs leading-[1.5]"
        >
          <Link href="/report">
            {isBn ? "নতুন রিপোর্ট করুন" : "Report hazard"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
