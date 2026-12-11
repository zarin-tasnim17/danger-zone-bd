"use client";

import React from "react";
import { Modal, Button } from "antd";
import { Keyboard } from "lucide-react";

interface AdminShortcutsModalProps {
  isBn: boolean;
  onClose: () => void;
}

export default function AdminShortcutsModal({
  isBn,
  onClose,
}: AdminShortcutsModalProps) {
  const shortcuts = [
    {
      key: "P",
      labelEn: "Purge Top Incident",
      labelBn: "শীর্ষ বিপদ রিপোর্ট মুছুন",
      descEn: "Opens purge dialog for the first active incident in the queue",
      descBn: "তালিকার প্রথম সক্রিয় রিপোর্ট সরাসরি মুছে ফেলার ডায়ালগ খোলে",
    },
    {
      key: "B",
      labelEn: "Focus User Defense",
      labelBn: "ইউজার ব্যান বা স্থগিত",
      descEn: "Switches to Citizens & Bans tab for user moderation",
      descBn: "নাগরিক ও ব্যান ট্যাবে নিয়ে যায়",
    },
    {
      key: "Esc",
      labelEn: "Close Dialogs",
      labelBn: "ডায়ালগ বন্ধ করুন",
      descEn: "Dismisses any open modal dialog or popup",
      descBn: "যেকোনো খোলা পপআপ বা ডায়ালগ তাৎক্ষণিক বন্ধ করে",
    },
  ];

  return (
    <Modal
      open
      onCancel={onClose}
      zIndex={1200}
      width={460}
      destroyOnClose
      title={
        <div className="flex items-center gap-2 text-slate-900 text-base font-bold">
          <Keyboard className="w-4 h-4 text-slate-700" />
          <span>{isBn ? "কিবোর্ড শর্টকাট গাইড" : "Admin Keyboard Shortcuts"}</span>
        </div>
      }
      footer={
        <div className="flex justify-end pt-2">
          <Button
            type="primary"
            onClick={onClose}
            className="dz-btn-dark min-h-[40px] sm:min-h-[36px] font-semibold"
          >
            {isBn ? "বুঝেছি" : "Got it"}
          </Button>
        </div>
      }
    >
      <div className="space-y-2.5 pt-2">
        {shortcuts.map((s) => (
          <div
            key={s.key}
            className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900">
                {isBn ? s.labelBn : s.labelEn}
              </div>
              <div className="text-xs text-slate-600 leading-snug mt-0.5">
                {isBn ? s.descBn : s.descEn}
              </div>
            </div>
            <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md text-slate-900 font-mono font-bold text-xs shrink-0">
              {s.key}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  );
}
