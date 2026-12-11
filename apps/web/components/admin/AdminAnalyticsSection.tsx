"use client";

import React from "react";
import { Button, Empty, Progress, Spin, Tag } from "antd";
import {
  BarChart3,
  Clock,
  ShieldAlert,
  TrendingUp,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { AdminTrends } from "./types";

interface AdminAnalyticsSectionProps {
  trends: AdminTrends | null;
  isBn: boolean;
  isLoadingTrends?: boolean;
  onRefreshTrends?: () => void;
}

export default function AdminAnalyticsSection({
  trends,
  isBn,
  isLoadingTrends = false,
  onRefreshTrends,
}: AdminAnalyticsSectionProps) {
  if (!trends || isLoadingTrends) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center gap-3">
        <Spin size="default" />
        <p className="text-xs font-medium text-slate-600">
          {isBn ? "অ্যানালিটিক্স লোড হচ্ছে..." : "Loading analytics data..."}
        </p>
      </div>
    );
  }

  const totalReports = trends.totalReports || 0;
  const byCategoryEntries = Object.entries(
    trends.breakdown?.byCategory || {}
  ).sort((a, b) => b[1] - a[1]);

  const maxCategoryCount = Math.max(
    ...byCategoryEntries.map(([, count]) => count),
    1
  );
  const maxTimelineCount = Math.max(
    ...(trends.timeline || []).map((r) => r.count || 0),
    1
  );

  const highSeverityCount = trends.breakdown?.bySeverity?.HIGH ?? 0;
  const resolvedCount = trends.breakdown?.byStatus?.RESOLVED ?? 0;

  const severityRows = [
    { key: "HIGH", count: trends.breakdown?.bySeverity?.HIGH ?? 0 },
    { key: "MEDIUM", count: trends.breakdown?.bySeverity?.MEDIUM ?? 0 },
    { key: "LOW", count: trends.breakdown?.bySeverity?.LOW ?? 0 },
  ];

  const statusRows = [
    { key: "ACTIVE", count: trends.breakdown?.byStatus?.ACTIVE ?? 0 },
    { key: "RESOLVED", count: trends.breakdown?.byStatus?.RESOLVED ?? 0 },
    { key: "PURGED", count: trends.breakdown?.byStatus?.PURGED ?? 0 },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {isBn ? "মোট রিপোর্ট" : "Total Reports"}
            </span>
            <BarChart3 className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {totalReports}
          </div>
          <p className="text-xs text-slate-600">
            {isBn ? "গত ৩০ দিনের মোট ডেটা" : "Last 30 days"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {isBn ? "রাতের ঝুঁকি অনুপাত" : "Nighttime Ratio"}
            </span>
            <Clock className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {trends.nightReportPercentage ?? 0}%
          </div>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            {trends.nightReportsCount ?? 0}{" "}
            {isBn ? "টি রাতের রিপোর্ট (১০টা-৫টা)" : "nighttime (22:00-05:00)"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {isBn ? "উচ্চ ঝুঁকিপূর্ণ" : "High Severity"}
            </span>
            <ShieldAlert className="w-4 h-4 text-[#C81E1E]" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#C81E1E]">
            {highSeverityCount}
          </div>
          <p className="text-xs text-slate-600">
            {isBn ? "অগ্রাধিকার ভিত্তিতে যাচাইযোগ্য" : "Priority incidents"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {isBn ? "সমাধানকৃত" : "Resolved"}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#047857]" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#047857]">
            {resolvedCount}
          </div>
          <p className="text-xs text-slate-600">
            {isBn ? "যাচাই ও সমাধান সম্পন্ন" : "Verified & closed"}
          </p>
        </div>
      </div>

      {/* 2. Category & Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              {isBn ? "বিভাগ অনুযায়ী বিপদ বিশ্লেষণ" : "Hazard Category Breakdown"}
            </h2>
            <Tag className="m-0 font-mono text-xs">
              {byCategoryEntries.length} {isBn ? "ধরন" : "categories"}
            </Tag>
          </div>

          {byCategoryEntries.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-xs text-slate-600">
                  {isBn ? "কোনো ক্যাটাগরি ডেটা নেই" : "No category data available"}
                </span>
              }
            />
          ) : (
            <div className="space-y-3">
              {byCategoryEntries.map(([category, count]) => {
                const percent = Math.round((count / maxCategoryCount) * 100);
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {category.replace(/_/g, " ")}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        {count}
                      </span>
                    </div>
                    <Progress
                      percent={Math.max(percent, 4)}
                      showInfo={false}
                      strokeColor="#1D4ED8"
                      trailColor="#F1F5F9"
                      size="small"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">
                {isBn ? "তীব্রতা ও অবস্থা বিন্যাস" : "Severity & Status Breakdown"}
              </h2>
              {onRefreshTrends && (
                <Button
                  size="small"
                  onClick={onRefreshTrends}
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  {isBn ? "রিফ্রেশ" : "Refresh"}
                </Button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {severityRows.map((s) => {
                const colorClass =
                  s.key === "HIGH"
                    ? "text-[#C81E1E] border-red-200 bg-red-50/50"
                    : s.key === "MEDIUM"
                    ? "text-[#B45309] border-amber-200 bg-amber-50/50"
                    : "text-[#047857] border-emerald-200 bg-emerald-50/50";
                return (
                  <div
                    key={s.key}
                    className={`p-3 rounded-lg border ${colorClass}`}
                  >
                    <div className="text-xs font-semibold">{s.key}</div>
                    <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
                      {s.count}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {isBn ? "অবস্থা অনুযায়ী" : "By Status"}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {statusRows.map((st) => (
                <div
                  key={st.key}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-slate-700 truncate">
                    {st.key}
                  </span>
                  <span className="text-xs font-bold font-mono tabular-nums text-slate-900">
                    {st.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. Daily Timeline Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#C81E1E]" />
            <h2 className="text-sm font-bold text-slate-900">
              {isBn ? "দৈনিক রিপোর্ট প্রবণতা" : "Daily Incident Timeline"}
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {trends.timeline?.length ?? 0} {isBn ? "দিন" : "days"}
          </span>
        </div>

        {!trends.timeline || trends.timeline.length === 0 ? (
          <div className="p-8">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-xs text-slate-600">
                  {isBn ? "কোনো টাইমলাইন ডেটা নেই" : "No timeline data available"}
                </span>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="p-3.5">{isBn ? "তারিখ" : "Date"}</th>
                  <th className="p-3.5">{isBn ? "সংখ্যা" : "Count"}</th>
                  <th className="p-3.5">{isBn ? "তুলনামূলক মাত্রা" : "Volume"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trends.timeline.map((row) => {
                  const barWidth = Math.round(
                    (row.count / maxTimelineCount) * 100
                  );
                  return (
                    <tr
                      key={row.date}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="p-3.5 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="p-3.5 font-mono tabular-nums font-bold text-[#C81E1E] whitespace-nowrap">
                        {row.count} {isBn ? "টি" : "reports"}
                      </td>
                      <td className="p-3.5 w-1/2 min-w-[140px]">
                        <Progress
                          percent={Math.max(barWidth, 4)}
                          showInfo={false}
                          strokeColor="#C81E1E"
                          trailColor="#F1F5F9"
                          size="small"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
