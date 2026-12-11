"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Alert, ConfigProvider } from "antd";
import Navbar from "@/components/layout/Navbar";
import AdminLoginGateway from "@/components/auth/AdminLoginGateway";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/store/useToastStore";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";

// Modular Admin Components
import AdminHeader from "@/components/admin/AdminHeader";
import AdminTabsNav from "@/components/admin/AdminTabsNav";
import AdminAnalyticsSection from "@/components/admin/AdminAnalyticsSection";
import AdminReportsSection from "@/components/admin/AdminReportsSection";
import AdminUsersSection from "@/components/admin/AdminUsersSection";
import AdminLogsSection from "@/components/admin/AdminLogsSection";
import AdminPurgeModal from "@/components/admin/AdminPurgeModal";
import AdminShortcutsModal from "@/components/admin/AdminShortcutsModal";
import AdminBanModal from "@/components/admin/AdminBanModal";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { RefreshCw } from "lucide-react";
import {
  AdminTab,
  AdminReport,
  AdminLog,
  AdminTrends,
} from "@/components/admin/types";

export default function AdminPage() {
  const { user, logout, initAuth, isLoading: isLoadingAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  // Dashboard Navigation State
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Remote Data State
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [trends, setTrends] = useState<AdminTrends | null>(null);

  // Loading & Error States
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [isLoadingTrends, setIsLoadingTrends] = useState(false);

  // News Crawler State
  const [crawlStatus, setCrawlStatus] = useState<string | null>(null);
  const [crawlError, setCrawlError] = useState<boolean>(false);
  const [isCrawling, setIsCrawling] = useState(false);

  // Modal Dialog States
  const [purgeTarget, setPurgeTarget] = useState<AdminReport | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Ban / Moderation Modal State
  const [banModalTarget, setBanModalTarget] = useState<{
    id: string;
    email?: string | null;
    anonymousId?: string;
    role?: string;
    trustScore?: number;
    isBanned?: boolean;
  } | null>(null);
  const [banModalAction, setBanModalAction] = useState<"ban" | "unban">("ban");

  // Initialize Auth
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Fetch Trends
  const fetchTrends = useCallback(async () => {
    setIsLoadingTrends(true);
    try {
      const data = await apiFetch<AdminTrends>("/admin/analytics/trends");
      setTrends(data);
    } catch (err: any) {
      console.warn("[Admin Trends Fetch] Notice:", err.message);
    } finally {
      setIsLoadingTrends(false);
    }
  }, []);

  // Fetch Full Admin Dashboard Dataset
  const fetchAdminData = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const reportsPromise = (async () => {
        try {
          const adminReportsData = await apiFetch<{ reports: AdminReport[] }>(
            "/admin/reports?limit=50"
          );
          if (adminReportsData && Array.isArray(adminReportsData.reports)) {
            return adminReportsData.reports;
          }
        } catch {
          // Fallback to public reports query if admin reports endpoint has transient issue
        }
        try {
          const fallbackReports = await apiFetch<AdminReport[]>(
            "/reports?minLat=20&maxLat=27&minLng=88&maxLng=93"
          );
          return fallbackReports || [];
        } catch {
          return [];
        }
      })();

      const logsPromise = apiFetch<{ logs: AdminLog[] }>("/admin/logs?page=1&limit=30")
        .then((res) => res?.logs || [])
        .catch(() => [] as AdminLog[]);

      const trendsPromise = apiFetch<AdminTrends>("/admin/analytics/trends")
        .catch(() => null);

      const [reportsData, logsData, trendsData] = await Promise.all([
        reportsPromise,
        logsPromise,
        trendsPromise,
      ]);

      setReports(reportsData);
      setLogs(logsData);
      setTrends(trendsData);
      setHasLoadedOnce(true);
    } catch (err: any) {
      const msg =
        err?.message ||
        (isBn
          ? "অ্যাডমিন ড্যাশবোর্ড ডেটা লোড করতে ব্যর্থ হয়েছে।"
          : "Failed to load admin dashboard data.");
      setDataError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoadingData(false);
    }
  }, [isBn]);

  // Load Dashboard Data once authenticated as ADMIN
  useEffect(() => {
    if (user?.role === "ADMIN") {
      fetchAdminData();
    }
  }, [user?.role, fetchAdminData]);

  // News Crawler Dispatch
  const handleTriggerNewsCrawl = async () => {
    setIsCrawling(true);
    setCrawlError(false);
    setCrawlStatus(
      isBn
        ? "৬৪ জেলার জাতীয় ও আঞ্চলিক সংবাদপত্র থেকে তথ্য সংগ্রহ শুরু হয়েছে..."
        : "Crawling national and regional feeds across 64 districts..."
    );
    try {
      const res = await apiFetch<any>("/admin/news/crawl", {
        method: "POST",
      });
      const newArticles =
        res.totalIngested ?? res.crawledCount ?? res.articleCount ?? res.count ?? 0;
      const verifiedIncidents =
        res.totalVerifiedMatches ?? res.verifiedIncidentCount ?? res.incidentsCreated ?? 0;
      const feedsChecked = res.feedsChecked ?? res.feedsCount ?? 0;
      const statusMsg = isBn
        ? `নিউজ ক্রলিং সম্পন্ন! ${feedsChecked > 0 ? `${feedsChecked}টি ফিড থেকে ` : ""}${newArticles}টি সংবাদ এবং ${verifiedIncidents}টি নতুন বিপদ রিপোর্ট প্রসেস হয়েছে।`
        : `News crawl completed! Processed ${newArticles} articles, identified ${verifiedIncidents} active incidents${feedsChecked > 0 ? ` across ${feedsChecked} feeds` : ""}.`;
      setCrawlStatus(statusMsg);
      setCrawlError(false);
      showToast(statusMsg, "success");
      fetchAdminData();
    } catch (err: any) {
      const errorMsg =
        err.message || (isBn ? "নিউজ ক্রল করতে ব্যর্থ হয়েছে।" : "Failed to run news crawler.");
      setCrawlStatus(errorMsg);
      setCrawlError(true);
      showToast(errorMsg, "error");
    } finally {
      setIsCrawling(false);
    }
  };

  // Purge Report Execution
  const executePurge = async (reason: string) => {
    if (!purgeTarget) return;
    try {
      await apiFetch(`/admin/reports/${purgeTarget.id}/purge`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      showToast(
        isBn ? "রিপোর্টটি সফলভাবে ডাটাবেজ থেকে মোছা হয়েছে।" : "Report purged successfully.",
        "success"
      );
      setPurgeTarget(null);
      fetchAdminData();
    } catch (err: any) {
      showToast(err.message || "Failed to purge report.", "error");
    }
  };

  // Ban / Unban User Execution (Multi-Identifier Supported)
  const handleBanUser = async (identifier: string, reason: string, action: "ban" | "unban") => {
    try {
      await apiFetch(`/admin/users/${encodeURIComponent(identifier)}/${action}`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      showToast(
        action === "ban"
          ? isBn ? "ইউজারকে সফলভাবে নিষিদ্ধ (Ban) করা হয়েছে।" : "User has been banned."
          : isBn ? "ইউজারের নিষেধাজ্ঞা প্রত্যাহার করা হয়েছে।" : "User unbanned successfully.",
        "success"
      );
      setBanModalTarget(null);
      fetchAdminData();
    } catch (err: any) {
      showToast(err.message || `Failed to ${action} user.`, "error");
    }
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (user?.role !== "ADMIN") return;

      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable ||
        target.getAttribute("role") === "combobox" ||
        Boolean(target.closest(".ant-select"))
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      if (e.key === "Escape") {
        setPurgeTarget(null);
        setBanModalTarget(null);
        setShortcutsOpen(false);
      } else if (key === "P") {
        if (reports.length > 0) {
          e.preventDefault();
          setActiveTab("reports");
          setPurgeTarget(reports[0]);
        }
      } else if (key === "B") {
        e.preventDefault();
        setActiveTab("users");
      } else if (e.key === "?" || key === "K") {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user, reports]);

  const highSeverityReportsCount = reports.filter((r) => r.severity === "HIGH").length;

  // 1. Initial Authentication Gate
  if (isLoadingAuth) {
    return (
      <ConfigProvider theme={dangerZoneAntdTheme}>
        <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 selection:bg-[#C81E1E] selection:text-white">
          <Navbar />
          <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center justify-center">
            <AdminLoadingScreen
              isBn={isBn}
              message={isBn ? "প্রশাসক সেশন নিশ্চিত করা হচ্ছে..." : "Verifying Administrator Session..."}
              subMessage={
                isBn
                  ? "প্রশাসনিক পরিচয় ও অনুমতি যাচাইকরণ চলছে..."
                  : "Validating active session and administrative permissions..."
              }
            />
          </main>
        </div>
      </ConfigProvider>
    );
  }

  // 2. Unauthenticated Admin Gate
  if (user?.role !== "ADMIN") {
    return (
      <ConfigProvider theme={dangerZoneAntdTheme}>
        <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 selection:bg-[#C81E1E] selection:text-white">
          <Navbar />
          <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center justify-center">
            <AdminLoginGateway onSuccess={() => fetchAdminData()} />
          </main>
        </div>
      </ConfigProvider>
    );
  }

  // 3. Authenticated Admin Operations Console
  return (
    <ConfigProvider theme={dangerZoneAntdTheme}>
      <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 selection:bg-[#C81E1E] selection:text-white">
        <Navbar />

        <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          <AdminHeader
            user={user}
            isBn={isBn}
            isLoadingData={isLoadingData}
            onRefresh={fetchAdminData}
            onLogout={logout}
            onOpenShortcuts={() => setShortcutsOpen(true)}
            onTriggerNewsCrawl={handleTriggerNewsCrawl}
            isCrawling={isCrawling}
            crawlStatus={crawlStatus}
            isCrawlError={crawlError}
            dataError={dataError}
            onDismissCrawlStatus={() => {
              setCrawlStatus(null);
              setCrawlError(false);
            }}
          />

          {/* Unified 4-Metric Telemetry Strip */}
          <section
            aria-label={isBn ? "অ্যাডমিন সারসংক্ষেপ" : "Admin Telemetry"}
            className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden"
          >
            <div className="p-4 border-r border-slate-200 lg:border-r-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {isBn ? "সক্রিয় রিপোর্ট" : "Active Queue"}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                {reports.length}
              </div>
            </div>

            <div className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {isBn ? "উচ্চ ঝুঁকি" : "High Severity"}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#C81E1E]">
                {highSeverityReportsCount}
              </div>
            </div>

            <div className="p-4 border-r border-slate-200 lg:border-r-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {isBn ? "অডিট লগ" : "Audit Logs"}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                {logs.length}
              </div>
            </div>

            <div className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {isBn ? "৩০ দিনের মোট" : "30-Day Volume"}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1D4ED8]">
                {trends?.totalReports ?? 0}
              </div>
            </div>
          </section>

          {/* Active Refresh Live Status Banner */}
          {isLoadingData && hasLoadedOnce && (
            <Alert
              type="info"
              showIcon
              icon={<RefreshCw className="w-4 h-4 animate-spin" />}
              message={
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">
                    {isBn
                      ? "অ্যাডমিন কনসোল রিফ্রেশ করা হচ্ছে... সর্বশেষ লাইভ তথ্য ফেচ হচ্ছে।"
                      : "Refreshing Admin Console — fetching latest reports and audit logs."}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider hidden sm:inline">
                    {isBn ? "প্রক্রিয়াধীন" : "Syncing"}
                  </span>
                </div>
              }
            />
          )}

          <AdminTabsNav
            activeTab={activeTab}
            onTabChange={setActiveTab}
            reportsCount={reports.length}
            logsCount={logs.length}
            isBn={isBn}
          />

          <div>
            {activeTab === "overview" && (
              <AdminAnalyticsSection
                trends={trends}
                isBn={isBn}
                isLoadingTrends={isLoadingTrends}
                onRefreshTrends={fetchTrends}
              />
            )}

            {activeTab === "reports" && (
              <AdminReportsSection
                reports={reports}
                isBn={isBn}
                onSelectPurge={setPurgeTarget}
                onSelectBanUser={(u, action) => {
                  setBanModalTarget(u);
                  setBanModalAction(action);
                }}
              />
            )}

            {activeTab === "users" && (
              <AdminUsersSection
                logs={logs}
                isBn={isBn}
                onSelectBanUser={(u, action) => {
                  setBanModalTarget(u);
                  setBanModalAction(action);
                }}
                onDirectBanIdentifier={handleBanUser}
              />
            )}

            {activeTab === "logs" && (
              <AdminLogsSection
                logs={logs}
                isBn={isBn}
              />
            )}
          </div>
        </main>

        {purgeTarget && (
          <AdminPurgeModal
            report={purgeTarget}
            isBn={isBn}
            onClose={() => setPurgeTarget(null)}
            onConfirm={executePurge}
          />
        )}

        {banModalTarget && (
          <AdminBanModal
            user={banModalTarget}
            action={banModalAction}
            isBn={isBn}
            onClose={() => setBanModalTarget(null)}
            onConfirm={async (reason) => {
              await handleBanUser(banModalTarget.id, reason, banModalAction);
            }}
          />
        )}

        {shortcutsOpen && (
          <AdminShortcutsModal
            isBn={isBn}
            onClose={() => setShortcutsOpen(false)}
          />
        )}
      </div>
    </ConfigProvider>
  );
}
