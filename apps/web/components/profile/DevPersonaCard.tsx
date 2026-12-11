"use client";

import React from "react";
import { Button } from "antd";
import { ChevronDown, ChevronUp, Lock, User } from "lucide-react";

interface DevPersonaCardProps {
  isBn: boolean;
  showDevSandbox: boolean;
  isSwitching: boolean;
  onToggleSandbox: () => void;
  onSwitchIdentity: (anonId: string) => void;
}

export default function DevPersonaCard({
  isBn,
  showDevSandbox,
  isSwitching,
  onToggleSandbox,
  onSwitchIdentity,
}: DevPersonaCardProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggleSandbox}
        className="w-full min-h-[44px] px-5 py-3 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-between gap-2 transition-colors cursor-pointer"
        aria-expanded={showDevSandbox}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Lock className="w-4 h-4 text-[#5B21B6] shrink-0" strokeWidth={1.5} />
          <span className="truncate">
            {isBn
              ? "ডেভেলপার স্যান্ডবক্স ও পারসোনা সুইচিং"
              : "Developer & QA role switcher"}
          </span>
        </span>
        {showDevSandbox ? (
          <ChevronUp className="w-4 h-4 text-[#475569] shrink-0" strokeWidth={1.5} />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#475569] shrink-0" strokeWidth={1.5} />
        )}
      </button>

      {showDevSandbox && (
        <div className="p-5 border-t border-[#E2E8F0] space-y-3">
          <p className="text-xs text-[#334155] leading-relaxed">
            {isBn
              ? "ভূমিকা-ভিত্তিক অনুমতি পরীক্ষা করার জন্য তাৎক্ষণিকভাবে টেস্ট অ্যাকাউন্ট সক্রিয় করুন:"
              : "Switch between test citizen personas to verify role-based access:"}
          </p>

          <Button
            onClick={() => onSwitchIdentity("citizen-tester-02-uuid")}
            loading={isSwitching}
            disabled={isSwitching}
            className="w-full !h-auto !py-2.5 !px-3 !text-left !flex !items-center !justify-between"
          >
            <span className="text-left min-w-0">
              <span className="block text-xs font-semibold text-[#0F172A]">
                {isBn ? "নাগরিক পারসোনা #২" : "Switch to Citizen #2"}
              </span>
              <span
                className="block text-xs text-[#475569] font-normal"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                citizen-tester-02-uuid
              </span>
            </span>
            <User className="w-4 h-4 text-[#475569] shrink-0" strokeWidth={1.5} />
          </Button>
        </div>
      )}
    </section>
  );
}
