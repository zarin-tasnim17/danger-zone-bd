"use client";

import React, { useState } from "react";
import { Modal, Input, Button, Tag } from "antd";
import { Trash2 } from "lucide-react";
import { AdminReport } from "./types";
import { showToast } from "@/store/useToastStore";

interface AdminPurgeModalProps {
  report: AdminReport;
  isBn: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export default function AdminPurgeModal({
  report,
  isBn,
  onClose,
  onConfirm,
}: AdminPurgeModalProps) {
  const [reason, setReason] = useState("");
  const [isPurging, setIsPurging] = useState(false);

  const handleExecute = async () => {
    if (reason.trim().length < 3) {
      showToast(
        isBn
          ? "অপসারণের কারণ কমপক্ষে ৩ অক্ষরের হতে হবে।"
          : "Purge reason must be at least 3 characters.",
        "warning"
      );
      return;
    }

    setIsPurging(true);
    try {
      await onConfirm(reason.trim());
      onClose();
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <Modal
      open
      onCancel={isPurging ? undefined : onClose}
      zIndex={1200}
      width={480}
      destroyOnClose
      maskClosable={!isPurging}
      title={
        <div className="flex items-center gap-2 text-slate-900 text-base font-bold">
          <Trash2 className="w-4 h-4 text-[#C81E1E]" />
          <span>{isBn ? "রিপোর্ট বাতিল ও অপসারণ" : "Purge Hazard Incident"}</span>
        </div>
      }
      footer={
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            onClick={onClose}
            disabled={isPurging}
            className="min-h-[40px] sm:min-h-[36px]"
          >
            {isBn ? "বাতিল" : "Cancel"}
          </Button>
          <Button
            danger
            type="primary"
            onClick={handleExecute}
            loading={isPurging}
            icon={<Trash2 className="w-4 h-4" />}
            className="min-h-[40px] sm:min-h-[36px] font-semibold"
          >
            {isPurging
              ? isBn
                ? "মুছে ফেলা হচ্ছে..."
                : "Purging..."
              : isBn
              ? "স্থায়ীভাবে অপসারণ"
              : "Confirm Purge"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-2">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {isBn
            ? "এই রিপোর্টটি মানচিত্র এবং পাবলিক ফিড থেকে স্থায়ীভাবে অপসারণ করা হবে। অডিট লগে সংরক্ষণের জন্য কারণ উল্লেখ করুন:"
            : "This report will be permanently removed from the live map and public feed. Specify a mandatory audit reason:"}
        </p>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600 font-medium">ID</span>
            <span className="font-mono font-semibold text-slate-900 break-all text-right">
              {report.id}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600 font-medium">
              {isBn ? "বিভাগ" : "Category"}
            </span>
            <span className="font-semibold text-slate-900">
              {report.category?.replace(/_/g, " ")}
            </span>
          </div>
          {report.severity && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">
                {isBn ? "তীব্রতা" : "Severity"}
              </span>
              <Tag
                color={
                  report.severity === "HIGH"
                    ? "red"
                    : report.severity === "MEDIUM"
                    ? "orange"
                    : "green"
                }
                className="m-0 font-semibold"
              >
                {report.severity}
              </Tag>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="purge-reason-input"
            className="block text-xs font-semibold text-slate-700"
          >
            {isBn ? "অপসারণের সুনির্দিষ্ট কারণ *" : "Mandatory Reason *"}
          </label>
          <Input.TextArea
            id="purge-reason-input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              isBn
                ? "যেমন: সরজমিনে পরিদর্শনে কোনো হুমকি পাওয়া যায়নি"
                : "e.g., False alarm confirmed by local field patrol"
            }
            rows={3}
            disabled={isPurging}
          />
        </div>
      </div>
    </Modal>
  );
}
