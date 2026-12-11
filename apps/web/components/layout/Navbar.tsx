"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, ConfigProvider, Drawer, Input } from "antd";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useFilterStore } from "@/store/useFilterStore";
import { useAuthStore } from "@/store/useAuthStore";
import { getTranslation } from "@/lib/translations";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
import {
  ShieldAlert,
  Menu,
  X,
  PlusCircle,
  Search,
  Shield,
  Map,
  ListFilter,
  Navigation,
  Bell,
  UserCheck,
  FlaskConical,
  Lock,
  RotateCcw,
} from "lucide-react";
import CategoryFilterPopover from "./CategoryFilterPopover";

interface NavbarProps {
  totalIncidents?: number;
  onOpenReportModal?: () => void;
  showFilters?: boolean;
}

export default function Navbar({
  totalIncidents = 0,
  onOpenReportModal,
  showFilters = false,
}: NavbarProps) {
  const pathname = usePathname();
  const { language, toggleLanguage } = useLanguageStore();
  const {
    selectedSeverity,
    setSeverity,
    selectedCategories,
    toggleCategory,
    clearCategories,
    searchQuery,
    setSearchQuery,
    resetFilters,
  } = useFilterStore();
  const user = useAuthStore((state) => state.user);
  const t = getTranslation(language);
  const isBn = language === "bn";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-close mobile drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const hasActiveFilters =
    selectedSeverity !== "all" ||
    selectedCategories.length > 0 ||
    searchQuery.trim() !== "";

  const navLinks = [
    { name: isBn ? "লাইভ ম্যাপ" : "Live Map", href: "/", icon: Map },
    { name: isBn ? "ফিড" : "Feed", href: "/feed", icon: ListFilter },
    { name: isBn ? "আশ্রয়স্থল" : "Safe Shelters", href: "/safe-zones", icon: Shield },
    { name: isBn ? "নিরাপদ পথ" : "Safe Routes", href: "/routes", icon: Navigation },
    { name: isBn ? "সতর্কতা" : "Alerts", href: "/alerts", icon: Bell },
    { name: isBn ? "প্রোফাইল" : "Profile", href: "/profile", icon: UserCheck },
    ...(process.env.NODE_ENV !== "production"
      ? [{ name: "Dev Test", href: "/dev-test", icon: FlaskConical }]
      : []),
  ];

  return (
    <ConfigProvider theme={dangerZoneAntdTheme}>
      <header className="w-full bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-30 select-none">
        {/* Main Single-Row Command Navbar */}
        <div className="max-w-[1536px] w-full mx-auto px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo & Live Active Counter */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 min-w-0 group"
          >
            <div className="w-9 h-9 rounded-lg bg-[#C81E1E] flex items-center justify-center text-white shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 group-hover:text-[#C81E1E] transition-colors whitespace-nowrap">
                  {isBn ? "বিপদ সংকেত" : "DANGER ZONE"}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-red-50 text-[#B91C1C] border border-red-200 font-mono tabular-nums whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-[#C81E1E] shrink-0" />
                  <span>
                    {totalIncidents} {isBn ? "সক্রিয়" : "Active"}
                  </span>
                </span>
              </div>
              <p className="text-xs text-slate-600 hidden 2xl:block whitespace-nowrap leading-tight">
                {isBn
                  ? "বাংলাদেশ নাগরিক নিরাপত্তা নেটওয়ার্ক"
                  : "Bangladesh Civic Safety Network"}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Rail (xl+ to prevent wrapping in EN & BN) */}
          <nav
            aria-label={isBn ? "মূল নেভিগেশন" : "Primary Navigation"}
            className="hidden xl:flex items-center gap-1 bg-[#F6F7F9] p-1 rounded-lg border border-slate-200 shrink-0"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors shrink-0 ${
                    isActive
                      ? "bg-white text-slate-900 border border-slate-200 font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/70 border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-[#C81E1E]" : "text-slate-600"
                    }`}
                  />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Toggle, Admin/Citizen Badge, Report Threat CTA, Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher (EN | বাংলা) */}
            <div className="flex items-center p-0.5 bg-[#F6F7F9] border border-slate-200 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => language !== "en" && toggleLanguage()}
                className={`px-2.5 min-h-[36px] sm:min-h-[32px] rounded-md transition-colors text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  language === "en"
                    ? "bg-white text-slate-900 font-bold border border-slate-200"
                    : "text-slate-600 hover:text-slate-900 border border-transparent"
                }`}
                title="English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => language !== "bn" && toggleLanguage()}
                className={`px-2.5 min-h-[36px] sm:min-h-[32px] rounded-md transition-colors text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  language === "bn"
                    ? "bg-white text-slate-900 font-bold border border-slate-200"
                    : "text-slate-600 hover:text-slate-900 border border-transparent"
                }`}
                title="বাংলা"
              >
                বাংলা
              </button>
            </div>

            {/* Admin Console Link or Citizen Trust Score Pill */}
            {user?.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="hidden sm:inline-flex bg-[#0F172A] hover:bg-slate-800 text-white border border-[#0F172A] text-xs font-semibold px-3 min-h-[36px] rounded-lg items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
                title="Open Admin Moderation Console"
              >
                <Lock className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                <span>Admin</span>
              </Link>
            ) : (
              <Link
                href="/profile"
                className="hidden 2xl:inline-flex items-center gap-1.5 px-3 min-h-[36px] bg-[#F6F7F9] hover:bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700 transition-colors shrink-0 whitespace-nowrap"
                title="Citizen Trust Score & Identity"
              >
                <span className="w-2 h-2 rounded-full bg-[#047857] shrink-0" />
                <span className="font-semibold text-slate-900">
                  {user?.role === "VERIFIED_RESPONDER"
                    ? isBn
                      ? "যাচাইকৃত"
                      : "Verified"
                    : isBn
                    ? "নাগরিক"
                    : "Citizen"}
                </span>
                <span className="text-slate-600 font-mono tabular-nums text-xs">
                  ({user?.trustScore ?? 0})
                </span>
              </Link>
            )}

            {/* Primary Report Threat CTA */}
            {onOpenReportModal ? (
              <Button
                type="primary"
                id="report-incident-btn"
                onClick={onOpenReportModal}
                icon={<PlusCircle className="w-4 h-4 shrink-0" />}
                className="min-h-[40px] sm:min-h-[36px] font-semibold shrink-0"
              >
                <span className="hidden sm:inline">
                  {isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
                </span>
                <span className="sm:hidden">
                  {isBn ? "রিপোর্ট" : "Report"}
                </span>
              </Button>
            ) : (
              <Link
                href="/report"
                id="report-incident-btn"
                title={isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
                className="bg-[#C81E1E] hover:bg-[#991B1B] text-white border border-[#C81E1E] font-semibold px-3 sm:px-3.5 min-h-[40px] sm:min-h-[36px] rounded-lg inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap text-xs sm:text-sm"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">
                  {isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
                </span>
                <span className="sm:hidden">
                  {isBn ? "রিপোর্ট" : "Report"}
                </span>
              </Link>
            )}

            {/* Mobile / Tablet Drawer Toggle (< xl) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden min-w-[40px] min-h-[40px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 bg-[#F6F7F9] text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
              aria-label={isBn ? "নেভিগেশন মেনু খুলুন" : "Open navigation menu"}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ant Design Mobile Navigation Drawer */}
        <Drawer
          placement="right"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          zIndex={1200}
          width={300}
          closeIcon={<X className="w-4 h-4 text-slate-700" />}
          title={
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-[#C81E1E] flex items-center justify-center text-white shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">
                {isBn ? "বিপদ সংকেত" : "DANGER ZONE"}
              </span>
            </div>
          }
        >
          <div className="flex flex-col justify-between h-full gap-6">
            <nav
              aria-label={isBn ? "মোবাইল নেভিগেশন" : "Mobile Navigation"}
              className="space-y-1.5"
            >
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 min-h-[42px] rounded-lg text-sm font-semibold border transition-colors ${
                      isActive
                        ? "bg-[#0F172A] text-white border-[#0F172A]"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-white" : "text-slate-600"
                      }`}
                    />
                    <span className="truncate">{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 min-h-[42px] rounded-lg bg-[#F6F7F9] border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#047857]" />
                  <span>{isBn ? "নাগরিক স্কোর" : "Citizen Score"}</span>
                </span>
                <span className="font-mono tabular-nums text-slate-900 font-bold">
                  {user?.trustScore ?? 0}
                </span>
              </Link>

              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 px-3 min-h-[42px] bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  <Lock className="w-3.5 h-3.5 text-[#EF4444]" />
                  <span>{isBn ? "অ্যাডমিন কনসোল" : "Admin Console"}</span>
                </Link>
              )}
            </div>
          </div>
        </Drawer>

        {/* Optional Filter Ribbon (used when showFilters={true}) */}
        {showFilters && (
          <div className="border-t border-slate-200 bg-[#F6F7F9] px-3 sm:px-4 lg:px-6 py-2 relative z-20">
            <div className="max-w-[1536px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    setSeverity("all");
                    clearCategories();
                  }}
                  className={`text-xs px-3 min-h-[40px] sm:min-h-[34px] rounded-lg font-semibold border transition-colors shrink-0 cursor-pointer ${
                    selectedSeverity === "all" &&
                    selectedCategories.length === 0
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-white text-slate-700 border-slate-200 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <span className="hidden sm:inline">{t.allIncidents}</span>
                  <span className="sm:hidden">
                    {isBn ? "সব ঘটনা" : "All"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSeverity(selectedSeverity === "HIGH" ? "all" : "HIGH")
                  }
                  className={`text-xs px-3 min-h-[40px] sm:min-h-[34px] rounded-lg font-semibold border inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
                    selectedSeverity === "HIGH" ||
                    selectedSeverity === "critical"
                      ? "bg-[#C81E1E] text-white border-[#C81E1E]"
                      : "bg-white text-[#B91C1C] border-red-200 hover:bg-red-50"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      selectedSeverity === "HIGH" ||
                      selectedSeverity === "critical"
                        ? "bg-white"
                        : "bg-[#C81E1E]"
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {isBn ? "উচ্চ বিপদ" : "High Risk"}
                  </span>
                  <span className="sm:hidden">
                    {isBn ? "উচ্চ ঝুঁকি" : "High Risk"}
                  </span>
                </button>

                <CategoryFilterPopover
                  selectedCategories={selectedCategories}
                  onToggleCategory={toggleCategory}
                  onClearCategories={clearCategories}
                  isBn={isBn}
                />

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs px-2.5 min-h-[40px] sm:min-h-[34px] text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 bg-white hover:bg-slate-50 rounded-lg transition-colors shrink-0 font-semibold cursor-pointer border border-slate-200"
                    title={isBn ? "সব ফিল্টার মুছুন" : "Reset all filters"}
                    aria-label="Reset all filters"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span className="hidden sm:inline">
                      {isBn ? "রিসেট" : "Reset"}
                    </span>
                  </button>
                )}
              </div>

              <div className="w-full sm:w-64 shrink-0">
                <Input
                  allowClear
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isBn
                      ? "এলাকা বা শিরোনাম ফিল্টার করুন..."
                      : "Filter area or title..."
                  }
                  prefix={<Search className="w-3.5 h-3.5 text-slate-600" />}
                />
              </div>
            </div>
          </div>
        )}
      </header>
    </ConfigProvider>
  );
}
