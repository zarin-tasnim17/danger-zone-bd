"use client";

import React from "react";
import { Alert, Avatar, Button, Divider, Popconfirm, Progress, Skeleton, Tag } from "antd";
import {
  BadgeCheck,
  Check,
  Clock,
  Copy,
  Fingerprint,
  KeyRound,
  RefreshCw,
  Shield,
  User,
} from "lucide-react";
import type { AuthUser } from "@/store/useAuthStore";

interface CitizenIdentityCardProps {
  isBn: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  deviceId: string | null;
  copiedField: string | null;
  onCopy: (text: string, fieldName: string) => void;
  onResetDevice: () => void;
}

export default function CitizenIdentityCard({
  isBn,
  isLoading,
  user,
  deviceId,
  copiedField,
  onCopy,
  onResetDevice,
}: CitizenIdentityCardProps) {
  if (isLoading && !user) {
    return (
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3.5">
          <Skeleton.Avatar active size={48} />
          <Skeleton active title={{ width: "50%" }} paragraph={{ rows: 1, width: "35%" }} />
        </div>
        <Divider className="!my-2" />
        <Skeleton active title={{ width: "40%" }} paragraph={{ rows: 3, width: ["100%", "90%", "80%"] }} />
      </section>
    );
  }

  const trustScore = user?.trustScore ?? 0;
  const isBanned = Boolean(user?.isBanned);

  const trustStrokeColor = isBanned
    ? "#C81E1E"
    : trustScore >= 75
      ? "#047857"
      : trustScore >= 50
        ? "#1D4ED8"
        : "#B45309";

  const trustTagClass = isBanned
    ? "!bg-[#FEF2F2] !text-[#B91C1C] !border-[#FECACA]"
    : trustScore >= 75
      ? "!bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]"
      : trustScore >= 50
        ? "!bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE]"
        : "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]";

  const roleTitle =
    user?.role === "ADMIN"
      ? isBn
        ? "সিস্টেম অ্যাডমিনিস্ট্রেটর"
        : "System Administrator"
      : user?.role === "VERIFIED_RESPONDER"
        ? isBn
          ? "যাচাইকৃত নাগরিক রেসপন্ডার"
          : "Verified Citizen Responder"
        : isBn
          ? "সুরক্ষিত বেনামী নাগরিক"
          : "Anonymous Citizen";

  const statusTag = isBanned ? (
    <Tag className="!m-0 !bg-[#FEF2F2] !text-[#B91C1C] !border-[#FECACA] !font-semibold">
      {isBn ? "নিষিদ্ধ অ্যাকাউন্ট" : "Banned"}
    </Tag>
  ) : user?.role === "ADMIN" ? (
    <Tag className="!m-0 !bg-[#F5F3FF] !text-[#5B21B6] !border-[#DDD6FE] !font-semibold">
      {isBn ? "অ্যাডমিন" : "Admin"}
    </Tag>
  ) : user?.role === "VERIFIED_RESPONDER" ? (
    <Tag className="!m-0 !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0] !font-semibold">
      {isBn ? "যাচাইকৃত রেসপন্ডার" : "Verified responder"}
    </Tag>
  ) : (
    <Tag className="!m-0 !bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE] !font-semibold">
      {isBn ? "সক্রিয় নাগরিক" : "Active citizen"}
    </Tag>
  );

  const avatarIcon =
    user?.role === "ADMIN" ? (
      <Shield className="w-5 h-5 text-[#5B21B6]" strokeWidth={1.5} />
    ) : user?.role === "VERIFIED_RESPONDER" ? (
      <BadgeCheck className="w-5 h-5 text-[#047857]" strokeWidth={1.5} />
    ) : (
      <User className="w-5 h-5 text-[#334155]" strokeWidth={1.5} />
    );

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5">
      {isBanned && (
        <Alert
          type="error"
          showIcon
          message={
            <span className="text-xs font-semibold text-[#B91C1C]">
              {isBn ? "এই অ্যাকাউন্টটি সীমাবদ্ধ করা হয়েছে" : "Account restricted"}
            </span>
          }
          description={
            <span className="text-xs text-[#334155]">
              {isBn
                ? "সম্প্রদায় নীতিমালা লঙ্ঘনের কারণে এই ডিভাইস অ্যাকাউন্ট থেকে রিপোর্ট ও ভোট কার্যক্রম বন্ধ রয়েছে।"
                : "Submissions and voting are disabled on this device due to policy violations."}
            </span>
          }
          className="!rounded-xl"
        />
      )}

      {/* Identity Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar
            size={48}
            icon={avatarIcon}
            className="!bg-[#F1F5F9] !border !border-[#E2E8F0] shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-medium text-[#475569] block">
              {isBn ? "বর্তমান নাগরিক স্ট্যাটাস" : "Citizen tier"}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A] leading-tight">
                {roleTitle}
              </h2>
              {statusTag}
            </div>
          </div>
        </div>
      </div>

      <Divider className="!my-1" />

      {/* Community Trust Score */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#0F172A]">
            {isBn ? "কমিউনিটি ট্রাস্ট স্কোর" : "Community trust score"}
          </span>
          <Tag
            className={`!m-0 !font-semibold tabular-nums ${trustTagClass}`}
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {trustScore} / 100
          </Tag>
        </div>

        <Progress
          percent={Math.min(100, Math.max(0, trustScore))}
          showInfo={false}
          strokeColor={trustStrokeColor}
          trailColor="#EEF1F5"
          size={{ height: 8 }}
        />

        <p className="text-xs text-[#334155] leading-relaxed">
          {isBn
            ? "ট্রাস্ট স্কোর কমিউনিটি ভেরিফিকেশনের মাধ্যমে বৃদ্ধি পায়: বাস্তব রিপোর্ট নিশ্চিত হলে (+৫), সহায়ক তথ্য যোগ করলে (+২), সহনাগরিকদের সমর্থনে (+১)। ভুয়া তথ্য দিলে স্কোর কমে যায় (-১০)।"
            : "Trust increases with verified incident reports (+5), accurate hazard updates (+2), and community confirmations (+1). False reports reduce trust (-10)."}
        </p>
      </div>

      <Divider className="!my-1" />

      {/* Session & Identity Metadata */}
      <div className="space-y-3.5">
        {/* User UUID */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#475569] inline-flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
              <span>{isBn ? "ইউজার ইউইউআইডি" : "User UUID"}</span>
            </span>
            <Button
              size="small"
              onClick={() => user?.id && onCopy(user.id, "uuid")}
              disabled={!user?.id}
              icon={
                copiedField === "uuid" ? (
                  <Check className="w-3 h-3 text-[#047857]" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-3 h-3 text-[#475569]" strokeWidth={1.5} />
                )
              }
            >
              <span className={copiedField === "uuid" ? "text-[#065F46]" : ""}>
                {copiedField === "uuid"
                  ? isBn
                    ? "কপি হয়েছে"
                    : "Copied"
                  : isBn
                    ? "কপি"
                    : "Copy"}
              </span>
            </Button>
          </div>
          <div
            className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A] break-all select-all"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {user?.id || (isBn ? "লোড হচ্ছে..." : "Loading...")}
          </div>
        </div>

        {/* Device Fingerprint */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#475569] inline-flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
              <span>{isBn ? "ডিভাইস ফিঙ্গারপ্রিন্ট" : "Device ID"}</span>
            </span>
            <Button
              size="small"
              onClick={() => deviceId && onCopy(deviceId, "device")}
              disabled={!deviceId}
              icon={
                copiedField === "device" ? (
                  <Check className="w-3 h-3 text-[#047857]" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-3 h-3 text-[#475569]" strokeWidth={1.5} />
                )
              }
            >
              <span className={copiedField === "device" ? "text-[#065F46]" : ""}>
                {copiedField === "device"
                  ? isBn
                    ? "কপি হয়েছে"
                    : "Copied"
                  : isBn
                    ? "কপি"
                    : "Copy"}
              </span>
            </Button>
          </div>
          <div
            className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A] break-all select-all"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {deviceId || (isBn ? "লোড হচ্ছে..." : "Loading...")}
          </div>
        </div>

        {user?.createdAt && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
            <span className="text-[#475569] inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
              <span>{isBn ? "অ্যাকাউন্ট সৃষ্টি:" : "Registered on:"}</span>
            </span>
            <span className="font-medium text-[#0F172A]">
              {new Date(user.createdAt).toLocaleDateString(isBn ? "bn-BD" : "en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        )}
      </div>

      <Divider className="!my-1" />

      {/* Destructive Identity Reset */}
      <Popconfirm
        placement="top"
        title={isBn ? "নতুন বেনামী পরিচয় তৈরি করবেন?" : "Reset anonymous identity?"}
        description={
          isBn
            ? "এতে বর্তমান ডিভাইস সেশন পরিবর্তন হয়ে একটি নতুন বেনামী পরিচয় তৈরি হবে।"
            : "This replaces your current device session with a new anonymous citizen ID."
        }
        okText={isBn ? "রিসেট করুন" : "Reset ID"}
        cancelText={isBn ? "বাতিল" : "Cancel"}
        okButtonProps={{ danger: true }}
        onConfirm={onResetDevice}
      >
        <Button
          danger
          className="w-full !min-h-[40px]"
          icon={<RefreshCw className="w-4 h-4" strokeWidth={1.5} />}
        >
          {isBn ? "নতুন বেনামী পরিচয় তৈরি করুন" : "Reset to new anonymous ID"}
        </Button>
      </Popconfirm>
    </section>
  );
}
