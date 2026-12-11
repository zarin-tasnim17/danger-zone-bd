"use client";

import React from "react";
import { Button, Empty, Skeleton } from "antd";
import { AlertTriangle, RotateCcw, Shield } from "lucide-react";

export function SafeZonesLoadingState() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div
          key={n}
          className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <Skeleton.Button active size="small" style={{ width: 110, height: 22 }} />
            <Skeleton.Input active size="small" style={{ width: 72, height: 20 }} />
          </div>
          <Skeleton active title={{ width: "75%" }} paragraph={{ rows: 1, width: "55%" }} />
          <div className="pt-2 border-t border-[#EEF1F5] flex items-center gap-2">
            <Skeleton.Button active style={{ width: "100%", height: 40 }} />
            <Skeleton.Button active style={{ width: 40, height: 40 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

interface SafeZonesErrorStateProps {
  isBn: boolean;
  error: string;
  onRetry: () => void;
}

export function SafeZonesErrorState({ isBn, error, onRetry }: SafeZonesErrorStateProps) {
  return (
    <div className="bg-white border border-[#FECACA] rounded-xl p-8 sm:p-10 text-center max-w-lg mx-auto space-y-3">
      <div className="w-10 h-10 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto text-[#B91C1C]">
        <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">
        {isBn ? "তথ্য লোড করতে ব্যর্থ" : "Unable to load safe shelters"}
      </h3>
      <p className="text-sm text-[#334155] leading-relaxed max-w-sm mx-auto">{error}</p>
      <Button
        type="primary"
        onClick={onRetry}
        icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}
      >
        {isBn ? "পুনরায় চেষ্টা করুন" : "Retry connection"}
      </Button>
    </div>
  );
}

interface SafeZonesEmptyStateProps {
  isBn: boolean;
  onReset: () => void;
}

export function SafeZonesEmptyState({ isBn, onReset }: SafeZonesEmptyStateProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-12 text-center max-w-lg mx-auto">
      <Empty
        image={
          <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#475569]">
            <Shield className="w-6 h-6" strokeWidth={1.5} />
          </div>
        }
        imageStyle={{ height: 52 }}
        description={
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#0F172A]">
              {isBn ? "কোনো আশ্রয়স্থল পাওয়া যায়নি" : "No safe shelters found"}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed max-w-sm mx-auto">
              {isBn
                ? "আপনার ফিল্টারের সাথে মিলে এমন কোনো আশ্রয়স্থল নেই। ফিল্টার পরিবর্তন করে দেখুন।"
                : "No shelters match your search or radius. Reset filters or pick another city."}
            </p>
          </div>
        }
      >
        <Button onClick={onReset} icon={<RotateCcw className="w-4 h-4" strokeWidth={1.5} />}>
          {isBn ? "সব ফিল্টার রিসেট করুন" : "Reset filters"}
        </Button>
      </Empty>
    </div>
  );
}
