"use client";

import { useState, useEffect, useMemo } from "react";
import { ConfigProvider, Drawer } from "antd";
import { X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import DynamicMap from "@/components/map/DynamicMap";
import MapTelemetryHud from "@/components/map/MapTelemetryHud";
import MobileActionDock from "@/components/map/MobileActionDock";
import IncidentFeed from "@/components/incidents/IncidentFeed";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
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
  const initSocketListeners = useIncidentStore((state) => state.initSocketListeners);
  const initAuth = useAuthStore((state) => state.initAuth);
  const { selectedSeverity, setSeverity, resetFilters } = useFilterStore();

  const stats = useStatsStore((state) => state.stats);
  const fetchStats = useStatsStore((state) => state.fetchStats);
  const initStatsListener = useStatsStore((state) => state.initStatsListener);

  // Initialize transparent device authentication, safe zones, and live DB stats on mount
  useEffect(() => {
    initAuth();
    fetchSafeZones();
    fetchStats();
    initSocketListeners();
    initStatsListener();
  }, [initAuth, fetchSafeZones, fetchStats, initSocketListeners, initStatsListener]);

  const criticalCount = useMemo(() => {
    if (stats && typeof stats.criticalThreats === "number") {
      return stats.criticalThreats;
    }
    return incidents.filter(
      (i) => i.severity.toUpperCase() === "HIGH" || i.severity.toLowerCase() === "critical"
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
    <ConfigProvider theme={dangerZoneAntdTheme}>
      <main
        className="flex h-screen flex-col bg-[#F6F7F9] text-[#0F172A] overflow-hidden select-none"
        style={{
          fontFamily:
            "var(--font-jakarta), var(--font-noto-bengali), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        {/* Top Command Navigation Header with integrated Filters & Search */}
        <Navbar totalIncidents={activeCount} showFilters={true} />

        {/* Main Workspace Area: Responsive 2-Pane Command Layout */}
        <div className="flex flex-1 w-full relative overflow-hidden min-h-0 min-w-0 bg-[#F6F7F9]">
          {/* Desktop Collapsible Left Sidebar */}
          <div
            className={`hidden md:flex flex-col h-full min-h-0 transition-all duration-200 ease-in-out shrink-0 ${
              desktopSidebarOpen
                ? "w-80 lg:w-[380px] xl:w-[400px]"
                : "w-0 overflow-hidden border-none"
            }`}
          >
            <IncidentFeed />
          </div>

          {/* Map Viewport Area */}
          <div className="flex-1 w-full h-full relative min-h-0 min-w-0 bg-[#F6F7F9]">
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

            <DynamicMap />

            <MobileActionDock
              isBn={isBn}
              incidentCount={incidents.length}
              onOpenSheet={() => setMobileSheetOpen(true)}
              onOpenSos={openSosModal}
            />
          </div>
        </div>

        {/* Mobile Bottom Sheet Drawer (layered cleanly above Leaflet z-1000 and below SOS modal z-2000) */}
        <Drawer
          placement="bottom"
          height="82vh"
          zIndex={1100}
          open={mobileSheetOpen}
          onClose={() => setMobileSheetOpen(false)}
          closable={false}
          title={
            <div className="flex items-center justify-between w-full">
              <span className="text-sm font-semibold text-[#0F172A]">
                {isBn ? "সরাসরি বিপদ সংকেত" : "Live Threat Feed"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                aria-label={isBn ? "বন্ধ করুন" : "Close feed"}
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          }
          styles={{
            header: {
              padding: "12px 16px",
              borderBottom: "1px solid #E2E8F0",
            },
            body: {
              padding: 0,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
            content: {
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              overflow: "hidden",
            },
          }}
        >
          <IncidentFeed onIncidentSelect={() => setMobileSheetOpen(false)} />
        </Drawer>
      </main>
    </ConfigProvider>
  );
}
