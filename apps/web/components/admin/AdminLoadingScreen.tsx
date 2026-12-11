"use client";

import React from "react";
import { Alert, Button } from "antd";
import { ShieldCheck, RefreshCw, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

interface AdminLoadingScreenProps {
  isBn: boolean;
  message?: string;
  subMessage?: string;
  activeStep?: number;
  error?: string | null;
  onRetry?: () => void;
}

export default function AdminLoadingScreen({
  isBn,
  message,
  subMessage,
  activeStep = 2,
  error = null,
  onRetry,
}: AdminLoadingScreenProps) {
  const steps = [
    {
      id: 1,
      title: isBn ? "পরিচয় ও সেশন যাচাই" : "Session & Identity Check",
      desc: isBn
        ? "অ্যাডমিন সেশন টোকেন পরীক্ষা করা হচ্ছে"
        : "Validating active administrator session",
    },
    {
      id: 2,
      title: isBn ? "অ্যাডমিন অনুমতি যাচাই" : "Role Clearance Check",
      desc: isBn
        ? "অ্যাডমিন রোল ও অ্যাক্সেস পরীক্ষা করা হচ্ছে"
        : "Confirming ADMIN role permissions",
    },
    {
      id: 3,
      title: isBn ? "কনসোল ডেটা লোড হচ্ছে" : "Console Data Sync",
      desc: isBn
        ? "রিপোর্ট, অডিট লগ এবং ট্রেন্ড প্রস্তুত হচ্ছে"
        : "Fetching reports, audit logs, and trends",
    },
  ];

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-6">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#C81E1E]" />
            <span>{isBn ? "অ্যাডমিন কনসোল" : "Admin Console"}</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            {message ||
              (isBn ? "অ্যাডমিন প্যানেল চালু হচ্ছে" : "Preparing Admin Workspace")}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            {subMessage ||
              (isBn
                ? "নিরাপদ প্রবেশাধিকার এবং ডেটা সিঙ্ক সম্পন্ন হচ্ছে।"
                : "Completing access verification and loading moderation queues.")}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {steps.map((step) => {
          const isDone = activeStep > step.id;
          const isCurrent = activeStep === step.id;
          return (
            <div
              key={step.id}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                isCurrent
                  ? "bg-slate-50 border-slate-300"
                  : isDone
                  ? "bg-emerald-50/40 border-emerald-200"
                  : "bg-white border-slate-200 opacity-70"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#047857]" />
                ) : isCurrent ? (
                  <RefreshCw className="w-4 h-4 text-[#1D4ED8] animate-spin" />
                ) : (
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-slate-300 text-xs font-mono font-semibold text-slate-500">
                    {step.id}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900">
                  {step.title}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{step.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message={isBn ? "সংযোগ ত্রুটি" : "Connection Issue"}
          description={<span className="text-xs">{error}</span>}
          action={
            onRetry && (
              <Button
                size="small"
                type="primary"
                className="dz-btn-info"
                onClick={onRetry}
                icon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                {isBn ? "আবার চেষ্টা" : "Retry"}
              </Button>
            )
          }
        />
      )}

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isBn ? "মানচিত্রে ফিরুন" : "Back to Live Map"}</span>
        </Link>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {activeStep}/3
        </span>
      </div>
    </div>
  );
}
