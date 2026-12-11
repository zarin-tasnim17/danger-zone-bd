"use client";

import React, { useState } from "react";
import { Empty, Input, Segmented, Tag } from "antd";
import { FileText, Search } from "lucide-react";
import { AdminLog } from "./types";

interface AdminLogsSectionProps {
  logs: AdminLog[];
  isBn: boolean;
}

export default function AdminLogsSection({
  logs,
  isBn,
}: AdminLogsSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("ALL");

  const filteredLogs = logs.filter((log) => {
    const matchesAction =
      actionFilter === "ALL" ||
      (actionFilter === "PURGE" && log.action?.includes("PURGE")) ||
      (actionFilter === "BAN" &&
        log.action?.includes("BAN") &&
        !log.action?.includes("UNBAN")) ||
      (actionFilter === "UNBAN" && log.action?.includes("UNBAN"));

    const matchesSearch =
      !searchQuery.trim() ||
      log.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.targetReportId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.targetUserId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.adminId?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesAction && matchesSearch;
  });

  const actionTag = (action?: string) => {
    const color = action?.includes("PURGE")
      ? "red"
      : action?.includes("UNBAN")
      ? "green"
      : "orange";
    return (
      <Tag color={color} className="m-0 font-mono text-xs font-semibold">
        {action || "ACTION"}
      </Tag>
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="text-sm font-bold text-slate-900">
              {isBn ? "অ্যাডমিন অডিট লগ" : "Admin Audit Trail"}
            </h2>
            <Tag className="m-0 font-mono tabular-nums text-xs">
              {filteredLogs.length}/{logs.length}
            </Tag>
          </div>
          <p className="text-xs text-slate-600">
            {isBn
              ? "রিপোর্ট অপসারণ ও ইউজার মডারেশনের সম্পূর্ণ ইতিহাস।"
              : "Record of report purges, suspensions, and restorations."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <Input
            allowClear
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn ? "অডিট লগ খুঁজুন..." : "Search reason, ID, or admin..."
            }
            prefix={<Search className="w-3.5 h-3.5 text-slate-500" />}
            className="w-full sm:w-64"
          />

          <Segmented
            value={actionFilter}
            onChange={(val) => setActionFilter(String(val))}
            options={[
              { label: isBn ? "সব" : "All", value: "ALL" },
              { label: "Purge", value: "PURGE" },
              { label: "Ban", value: "BAN" },
              { label: "Unban", value: "UNBAN" },
            ]}
          />
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th className="p-3.5">{isBn ? "পদক্ষেপ" : "Action"}</th>
              <th className="p-3.5">{isBn ? "লক্ষ্য আইডি" : "Target ID"}</th>
              <th className="p-3.5">{isBn ? "কারণ" : "Reason"}</th>
              <th className="p-3.5">{isBn ? "অ্যাডমিন আইডি" : "Admin ID"}</th>
              <th className="p-3.5 text-right">{isBn ? "সময়" : "Timestamp"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <span className="text-xs text-slate-600">
                        {isBn
                          ? "কোনো অডিট লগ পাওয়া যায়নি।"
                          : "No audit log entries match criteria."}
                      </span>
                    }
                  />
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3.5 whitespace-nowrap">
                    {actionTag(log.action)}
                  </td>

                  <td className="p-3.5 font-mono text-xs text-slate-700 max-w-[180px] truncate">
                    {log.targetReportId || log.targetUserId || "—"}
                  </td>

                  <td
                    className="p-3.5 max-w-md truncate text-slate-800"
                    title={log.reason || ""}
                  >
                    {log.reason || "—"}
                  </td>

                  <td className="p-3.5 font-mono text-xs text-slate-600 max-w-[140px] truncate">
                    {log.adminId || "—"}
                  </td>

                  <td className="p-3.5 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="md:hidden divide-y divide-slate-100">
        {filteredLogs.length === 0 ? (
          <div className="p-8">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-xs text-slate-600">
                  {isBn
                    ? "কোনো অডিট লগ পাওয়া যায়নি।"
                    : "No audit logs found."}
                </span>
              }
            />
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                {actionTag(log.action)}
                <span className="font-mono tabular-nums text-xs text-slate-600">
                  {new Date(log.createdAt).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-800 leading-relaxed">
                {log.reason || "—"}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-mono break-all min-w-0">
                  {log.targetReportId || log.targetUserId || "—"}
                </span>
                <span className="font-mono shrink-0">
                  {log.adminId?.slice(0, 8) || "Admin"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
