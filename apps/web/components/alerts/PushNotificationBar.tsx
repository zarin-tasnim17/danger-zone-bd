"use client";

import React from "react";
import { Button, Tag } from "antd";
import { AlertTriangle, Bell, BellOff, Check, Info, Volume2 } from "lucide-react";

interface PushNotificationBarProps {
  isBn: boolean;
  pushPermission: NotificationPermission | "unsupported";
  pushSubscribed: boolean;
  isSubscribingPush: boolean;
  onTestSound: () => void;
  onSubscribe: () => void;
  onUnsubscribe: () => void;
}

export default function PushNotificationBar({
  isBn,
  pushPermission,
  pushSubscribed,
  isSubscribingPush,
  onTestSound,
  onSubscribe,
  onUnsubscribe,
}: PushNotificationBarProps) {
  const statusTag = pushSubscribed ? (
    <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-semibold">
      <Check className="w-3 h-3" strokeWidth={1.5} />
      <span>{isBn ? "সক্রিয়" : "Active"}</span>
    </Tag>
  ) : pushPermission === "denied" ? (
    <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A] !font-semibold">
      <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
      <span>{isBn ? "ব্রাউজারে ব্লকড" : "Blocked in browser"}</span>
    </Tag>
  ) : pushPermission === "unsupported" ? (
    <Tag className="!m-0 !bg-[#F8FAFC] !text-[#475569] !border-[#E2E8F0] !font-medium">
      {isBn ? "সমর্থিত নয়" : "Unsupported"}
    </Tag>
  ) : (
    <Tag className="!m-0 !bg-[#F8FAFC] !text-[#475569] !border-[#E2E8F0] !font-medium">
      {isBn ? "নিষ্ক্রিয়" : "Inactive"}
    </Tag>
  );

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[#0F172A]">
            {isBn ? "ওয়েব পুশ অ্যালার্ট নোটিফিকেশন" : "Browser push notifications"}
          </h2>
          {statusTag}
        </div>
        <p className="text-xs text-[#334155] leading-relaxed">
          {isBn
            ? "ট্যাব বন্ধ থাকা অবস্থায়ও আপনার নিরাপত্তা বলয়ের মধ্যে বিপদ সংকেত ও জরুরি অ্যালার্ট পান।"
            : "Receive hazard alerts on your device even when this browser tab is closed."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          onClick={onTestSound}
          className="!min-h-[40px]"
          icon={<Volume2 className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.5} />}
          title={
            isBn
              ? "অ্যালার্ট সাউন্ড ও কম্পন পরীক্ষা করুন"
              : "Test alert chime & vibration"
          }
        >
          {isBn ? "সাউন্ড টেস্ট" : "Test sound"}
        </Button>

        {pushSubscribed ? (
          <Button
            danger
            onClick={onUnsubscribe}
            loading={isSubscribingPush}
            disabled={isSubscribingPush}
            className="!min-h-[40px]"
            icon={<BellOff className="w-4 h-4" strokeWidth={1.5} />}
          >
            {isSubscribingPush
              ? isBn
                ? "বন্ধ হচ্ছে..."
                : "Turning off..."
              : isBn
                ? "অ্যালার্ট বন্ধ করুন"
                : "Turn off alerts"}
          </Button>
        ) : (
          <Button
            onClick={onSubscribe}
            loading={isSubscribingPush}
            disabled={isSubscribingPush || pushPermission === "unsupported"}
            className={`!min-h-[40px] ${
              pushPermission === "denied" ? "!border-[#FDE68A] !bg-[#FFFBEB] !text-[#92400E]" : "dz-btn-info"
            }`}
            icon={
              pushPermission === "denied" ? (
                <Info className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Bell className="w-4 h-4" strokeWidth={1.5} />
              )
            }
          >
            {isSubscribingPush
              ? isBn
                ? "সংযোগ হচ্ছে..."
                : "Connecting..."
              : pushPermission === "denied"
                ? isBn
                  ? "ব্রাউজার সেটিংস থেকে চালু করুন"
                  : "Enable in browser settings"
                : isBn
                  ? "পুশ অ্যালার্ট চালু করুন"
                  : "Enable push alerts"}
          </Button>
        )}
      </div>
    </section>
  );
}
