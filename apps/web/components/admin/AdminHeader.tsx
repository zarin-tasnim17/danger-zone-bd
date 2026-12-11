"use client";

import React from "react";
import { Alert, Button } from "antd";
import {
  Shield,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Keyboard,
  Newspaper,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface AdminHeaderProps {
  user: {
    email?: string | null;
    id?: string;
    role?: string;
  } | null;
  isBn: boolean;
  isLoadingData: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  onOpenShortcuts: () => void;
  onTriggerNewsCrawl: () => void;
  isCrawling: boolean;
  crawlStatus: string | null;
  isCrawlError: boolean;
  dataError: string | null;
  onDismissCrawlStatus?: () => void;
}

export default function AdminHeader({
  user,
  isBn,
  isLoadingData,
  onRefresh,
  onLogout,
  onOpenShortcuts,
  onTriggerNewsCrawl,
  isCrawling,
  crawlStatus,
  isCrawlError,
  dataError,
  onDismissCrawlStatus,
}: AdminHeaderProps) {
  const userEmail = user?.email || user?.id || "Admin";

  return (
    <div className="space-y-4">
      {dataError && (
        <Alert
          type="error"
          showIcon
          icon={<AlertTriangle className="w-4 h-4" />}
          message={<span className="text-xs font-medium">{dataError}</span>}
          action={
            <Button
              size="small"
              type="primary"
              className="dz-btn-info"
              onClick={onRefresh}
            >
              {isBn ? "আবার চেষ্টা করুন" : "Retry"}
            </Button>
          }
        />
      )}

      <header className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-slate-700">
                <Shield className="w-4 h-4 text-[#C81E1E]" />
                {isBn ? "অ্যাডমিন কনসোল" : "Admin Console"}
              </span>
              <span className="text-slate-300">/</span>
              <span
                className="font-mono text-slate-600 truncate max-w-[260px]"
                title={userEmail}
              >
                {userEmail}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {isBn ? "নিরাপত্তা ও মডারেশন কমান্ড" : "Moderation & Operations"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {isBn
                ? "বিপদ রিপোর্ট যাচাই, নাগরিক অ্যাকাউন্ট পরিচালনা এবং অডিট লগ পর্যবেক্ষণ করুন।"
                : "Manage incident reports, citizen accounts, news ingestion, and audit logs."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="primary"
              className="dz-btn-info min-h-[40px] sm:min-h-[36px]"
              onClick={onTriggerNewsCrawl}
              disabled={isCrawling}
              loading={isCrawling}
              icon={!isCrawling ? <Newspaper className="w-4 h-4" /> : undefined}
            >
              {isCrawling
                ? isBn
                  ? "ক্রলার চলছে..."
                  : "Crawling..."
                : isBn
                ? "সংবাদ ক্রলার"
                : "News Crawler"}
            </Button>

            <Button
              onClick={onOpenShortcuts}
              className="min-h-[40px] sm:min-h-[36px]"
              icon={<Keyboard className="w-4 h-4" />}
              title={isBn ? "কিবোর্ড শর্টকাট (?)" : "Keyboard Shortcuts (?)"}
            >
              <span className="hidden sm:inline">
                {isBn ? "শর্টকাট" : "Shortcuts"}
              </span>
            </Button>

            <Button
              onClick={onRefresh}
              disabled={isLoadingData}
              className="min-h-[40px] sm:min-h-[36px]"
              icon={
                <RefreshCw
                  className={`w-4 h-4 ${isLoadingData ? "animate-spin" : ""}`}
                />
              }
            >
              {isBn ? "রিফ্রেশ" : "Refresh"}
            </Button>

            <Link href="/">
              <Button
                className="min-h-[40px] sm:min-h-[36px]"
                icon={<ArrowLeft className="w-4 h-4" />}
              >
                {isBn ? "মানচিত্র" : "Live Map"}
              </Button>
            </Link>

            <Button
              danger
              type="primary"
              onClick={onLogout}
              className="min-h-[40px] sm:min-h-[36px]"
              icon={<LogOut className="w-4 h-4" />}
            >
              {isBn ? "সাইন আউট" : "Sign Out"}
            </Button>
          </div>
        </div>

        {(isCrawling || crawlStatus) && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <Alert
              type={isCrawling ? "info" : isCrawlError ? "error" : "success"}
              showIcon
              closable={!isCrawling && Boolean(onDismissCrawlStatus)}
              onClose={onDismissCrawlStatus}
              icon={
                !isCrawling && !isCrawlError ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : undefined
              }
              message={
                <span className="text-xs font-medium">{crawlStatus}</span>
              }
            />
          </div>
        )}
      </header>
    </div>
  );
}
