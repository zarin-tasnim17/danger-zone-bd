"use client";

import React, { useState } from "react";
import { Alert, Button, Input } from "antd";
import { Shield, Lock, Mail, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import Link from "next/link";

interface AdminLoginGatewayProps {
  onSuccess?: () => void;
}

export default function AdminLoginGateway({ onSuccess }: AdminLoginGatewayProps) {
  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const { loginAdminWithPassword } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg(
        isBn
          ? "ইমেইল এবং পাসওয়ার্ড উভয়ই প্রয়োজন।"
          : "Both email and password are required."
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      await loginAdminWithPassword(email.trim(), password);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (isBn
            ? "অ্যাডমিন লগইন ব্যর্থ হয়েছে। সঠিক তথ্য দিন।"
            : "Admin login failed. Please check your credentials.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-6">
        <div className="pb-4 border-b border-slate-100 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <Shield className="w-4 h-4 text-[#C81E1E]" />
            <span>{isBn ? "অ্যাডমিন প্রবেশদ্বার" : "Admin Access"}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {isBn ? "অ্যাডমিন কনসোলে সাইন ইন করুন" : "Sign in to Admin Console"}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isBn
              ? "শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন।"
              : "Restricted to authorized DangerZone administrators."}
          </p>
        </div>

        {errorMsg && (
          <Alert
            type="error"
            showIcon
            message={<span className="text-xs font-medium">{errorMsg}</span>}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email-input"
              className="block text-xs font-semibold text-slate-700"
            >
              {isBn ? "অ্যাডমিন ইমেইল" : "Administrator Email"}
            </label>
            <Input
              id="admin-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dangerzone.bd"
              required
              disabled={isLoading}
              prefix={<Mail className="w-4 h-4 text-slate-500 mr-1" />}
              size="large"
              className="text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password-input"
              className="block text-xs font-semibold text-slate-700"
            >
              {isBn ? "পাসওয়ার্ড" : "Password"}
            </label>
            <Input
              id="admin-password-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              disabled={isLoading}
              prefix={<Lock className="w-4 h-4 text-slate-500 mr-1" />}
              suffix={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-slate-900 p-1 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
              size="large"
              className="text-sm"
            />
          </div>

          <Button
            htmlType="submit"
            type="primary"
            loading={isLoading}
            block
            size="large"
            className="dz-btn-info font-semibold min-h-[42px]"
          >
            {isLoading
              ? isBn
                ? "যাচাই হচ্ছে..."
                : "Signing in..."
              : isBn
              ? "কনসোলে প্রবেশ করুন"
              : "Sign in to Console"}
          </Button>
        </form>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? "লাইভ মানচিত্রে ফিরে যান" : "Return to Live Map"}</span>
          </Link>
          <span className="text-xs text-slate-500">
            {isBn ? "নিরাপদ সেশন" : "Protected Route"}
          </span>
        </div>
      </div>
    </div>
  );
}
