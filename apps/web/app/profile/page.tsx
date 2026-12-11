"use client";

import React, { useState, useEffect } from "react";
import { ConfigProvider } from "antd";
import Navbar from "@/components/layout/Navbar";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { showToast } from "@/store/useToastStore";
import ProfileHeader from "@/components/profile/ProfileHeader";
import CitizenIdentityCard from "@/components/profile/CitizenIdentityCard";
import SafetyConsentsCard from "@/components/profile/SafetyConsentsCard";
import DevPersonaCard from "@/components/profile/DevPersonaCard";

export default function ProfilePage() {
  const { user, deviceId, isLoading, initAuth, resetAnonymousIdentity, refreshProfile } =
    useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);
  const [showDevSandbox, setShowDevSandbox] = useState(false);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSwitchIdentity = async (anonId: string) => {
    setIsSwitching(true);
    try {
      localStorage.setItem("bd_safety_device_id", anonId);
      await apiFetch("/auth/device", {
        method: "POST",
        body: JSON.stringify({ anonymousId: anonId }),
      });
      const switchedUser = await initAuth();
      showToast(
        isBn
          ? `সেশন সফলভাবে পরিবর্তন করা হয়েছে: ${switchedUser?.email || anonId}`
          : `Switched session to: ${switchedUser?.email || anonId}`,
        "success"
      );
    } catch (err: any) {
      showToast(`Identity switch failed: ${err.message}`, "error");
    } finally {
      setIsSwitching(false);
    }
  };

  const handleResetDevice = async () => {
    await resetAnonymousIdentity();
    showToast(
      isBn
        ? "নতুন বেনামী ডিভাইস পরিচয় তৈরি করা হয়েছে।"
        : "New anonymous device identity generated.",
      "success"
    );
  };

  const handleReviewTerms = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-safety-terms-modal"));
    }
  };

  const trustScore = user?.trustScore ?? 0;

  return (
    <ConfigProvider theme={dangerZoneAntdTheme}>
      <div
        className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#0F172A] overflow-x-hidden w-full"
        style={{
          fontFamily:
            "var(--font-jakarta), var(--font-noto-bengali), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <Navbar />

        <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <ProfileHeader
            isBn={isBn}
            isLoading={isLoading}
            trustScore={trustScore}
            reportsCount={user?._count?.reports ?? 0}
            votesCount={user?._count?.votes ?? 0}
            alertZonesCount={user?._count?.alertZones ?? 0}
            onRefresh={() => refreshProfile()}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 min-w-0">
              <CitizenIdentityCard
                isBn={isBn}
                isLoading={isLoading}
                user={user}
                deviceId={deviceId}
                copiedField={copiedField}
                onCopy={copyToClipboard}
                onResetDevice={handleResetDevice}
              />
            </div>

            <div className="lg:col-span-5 space-y-5 min-w-0">
              <SafetyConsentsCard isBn={isBn} onReviewTerms={handleReviewTerms} />

              {process.env.NODE_ENV === "development" && (
                <DevPersonaCard
                  isBn={isBn}
                  showDevSandbox={showDevSandbox}
                  isSwitching={isSwitching}
                  onToggleSandbox={() => setShowDevSandbox((prev) => !prev)}
                  onSwitchIdentity={handleSwitchIdentity}
                />
              )}
            </div>
          </div>
        </main>
      </div>
    </ConfigProvider>
  );
}
