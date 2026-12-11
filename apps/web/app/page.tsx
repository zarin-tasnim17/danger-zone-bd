"use client";

import { useState, useEffect, useMemo } from "react";
import { X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import DynamicMap from "@/components/map/DynamicMap";
import MapTelemetryHud from "@/components/map/MapTelemetryHud";
import MobileActionDock from "@/components/map/MobileActionDock";
import IncidentFeed from "@/components/incidents/IncidentFeed";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/shadcn/drawer";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useIncidentStore } from "@/store/useIncidentStore";
import { useFilterStore } from "@/store/useFilterStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useStatsStore } from "@/store/useStatsStore";
import { useMapStore } from "@/store/useMapStore";

export default function Home() {
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const openSosModal = useMapStore((state) => state.openSosModal);

  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const incidents = useIncidentStore((state) => state.incidents);
  const safeZones = useIncidentStore((state) => state.safeZones);
  const fetchSafeZones = useIncidentStore((state) => state.fetchSafeZones);
  const initSocketListeners = useIncidentStore(
    (state) => state.initSocketListeners
  );
  const initAuth = useAuthStore((state) => state.initAuth);
  const { selectedSeverity, setSeverity, resetFilters } = useFilterStore();

  const stats = useStatsStore((state) => state.stats);
  const fetchStats = useStatsStore((state) => state.fetchStats);
  const initStatsListener = useStatsStore((state) => state.initStatsListener);

  useEffect(() => {
    initAuth();
    fetchSafeZones();
    fetchStats();
    initSocketListeners();
    initStatsListener();
  }, [
    initAuth,
    fetchSafeZones,
    fetchStats,
    initSocketListeners,
    initStatsListener,
  ]);

  const criticalCount = useMemo(() => {
    if (stats && typeof stats.criticalThreats === "number") {
      return stats.criticalThreats;
    }
    return incidents.filter(
      (i) =>
        i.severity.toUpperCase() === "HIGH" ||
        i.severity.toLowerCase() === "critical"
    ).length;
  }, [stats, incidents]);

  const activeCount = useMemo(() => {
    if (stats && typeof stats.activeReports === "number") {
      return stats.activeReports;
    }
    return incidents.length;
  }, [stats, incidents.length]);

  const safeCount = useMemo(() => {
    if (stats && typeof stats.safeHavens === "number") {
      return stats.safeHavens;
    }
    return safeZones.length;
  }, [stats, safeZones.length]);

  return (
    <main
      data-lang={isBn ? "bn" : "en"}
      className="relative w-full h-[100dvh] overflow-hidden bg-[var(--bg-map-canvas)] text-[var(--ink-primary)] select-none"
    >
      {/* Floating Top Pill Navbar */}
      <Navbar totalIncidents={activeCount} showFilters={false} />

      {/* 100% Edge-to-Edge Full-Bleed Map Canvas */}
      <div className="absolute inset-0 w-full h-full">
        <DynamicMap />
      </div>

      {/* Floating Situational Telemetry Pill (+ Collapsed Feed Restore Pill) */}
      <MapTelemetryHud
        isBn={isBn}
        desktopSidebarOpen={desktopSidebarOpen}
        onToggleSidebar={() => setDesktopSidebarOpen((prev) => !prev)}
        selectedSeverity={selectedSeverity}
        onToggleCritical={() =>
          setSeverity(selectedSeverity === "HIGH" ? "all" : "HIGH")
        }
        onResetFilters={resetFilters}
        criticalCount={criticalCount}
        activeCount={activeCount}
        safeCount={safeCount}
      />

      {/* Desktop Collapsible Floating Left Threat Drawer */}
      {desktopSidebarOpen && (
        <div className="hidden md:flex fixed top-[74px] left-4 bottom-4 w-[364px] lg:w-[384px] z-[1050] rounded-2xl bg-[var(--surface-elevated)] shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] overflow-hidden flex-col">
          <IncidentFeed onCollapse={() => setDesktopSidebarOpen(false)} />
        </div>
      )}

      {/* Mobile Floating Bottom Action Dock */}
      <MobileActionDock
        isBn={isBn}
        incidentCount={incidents.length}
        onOpenSheet={() => setMobileSheetOpen(true)}
        onOpenSos={openSosModal}
      />

      {/* Mobile Snap Bottom Sheet Drawer (shadcn/vaul) */}
      <Drawer open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <DrawerContent className="md:hidden h-[84dvh] max-h-[84dvh] rounded-t-[24px] border-0 bg-[var(--surface-elevated)] text-[var(--ink-primary)] ring-1 ring-black/[0.06] dark:ring-white/[0.10] shadow-floating-day dark:shadow-floating-night flex flex-col">
          <DrawerHeader className="px-4 py-3 border-b border-[var(--hairline-map)] flex flex-row items-center justify-between text-left shrink-0">
            <DrawerTitle className="text-sm font-semibold text-[var(--ink-primary)] leading-normal">
              {isBn ? "সরাসরি বিপদ সংকেত" : "Live Threat Feed"}
            </DrawerTitle>
            <button
              type="button"
              onClick={() => setMobileSheetOpen(false)}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label={isBn ? "বন্ধ করুন" : "Close feed"}
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </DrawerHeader>
          <div className="flex-1 min-h-0 overflow-hidden">
            <IncidentFeed
              hideTitle
              onIncidentSelect={() => setMobileSheetOpen(false)}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </main>
  );
}
