"use client";

import React, { useState } from "react";
import { Button, Empty, Input, Segmented, Tag } from "antd";
import { Search, ShieldAlert, Trash2, ThumbsUp, ThumbsDown } from "lucide-react";
import { AdminReport } from "./types";

interface AdminReportsSectionProps {
  reports: AdminReport[];
  isBn: boolean;
  onSelectPurge: (report: AdminReport) => void;
  onSelectBanUser?: (
    user: NonNullable<AdminReport["user"]>,
    action: "ban" | "unban"
  ) => void;
}

export default function AdminReportsSection({
  reports,
  isBn,
  onSelectPurge,
  onSelectBanUser,
}: AdminReportsSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");

  const filteredReports = reports.filter((r) => {
    const matchesSeverity =
      severityFilter === "ALL" || r.severity === severityFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      r.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.user?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const severityTag = (severity?: string) => {
    const color =
      severity === "HIGH" ? "red" : severity === "MEDIUM" ? "orange" : "green";
    return (
      <Tag color={color} className="m-0 font-semibold">
        {severity || "LOW"}
      </Tag>
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header & Filter Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#C81E1E]" />
            <h2 className="text-sm font-bold text-slate-900">
              {isBn ? "সক্রিয় বিপদ রিপোর্ট কিউ" : "Active Hazard Reports"}
            </h2>
            <Tag className="m-0 font-mono tabular-nums text-xs">
              {filteredReports.length}/{reports.length}
            </Tag>
          </div>
          <p className="text-xs text-slate-600">
            {isBn
              ? "অসত্য বা ভুয়া রিপোর্ট অপসারণ করুন এবং রিপোর্টারের অবস্থা পরিচালনা করুন।"
              : "Review incoming hazard reports, purge invalid entries, or suspend abusive reporters."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <Input
            allowClear
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn
                ? "খুঁজুন (বিভাগ, বিবরণ বা আইডি)..."
                : "Search category, description, ID..."
            }
            prefix={<Search className="w-3.5 h-3.5 text-slate-500" />}
            className="w-full sm:w-64"
          />

          <Segmented
            value={severityFilter}
            onChange={(val) => setSeverityFilter(String(val))}
            options={[
              { label: isBn ? "সব" : "All", value: "ALL" },
              { label: "HIGH", value: "HIGH" },
              { label: "MEDIUM", value: "MEDIUM" },
              { label: "LOW", value: "LOW" },
            ]}
          />
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th className="p-3.5">{isBn ? "বিভাগ" : "Category"}</th>
              <th className="p-3.5">{isBn ? "তীব্রতা" : "Severity"}</th>
              <th className="p-3.5">{isBn ? "বিবরণ" : "Description"}</th>
              <th className="p-3.5">{isBn ? "রিপোর্টার" : "Reporter"}</th>
              <th className="p-3.5">{isBn ? "ভোট" : "Votes"}</th>
              <th className="p-3.5">{isBn ? "সময়" : "Time"}</th>
              <th className="p-3.5 text-right">{isBn ? "পদক্ষেপ" : "Action"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <div className="space-y-2">
                        <p className="text-xs text-slate-600">
                          {isBn
                            ? "কোনো রিপোর্ট পাওয়া যায়নি।"
                            : "No incident reports found matching criteria."}
                        </p>
                        {(searchQuery || severityFilter !== "ALL") && (
                          <Button
                            size="small"
                            onClick={() => {
                              setSearchQuery("");
                              setSeverityFilter("ALL");
                            }}
                          >
                            {isBn ? "ফিল্টার রিসেট করুন" : "Reset filters"}
                          </Button>
                        )}
                      </div>
                    }
                  />
                </td>
              </tr>
            ) : (
              filteredReports.map((r, idx) => (
                <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3.5 font-semibold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      {idx === 0 && !searchQuery && severityFilter === "ALL" && (
                        <Tag color="red" className="m-0 font-mono text-xs">
                          [P] TOP
                        </Tag>
                      )}
                      <span>{r.category?.replace(/_/g, " ")}</span>
                    </div>
                  </td>

                  <td className="p-3.5">{severityTag(r.severity)}</td>

                  <td
                    className="p-3.5 max-w-sm truncate text-slate-700"
                    title={r.description || ""}
                  >
                    {r.description || "—"}
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    {r.user ? (
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col min-w-0">
                          <span
                            className="font-semibold text-xs text-slate-900 truncate max-w-[140px]"
                            title={
                              r.user.email || r.user.anonymousId || r.user.id
                            }
                          >
                            {r.user.email
                              ? r.user.email.split("@")[0]
                              : r.user.anonymousId?.slice(0, 10) || "Anon"}
                          </span>
                          <span className="text-xs text-slate-600 font-mono tabular-nums">
                            Trust: {r.user.trustScore ?? 50}/100
                          </span>
                        </div>
                        {onSelectBanUser && r.user.role !== "ADMIN" && (
                          <Button
                            size="small"
                            danger={!r.user.isBanned}
                            onClick={() =>
                              onSelectBanUser(
                                r.user!,
                                r.user?.isBanned ? "unban" : "ban"
                              )
                            }
                          >
                            {r.user.isBanned
                              ? isBn
                                ? "পুনরুদ্ধার"
                                : "Unban"
                              : isBn
                              ? "ব্যান"
                              : "Ban"}
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-500 text-xs">
                        {isBn ? "নাগরিক" : "Citizen"}
                      </span>
                    )}
                  </td>

                  <td className="p-3.5 font-mono tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 mr-2.5 text-[#047857]">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{r.upvotes}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <ThumbsDown className="w-3.5 h-3.5" />
                      <span>{r.downvotes}</span>
                    </span>
                  </td>

                  <td className="p-3.5 text-slate-600 font-mono tabular-nums text-xs whitespace-nowrap">
                    {new Date(r.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>

                  <td className="p-3.5 text-right whitespace-nowrap">
                    <Button
                      size="small"
                      danger
                      onClick={() => onSelectPurge(r)}
                      icon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      {isBn ? "মুছুন" : "Purge"}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="md:hidden divide-y divide-slate-100">
        {filteredReports.length === 0 ? (
          <div className="p-8">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-xs text-slate-600">
                  {isBn
                    ? "কোনো রিপোর্ট পাওয়া যায়নি।"
                    : "No incident reports found."}
                </span>
              }
            />
          </div>
        ) : (
          filteredReports.map((r, idx) => (
            <div key={r.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {idx === 0 && !searchQuery && severityFilter === "ALL" && (
                    <Tag color="red" className="m-0 font-mono text-xs shrink-0">
                      [P]
                    </Tag>
                  )}
                  <span className="font-bold text-xs text-slate-900 truncate">
                    {r.category?.replace(/_/g, " ")}
                  </span>
                </div>
                {severityTag(r.severity)}
              </div>

              {r.description && (
                <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                  {r.description}
                </p>
              )}

              {r.user && (
                <div className="flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <span className="font-mono text-slate-700 truncate min-w-0">
                    {r.user.email || r.user.anonymousId?.slice(0, 12)}
                  </span>
                  {onSelectBanUser && r.user.role !== "ADMIN" && (
                    <Button
                      size="small"
                      danger={!r.user.isBanned}
                      onClick={() =>
                        onSelectBanUser(
                          r.user!,
                          r.user?.isBanned ? "unban" : "ban"
                        )
                      }
                      className="min-h-[36px] shrink-0"
                    >
                      {r.user.isBanned
                        ? isBn
                          ? "পুনরুদ্ধার"
                          : "Unban"
                        : isBn
                        ? "ব্যান"
                        : "Ban"}
                    </Button>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-600">
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#047857]">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{r.upvotes}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>{r.downvotes}</span>
                  </span>
                  <span>
                    {new Date(r.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <Button
                  danger
                  onClick={() => onSelectPurge(r)}
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                  className="min-h-[40px]"
                >
                  {isBn ? "মুছুন" : "Purge"}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
