"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Button, Empty, Input, Progress, Segmented, Select, Spin, Tag } from "antd";
import {
  UserX,
  UserCheck,
  ShieldAlert,
  Clock,
  Search,
  Copy,
  Check,
  Users,
  Phone,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { AdminLog, AdminUser } from "./types";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/store/useToastStore";

interface AdminUsersSectionProps {
  logs: AdminLog[];
  isBn: boolean;
  onSelectBanUser?: (user: AdminUser, action: "ban" | "unban") => void;
  onDirectBanIdentifier?: (
    identifier: string,
    reason: string,
    action: "ban" | "unban"
  ) => Promise<void>;
}

export default function AdminUsersSection({
  logs,
  isBn,
  onSelectBanUser,
  onDirectBanIdentifier,
}: AdminUsersSectionProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersLimit] = useState(20);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy] = useState("createdAt");

  const [manualIdentifier, setManualIdentifier] = useState("");
  const [manualReason, setManualReason] = useState("");
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchUsers = useCallback(
    async (
      search = searchQuery,
      role = roleFilter,
      status = statusFilter,
      page = usersPage,
      sort = sortBy
    ) => {
      setIsLoadingUsers(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (role !== "ALL") params.set("role", role);
        if (status !== "ALL") params.set("status", status);
        params.set("page", String(page));
        params.set("limit", String(usersLimit));
        params.set("sortBy", sort);
        params.set("sortOrder", "desc");

        const data = await apiFetch<{
          users: AdminUser[];
          pagination: { total: number };
        }>(`/admin/users?${params.toString()}`);
        setUsers(data?.users || []);
        setUsersTotal(data?.pagination?.total || 0);
      } catch (err: any) {
        console.warn("[Admin Users Fetch] Error:", err.message);
      } finally {
        setIsLoadingUsers(false);
      }
    },
    [searchQuery, roleFilter, statusFilter, usersPage, usersLimit, sortBy]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(searchQuery, roleFilter, statusFilter, 1, sortBy);
      setUsersPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, roleFilter, statusFilter, sortBy, fetchUsers]);

  const handleCopyUUID = (uuid: string) => {
    navigator.clipboard.writeText(uuid);
    setCopiedId(uuid);
    showToast(
      isBn ? "ইউজার UUID কপি করা হয়েছে!" : "User UUID copied to clipboard!",
      "success"
    );
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleManualSubmit = async (action: "ban" | "unban") => {
    const trimmedId = manualIdentifier.trim();
    if (!trimmedId) {
      showToast(
        isBn
          ? "অনুগ্রহ করে ইউজারের UUID, ইমেইল, মোবাইল বা ডিভাইস আইডি দিন।"
          : "Please enter a user UUID, email, phone, or device ID.",
        "warning"
      );
      return;
    }
    if (manualReason.trim().length < 3) {
      showToast(
        isBn
          ? "কারণ কমপক্ষে ৩ অক্ষরের হতে হবে।"
          : "Reason must be at least 3 characters.",
        "warning"
      );
      return;
    }

    setIsSubmittingManual(true);
    try {
      if (onDirectBanIdentifier) {
        await onDirectBanIdentifier(trimmedId, manualReason.trim(), action);
      } else {
        await apiFetch(
          `/admin/users/${encodeURIComponent(trimmedId)}/${action}`,
          {
            method: "POST",
            body: JSON.stringify({ reason: manualReason.trim() }),
          }
        );
        showToast(
          action === "ban"
            ? isBn
              ? "ইউজার সফলভাবে স্থগিত করা হয়েছে।"
              : "User suspended successfully."
            : isBn
            ? "ইউজার অ্যাকাউন্ট সফলভাবে পুনরুদ্ধার করা হয়েছে।"
            : "User restored successfully.",
          "success"
        );
      }
      setManualIdentifier("");
      setManualReason("");
      fetchUsers();
    } catch (err: any) {
      showToast(err.message || `Failed to ${action} user.`, "error");
    } finally {
      setIsSubmittingManual(false);
    }
  };

  const userActions = logs
    .filter((l) => l.action?.includes("USER") || l.targetUserId)
    .slice(0, 6);

  const totalPages = Math.ceil(usersTotal / usersLimit) || 1;

  return (
    <div className="space-y-6">
      {/* 1. Citizen Directory */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1D4ED8]" />
              <h2 className="text-sm font-bold text-slate-900">
                {isBn
                  ? "নাগরিক ডিরেক্টরি ও মডারেশন"
                  : "Citizen Directory & Moderation"}
              </h2>
              <Tag className="m-0 font-mono tabular-nums text-xs">
                {users.length}/{usersTotal}
              </Tag>
            </div>
            <p className="text-xs text-slate-600">
              {isBn
                ? `মোট ${usersTotal} জন নিবন্ধিত নাগরিক পরিচালনা করা হচ্ছে`
                : `Managing ${usersTotal} registered citizens across email, phone, and device IDs`}
            </p>
          </div>

          <Button
            onClick={() => fetchUsers()}
            disabled={isLoadingUsers}
            icon={
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingUsers ? "animate-spin" : ""}`}
              />
            }
            className="min-h-[40px] sm:min-h-[36px] self-start sm:self-auto"
          >
            {isLoadingUsers
              ? isBn
                ? "রিফ্রেশ হচ্ছে..."
                : "Refreshing..."
              : isBn
              ? "রিফ্রেশ"
              : "Refresh"}
          </Button>
        </div>

        {/* Filter Toolbar */}
        <div className="p-4 sm:px-5 border-b border-slate-100 flex flex-col lg:flex-row gap-3">
          <Input
            allowClear
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn
                ? "ইমেইল, মোবাইল (+880...), ডিভাইস আইডি বা UUID খুঁজুন..."
                : "Search email, phone (+880...), device ID, or UUID..."
            }
            prefix={<Search className="w-3.5 h-3.5 text-slate-500" />}
            className="flex-1"
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <Segmented
              value={statusFilter}
              onChange={(val) => setStatusFilter(String(val))}
              options={[
                { label: isBn ? "সব" : "All", value: "ALL" },
                { label: isBn ? "সক্রিয়" : "Active", value: "ACTIVE" },
                { label: isBn ? "স্থগিত" : "Suspended", value: "BANNED" },
                { label: isBn ? "যাচাইকৃত" : "Verified", value: "VERIFIED" },
              ]}
            />

            <Select
              value={roleFilter}
              onChange={(val) => setRoleFilter(val)}
              className="w-full sm:w-44"
              options={[
                { label: isBn ? "সকল ভূমিকা" : "All Roles", value: "ALL" },
                { label: isBn ? "নাগরিক (USER)" : "Citizens (USER)", value: "USER" },
                {
                  label: isBn ? "রেসপন্ডার" : "Responders",
                  value: "VERIFIED_RESPONDER",
                },
                { label: isBn ? "প্রশাসক (ADMIN)" : "Admins", value: "ADMIN" },
              ]}
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="p-3.5">{isBn ? "নাগরিক পরিচয়" : "Citizen"}</th>
                <th className="p-3.5">
                  {isBn ? "যোগাযোগ ও ডিভাইস" : "Contact & Device"}
                </th>
                <th className="p-3.5">{isBn ? "ভূমিকা" : "Role"}</th>
                <th className="p-3.5">{isBn ? "ট্রাস্ট স্কোর" : "Trust"}</th>
                <th className="p-3.5">{isBn ? "কার্যক্রম" : "Activity"}</th>
                <th className="p-3.5">{isBn ? "অবস্থা" : "Status"}</th>
                <th className="p-3.5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoadingUsers ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center">
                    <div className="inline-flex items-center gap-2 text-xs text-slate-600">
                      <Spin size="small" />
                      <span>
                        {isBn
                          ? "নাগরিক তথ্য লোড হচ্ছে..."
                          : "Loading citizens directory..."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10">
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <span className="text-xs text-slate-600">
                          {isBn
                            ? "কোনো নাগরিক পাওয়া যায়নি।"
                            : "No citizens found matching criteria."}
                        </span>
                      }
                    />
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSuspended = u.isBanned;
                  const displayHandle = u.email || u.anonymousId || u.id;
                  const trustScore = u.trustScore ?? 50;
                  const strokeColor =
                    trustScore >= 70
                      ? "#047857"
                      : trustScore >= 40
                      ? "#B45309"
                      : "#C81E1E";

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="flex flex-col min-w-0">
                          <span
                            className="font-semibold text-slate-900 truncate max-w-[190px]"
                            title={displayHandle}
                          >
                            {displayHandle}
                          </span>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <div className="flex flex-col gap-0.5">
                          {u.phoneNumber ? (
                            <span className="text-xs font-mono tabular-nums text-slate-700 inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#047857]" />
                              {u.phoneNumber}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
                              {isBn ? "ফোন নেই" : "No phone"}
                            </span>
                          )}
                          <span
                            className="text-xs font-mono text-slate-500 truncate max-w-[150px]"
                            title={u.anonymousId}
                          >
                            {u.anonymousId?.slice(0, 12) || "—"}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <Tag
                          color={
                            u.role === "ADMIN"
                              ? "purple"
                              : u.role === "VERIFIED_RESPONDER"
                              ? "blue"
                              : "default"
                          }
                          className="m-0 font-semibold"
                        >
                          {u.role === "VERIFIED_RESPONDER" ? "RESPONDER" : u.role}
                        </Tag>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <div className="w-24 space-y-1">
                          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                            <span className="font-bold text-slate-900">
                              {trustScore}
                            </span>
                            <span className="text-slate-500">/100</span>
                          </div>
                          <Progress
                            percent={Math.max(5, Math.min(100, trustScore))}
                            showInfo={false}
                            strokeColor={strokeColor}
                            trailColor="#F1F5F9"
                            size="small"
                          />
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap font-mono tabular-nums text-xs text-slate-700">
                        <div>
                          <span className="font-bold text-slate-900">
                            {u._count?.reports ?? 0}
                          </span>{" "}
                          {isBn ? "রিপোর্ট" : "reports"}
                        </div>
                        <div className="text-slate-600">
                          <span className="font-bold">
                            {u._count?.votes ?? 0}
                          </span>{" "}
                          {isBn ? "ভোট" : "votes"}
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <Tag
                          color={
                            isSuspended
                              ? "red"
                              : u.isVerified
                              ? "green"
                              : "default"
                          }
                          className="m-0 font-semibold"
                        >
                          {isSuspended
                            ? isBn
                              ? "স্থগিত"
                              : "SUSPENDED"
                            : u.isVerified
                            ? isBn
                              ? "যাচাইকৃত"
                              : "VERIFIED"
                            : isBn
                            ? "সক্রিয়"
                            : "ACTIVE"}
                        </Tag>
                      </td>

                      <td className="p-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="small"
                            onClick={() => handleCopyUUID(u.id)}
                            icon={
                              copiedId === u.id ? (
                                <Check className="w-3.5 h-3.5 text-[#047857]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )
                            }
                            title={isBn ? "UUID কপি করুন" : "Copy UUID"}
                          />
                          {u.role !== "ADMIN" && onSelectBanUser && (
                            <Button
                              size="small"
                              danger={!isSuspended}
                              onClick={() =>
                                onSelectBanUser(
                                  u,
                                  isSuspended ? "unban" : "ban"
                                )
                              }
                            >
                              {isSuspended
                                ? isBn
                                  ? "পুনরুদ্ধার"
                                  : "Restore"
                                : isBn
                                ? "স্থগিত"
                                : "Suspend"}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {isLoadingUsers ? (
            <div className="p-8 text-center">
              <Spin size="small" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-8">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <span className="text-xs text-slate-600">
                    {isBn ? "কোনো নাগরিক পাওয়া যায়নি।" : "No citizens found."}
                  </span>
                }
              />
            </div>
          ) : (
            users.map((u) => {
              const isSuspended = u.isBanned;
              const displayHandle = u.email || u.anonymousId || u.id;
              return (
                <div key={u.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 break-all">
                        {displayHandle}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-600 mt-0.5">
                        Trust: {u.trustScore ?? 50}/100 ·{" "}
                        {u._count?.reports ?? 0} {isBn ? "রিপোর্ট" : "reports"}
                      </div>
                    </div>
                    <Tag
                      color={
                        isSuspended
                          ? "red"
                          : u.isVerified
                          ? "green"
                          : "default"
                      }
                      className="m-0 font-semibold shrink-0"
                    >
                      {isSuspended
                        ? isBn
                          ? "স্থগিত"
                          : "SUSPENDED"
                        : u.isVerified
                        ? isBn
                          ? "যাচাইকৃত"
                          : "VERIFIED"
                        : isBn
                        ? "সক্রিয়"
                        : "ACTIVE"}
                    </Tag>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Button
                      onClick={() => handleCopyUUID(u.id)}
                      icon={
                        copiedId === u.id ? (
                          <Check className="w-3.5 h-3.5 text-[#047857]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )
                      }
                      className="min-h-[40px]"
                    >
                      {isBn ? "UUID কপি" : "Copy UUID"}
                    </Button>

                    {u.role !== "ADMIN" && onSelectBanUser && (
                      <Button
                        danger={!isSuspended}
                        onClick={() =>
                          onSelectBanUser(u, isSuspended ? "unban" : "ban")
                        }
                        className="min-h-[40px]"
                      >
                        {isSuspended
                          ? isBn
                            ? "পুনরুদ্ধার"
                            : "Restore"
                          : isBn
                          ? "স্থগিত"
                          : "Suspend"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {usersTotal > usersLimit && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-slate-600">
              {isBn
                ? `পৃষ্ঠা ${usersPage} / ${totalPages}`
                : `Page ${usersPage} of ${totalPages}`}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="small"
                disabled={usersPage <= 1}
                onClick={() => {
                  const p = usersPage - 1;
                  setUsersPage(p);
                  fetchUsers(searchQuery, roleFilter, statusFilter, p, sortBy);
                }}
                icon={<ChevronLeft className="w-3.5 h-3.5" />}
                className="min-h-[36px]"
              >
                {isBn ? "পূর্ববর্তী" : "Prev"}
              </Button>
              <Button
                size="small"
                disabled={usersPage >= totalPages}
                onClick={() => {
                  const p = usersPage + 1;
                  setUsersPage(p);
                  fetchUsers(searchQuery, roleFilter, statusFilter, p, sortBy);
                }}
                className="min-h-[36px]"
              >
                <span>{isBn ? "পরবর্তী" : "Next"}</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* 2. Direct Override Form & Recent Enforcement Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100 space-y-0.5">
            <div className="flex items-center gap-2">
              <UserX className="w-4 h-4 text-[#C81E1E]" />
              <h3 className="text-sm font-bold text-slate-900">
                {isBn
                  ? "সরাসরি আইডেন্টিফায়ার মডারেশন"
                  : "Direct Identifier Moderation"}
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              {isBn
                ? "ইমেইল, মোবাইল (+880), ডিভাইস আইডি বা UUID দিয়ে সরাসরি ব্যবস্থা নিন।"
                : "Ban or restore an account directly using email, phone, device ID, or UUID."}
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="manual-user-identifier"
                className="block text-xs font-semibold text-slate-700"
              >
                {isBn
                  ? "টার্গেট আইডেন্টিফায়ার *"
                  : "Target Identifier (UUID / Email / Phone / Device ID) *"}
              </label>
              <Input
                id="manual-user-identifier"
                value={manualIdentifier}
                onChange={(e) => setManualIdentifier(e.target.value)}
                placeholder="e.g. user@dangerzone.bd, +8801700..., or UUID"
                disabled={isSubmittingManual}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="manual-user-reason"
                className="block text-xs font-semibold text-slate-700"
              >
                {isBn ? "পদক্ষেপের কারণ *" : "Official Reason *"}
              </label>
              <Input
                id="manual-user-reason"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                placeholder={
                  isBn
                    ? "যেমন: বারবার মিথ্যা জরুরি রিপোর্ট দাখিল"
                    : "e.g., Repeated false incident reports"
                }
                disabled={isSubmittingManual}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                danger
                type="primary"
                onClick={() => handleManualSubmit("ban")}
                loading={isSubmittingManual}
                icon={<UserX className="w-4 h-4" />}
                className="min-h-[40px] sm:min-h-[36px] font-semibold"
              >
                {isBn ? "স্থগিত / ব্যান করুন" : "Suspend / Ban"}
              </Button>

              <Button
                onClick={() => handleManualSubmit("unban")}
                disabled={isSubmittingManual}
                icon={<UserCheck className="w-4 h-4" />}
                className="min-h-[40px] sm:min-h-[36px] font-semibold"
              >
                {isBn ? "পুনরুদ্ধার করুন" : "Restore / Unban"}
              </Button>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Clock className="w-4 h-4 text-slate-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {isBn
                  ? "সাম্প্রতিক ইউজার অ্যাকশন লগ"
                  : "Recent User Moderation History"}
              </h3>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {userActions.length === 0 ? (
                <div className="py-6">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <span className="text-xs text-slate-600">
                        {isBn
                          ? "কোনো ইউজার অ্যাকশন রেকর্ড নেই।"
                          : "No recent user moderation actions."}
                      </span>
                    }
                  />
                </div>
              ) : (
                userActions.map((log) => (
                  <div key={log.id} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Tag
                        color={log.action?.includes("UNBAN") ? "green" : "red"}
                        className="m-0 font-mono text-xs font-semibold"
                      >
                        {log.action}
                      </Tag>
                      <span className="font-mono tabular-nums text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 truncate font-medium">
                      {log.reason}
                    </p>

                    {log.targetUserId && (
                      <div className="font-mono text-xs text-slate-500 truncate">
                        Target: {log.targetUserId}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              {isBn
                ? "সমস্ত অ্যাকশন অডিট লগে সংরক্ষিত হয়"
                : "All user moderations are permanently logged"}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
