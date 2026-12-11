"use client";

import React, { useState } from "react";
import { Modal, Input, Button, Tag } from "antd";
import { UserX, UserCheck, ShieldAlert } from "lucide-react";
import { AdminUser } from "./types";

interface AdminBanModalProps {
  user:
    | AdminUser
    | {
        id: string;
        email?: string | null;
        anonymousId?: string;
        role?: string;
        trustScore?: number;
        isBanned?: boolean;
      };
  action: "ban" | "unban";
  isBn: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export default function AdminBanModal({
  user,
  action,
  isBn,
  onClose,
  onConfirm,
}: AdminBanModalProps) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presets =
    action === "ban"
      ? [
          {
            en: "False Emergency Report",
            bn: "মিথ্যা বা বিভ্রান্তিকর জরুরি রিপোর্ট",
          },
          {
            en: "Malicious Spam / Bots",
            bn: "ক্ষতিকর স্প্যাম ও স্বয়ংক্রিয় বট আক্রমণ",
          },
          {
            en: "Hate Speech / Abuse",
            bn: "বিদ্বেষমূলক বক্তব্য ও অপমানজনক আচরণ",
          },
          {
            en: "Misleading Hazard Coordinates",
            bn: "উদ্দেশ্যপ্রণোদিত বিভ্রান্তিকর অবস্থান ইনপুট",
          },
        ]
      : [
          {
            en: "Identity Verified via Phone / KYC",
            bn: "মোবাইল / কেওয়াইসি যাচাইকরণের পর পুনরুদ্ধার",
          },
          {
            en: "Sanction Period Expired",
            bn: "সাসপেনশন বা শাস্তির মেয়াদ উত্তীর্ণ",
          },
          {
            en: "Appeal Approved by Administration",
            bn: "প্রশাসনিক আবেদন অনুমোদিত",
          },
        ];

  const handleSubmit = async () => {
    if (reason.trim().length < 3) return;
    setIsSubmitting(true);
    try {
      await onConfirm(reason.trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayName = user.email || user.anonymousId || user.id;

  return (
    <Modal
      open
      onCancel={isSubmitting ? undefined : onClose}
      zIndex={1200}
      width={520}
      destroyOnClose
      maskClosable={!isSubmitting}
      title={
        <div className="flex items-center gap-2 text-slate-900 text-base font-bold">
          {action === "ban" ? (
            <UserX className="w-4 h-4 text-[#C81E1E]" />
          ) : (
            <UserCheck className="w-4 h-4 text-[#047857]" />
          )}
          <span>
            {action === "ban"
              ? isBn
                ? "নাগরিক সাসপেনশন নিশ্চিতকরণ"
                : "Confirm Citizen Suspension"
              : isBn
              ? "নাগরিক অ্যাকাউন্ট পুনরুদ্ধার"
              : "Confirm Account Restoration"}
          </span>
        </div>
      }
      footer={
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-[40px] sm:min-h-[36px]"
          >
            {isBn ? "বাতিল" : "Cancel"}
          </Button>
          <Button
            type="primary"
            danger={action === "ban"}
            className={`min-h-[40px] sm:min-h-[36px] font-semibold ${
              action === "unban" ? "dz-btn-info" : ""
            }`}
            disabled={isSubmitting || reason.trim().length < 3}
            loading={isSubmitting}
            onClick={handleSubmit}
            icon={
              action === "ban" ? (
                <UserX className="w-4 h-4" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )
            }
          >
            {isSubmitting
              ? isBn
                ? "প্রক্রিয়াধীন..."
                : "Processing..."
              : action === "ban"
              ? isBn
                ? "সাসপেন্ড নিশ্চিত করুন"
                : "Confirm Suspension"
              : isBn
              ? "পুনরুদ্ধার নিশ্চিত করুন"
              : "Confirm Restoration"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-2">
        <p className="text-xs text-slate-600 leading-relaxed">
          {action === "ban"
            ? isBn
              ? "প্ল্যাটফর্মে সাময়িক বা স্থায়ী প্রবেশাধিকার স্থগিত করুন এবং রিপোর্টিং ও ভোটিং বন্ধ করুন।"
              : "Revoke active session and prevent reporting or voting."
            : isBn
            ? "নাগরিকের স্থগিতাদেশ তুলে নিয়ে স্বাভাবিক অবস্থা পুনরুদ্ধার করুন।"
            : "Restore active status and allow reporting and voting."}
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600 font-medium">
              {isBn ? "টার্গেট নাগরিক" : "Target Citizen"}
            </span>
            <span
              className="font-mono font-semibold text-slate-900 break-all text-right"
              title={displayName}
            >
              {displayName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600 font-medium">
              {isBn ? "ট্রাস্ট স্কোর" : "Trust Score"}
            </span>
            <Tag className="m-0 font-mono tabular-nums font-semibold">
              {user.trustScore ?? 50} / 100
            </Tag>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600 font-medium">UUID</span>
            <span className="font-mono text-slate-600 break-all text-right">
              {user.id}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700">
            {isBn ? "প্রিসেট কারণ নির্বাচন করুন" : "Quick Reason Presets"}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset, idx) => (
              <Button
                key={idx}
                size="small"
                onClick={() => setReason(isBn ? preset.bn : preset.en)}
                className="text-xs h-auto py-1"
              >
                {isBn ? preset.bn : preset.en}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ban-reason-input"
            className="block text-xs font-semibold text-slate-700"
          >
            {isBn ? "অ্যাকশনের বিস্তারিত কারণ *" : "Official Moderation Reason *"}
          </label>
          <Input.TextArea
            id="ban-reason-input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              action === "ban"
                ? isBn
                  ? "যেমন: বারবার মিথ্যা ছিনতাইয়ের রিপোর্ট দাখিল ও রেটিং ম্যানিপুলেশন"
                  : "e.g., Repeated false incident reports and suspicious spamming"
                : isBn
                ? "যেমন: আবেদন পর্যালোচনা করে অ্যাকাউন্ট স্বাভাবিক করা হলো"
                : "e.g., Appeal reviewed and account restored to good standing"
            }
            rows={3}
            disabled={isSubmitting}
          />
        </div>

        <div className="text-xs text-slate-600 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            {isBn
              ? "এই পদক্ষেপ প্রশাসনিক অডিট লগে স্থায়ীভাবে লিপিবদ্ধ হবে।"
              : "This action will be permanently recorded in the audit log."}
          </span>
        </div>
      </div>
    </Modal>
  );
}
