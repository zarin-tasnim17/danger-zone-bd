"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useAuthStore } from "@/store/useAuthStore";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import {
  ShieldAlert,
  Menu,
  PlusCircle,
  Shield,
  Map,
  ListFilter,
  Navigation,
  Bell,
  UserCheck,
  FlaskConical,
  Lock,
} from "lucide-react";

interface NavbarProps {
  totalIncidents?: number;
  onOpenReportModal?: () => void;
  showFilters?: boolean;
}

export default function Navbar({
  totalIncidents = 0,
  onOpenReportModal,
}: NavbarProps) {
  const pathname = usePathname();
  const isMapHome = pathname === "/";
  const { language, toggleLanguage } = useLanguageStore();
  const user = useAuthStore((state) => state.user);
  const isBn = language === "bn";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync <html lang="en|bn"> for Bangla line-height and font protection rules
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = isBn ? "bn" : "en";
    }
  }, [isBn]);

  // Auto-close mobile drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: isBn ? "ম্যাপ" : "Live Map", href: "/", icon: Map },
    { name: isBn ? "ফিড" : "Feed", href: "/feed", icon: ListFilter },
    { name: isBn ? "আশ্রয়" : "Shelters", href: "/safe-zones", icon: Shield },
    { name: isBn ? "পথ" : "Routes", href: "/routes", icon: Navigation },
    { name: isBn ? "সতর্কতা" : "Alerts", href: "/alerts", icon: Bell },
    { name: isBn ? "প্রোফাইল" : "Profile", href: "/profile", icon: UserCheck },
  ];

  const mobileNavLinks = [
    ...navLinks,
    ...(process.env.NODE_ENV !== "production"
      ? [{ name: "Dev Test", href: "/dev-test", icon: FlaskConical }]
      : []),
  ];

  const pillSurface = isMapHome
    ? "bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] text-zinc-950 dark:text-zinc-50"
    : "bg-white/95 backdrop-blur-md shadow-floating-day ring-1 ring-black/[0.06] text-zinc-950";

  const wrapperClass = isMapHome
    ? "fixed top-3 inset-x-3 md:inset-x-auto md:top-3.5 md:left-4 z-[1100] pointer-events-none select-none"
    : "sticky top-0 z-30 w-full bg-[var(--bg-page-stone)]/90 backdrop-blur-md pt-3 pb-2 px-3 sm:px-5 select-none";

  return (
    <header className={wrapperClass} data-lang={isBn ? "bn" : "en"}>
      <div
        className={`pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2 rounded-full px-2 sm:px-2.5 min-h-[44px] transition-colors ${pillSurface} ${
          isMapHome
            ? "w-full md:w-auto md:max-w-[calc(100vw-25rem)] xl:max-w-[calc(100vw-27.5rem)] 2xl:max-w-[calc(100vw-30rem)]"
            : "max-w-[1480px] mx-auto w-full"
        }`}
      >
        {/* Brand Logo & Active Incident Counter */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 min-w-0 group pl-0.5 pr-1"
        >
          <div className="w-8 h-8 rounded-full bg-[#C81E1E] flex items-center justify-center text-white shrink-0">
            <ShieldAlert className="w-4 h-4" strokeWidth={2} />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs sm:text-sm font-bold tracking-tight text-zinc-950 dark:text-zinc-50 group-hover:text-[#C81E1E] transition-colors whitespace-nowrap leading-normal">
              {isBn ? "বিপদ সংকেত" : "DANGER ZONE"}
            </span>
            {totalIncidents > 0 && (
              <span
                className={`${
                  isMapHome ? "hidden 2xl:inline-flex" : "hidden sm:inline-flex"
                } items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--safety-critical-tint)] text-[var(--safety-critical-ink)] ring-1 ring-[var(--safety-critical-ring)] font-mono tabular-nums whitespace-nowrap`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--safety-critical)] shrink-0" />
                <span>
                  {totalIncidents} {isBn ? "সক্রিয়" : "Active"}
                </span>
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation Links (xl+ with tight padding to prevent collision with top-right search pill) */}
        <nav
          aria-label={isBn ? "মূল নেভিগেশন" : "Primary Navigation"}
          className="hidden xl:flex items-center gap-0.5 shrink-0"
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
                className={`whitespace-nowrap inline-flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors shrink-0 leading-normal ${
                  isActive
                    ? "bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive
                      ? "text-white dark:text-zinc-950"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                  strokeWidth={1.75}
                />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Toggle, Admin/Citizen Badge, Report Threat CTA, Sheet Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Compact EN | বাংলা Pill Toggle */}
          <div
            role="group"
            aria-label={isBn ? "ভাষা পরিবর্তন" : "Language switch"}
            className="flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-full shrink-0"
          >
            <button
              type="button"
              onClick={() => language !== "en" && toggleLanguage()}
              className={`px-2.5 min-h-[30px] rounded-full transition-colors text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                language === "en"
                  ? "bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100"
              }`}
              title="English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => language !== "bn" && toggleLanguage()}
              className={`px-2.5 min-h-[30px] rounded-full transition-colors text-[11px] font-semibold whitespace-nowrap cursor-pointer leading-[1.45] ${
                language === "bn"
                  ? "bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100"
              }`}
              title="বাংলা"
            >
              বাংলা
            </button>
          </div>

          {/* Admin Console Pill or Citizen Trust Score Pill */}
          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              className="hidden sm:inline-flex bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 text-zinc-800 dark:text-zinc-100 ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-xs font-semibold px-3 min-h-[34px] rounded-full items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
              title="Open Admin Moderation Console"
            >
              <Lock className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" />
              <span>Admin</span>
            </Link>
          ) : (
            <Link
              href="/profile"
              className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 min-h-[34px] bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/70 rounded-full text-xs text-zinc-700 dark:text-zinc-200 transition-colors shrink-0 whitespace-nowrap"
              title="Citizen Trust Score & Identity"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#10B981] shrink-0" />
              <span className="font-semibold">
                {user?.role === "VERIFIED_RESPONDER"
                  ? isBn
                    ? "যাচাইকৃত"
                    : "Verified"
                  : isBn
                    ? "নাগরিক"
                    : "Citizen"}
              </span>
              <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums text-[11px]">
                ({user?.trustScore ?? 0})
              </span>
            </Link>
          )}

          {/* Primary Report Threat Pill CTA */}
          {onOpenReportModal ? (
            <button
              type="button"
              id="report-incident-btn"
              onClick={onOpenReportModal}
              className="bg-[#09090B] hover:bg-[#27272A] dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold px-3.5 min-h-[36px] rounded-full inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap text-xs cursor-pointer leading-normal"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
              <span className="hidden sm:inline">
                {isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
              </span>
              <span className="sm:hidden">{isBn ? "রিপোর্ট" : "Report"}</span>
            </button>
          ) : (
            <Link
              href="/report"
              id="report-incident-btn"
              title={isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
              className="hidden sm:inline-flex bg-[#09090B] hover:bg-[#27272A] dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold px-3 2xl:px-3.5 min-h-[34px] rounded-full items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap text-xs leading-normal"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
              <span className="hidden 2xl:inline">
                {isBn ? "বিপদ রিপোর্ট" : "Report Threat"}
              </span>
              <span className="2xl:hidden">
                {isBn ? "রিপোর্ট" : "Report"}
              </span>
            </Link>
          )}

          {/* Mobile / Tablet Navigation Sheet Trigger (< xl) */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="xl:hidden min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 transition-colors shrink-0 cursor-pointer"
                aria-label={
                  isBn ? "নেভিগেশন মেনু খুলুন" : "Open navigation menu"
                }
              >
                <Menu className="w-4 h-4" />
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[300px] sm:w-[340px] bg-white dark:bg-zinc-900 border-l border-zinc-200/80 dark:border-zinc-800 p-5 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <SheetHeader className="text-left">
                  <SheetTitle className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#C81E1E] flex items-center justify-center text-white shrink-0">
                      <ShieldAlert className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-bold text-zinc-950 dark:text-zinc-50 leading-normal">
                      {isBn ? "বিপদ সংকেত" : "DANGER ZONE"}
                    </span>
                  </SheetTitle>
                </SheetHeader>

                <nav
                  aria-label={isBn ? "মোবাইল নেভিগেশন" : "Mobile Navigation"}
                  className="divide-y divide-zinc-100 dark:divide-zinc-800"
                >
                  {mobileNavLinks.map((link) => {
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
                        className={`flex items-center gap-3 px-3 min-h-[46px] text-sm font-semibold transition-colors leading-normal ${
                          isActive
                            ? "text-[#C81E1E] dark:text-[#FCA5A5]"
                            : "text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{link.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 min-h-[42px] rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#047857]" />
                    <span>{isBn ? "নাগরিক স্কোর" : "Citizen Score"}</span>
                  </span>
                  <span className="font-mono tabular-nums font-bold">
                    {user?.trustScore ?? 0}
                  </span>
                </Link>

                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 px-3.5 min-h-[42px] bg-[#09090B] text-white dark:bg-zinc-50 dark:text-zinc-950 rounded-full text-xs font-semibold transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#EF4444]" />
                    <span>{isBn ? "অ্যাডমিন কনসোল" : "Admin Console"}</span>
                  </Link>
                )}

                <Link
                  href="/report"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 px-3.5 min-h-[44px] bg-[#C81E1E] hover:bg-[#991B1B] text-white rounded-full text-xs font-semibold transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isBn ? "বিপদ রিপোর্ট করুন" : "Report Threat"}</span>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
