"use client";

import React, { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import dynamic from "next/dynamic";
import { Alert, Button, ConfigProvider, Tag } from "antd";
import { Loader2, MapPin, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { showToast } from "@/store/useToastStore";
import type { SafeRouteOutput, TransportMode } from "@repo/shared";
import type { GeocodedLocation } from "@/components/map/LocationSearchBar";
import RoutesHeader from "@/components/routes/RoutesHeader";
import RoutePlannerPanel from "@/components/routes/RoutePlannerPanel";
import RouteAlternativesList from "@/components/routes/RouteAlternativesList";
import RouteResultsPanel from "@/components/routes/RouteResultsPanel";

const RoutePathMap = dynamic(() => import("@/components/routes/RoutePathMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[340px] sm:h-[420px] lg:h-[460px] rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] flex items-center justify-center p-4">
      <div className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] bg-white px-4 py-2 rounded-lg border border-[#E2E8F0]">
        <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
        <span>Loading route map...</span>
      </div>
    </div>
  ),
});

function RoutesContent() {
  const { initAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  const [startLat, setStartLat] = useState("");
  const [startLng, setStartLng] = useState("");
  const [endLat, setEndLat] = useState("");
  const [endLng, setEndLng] = useState("");
  const [destinationLabel, setDestinationLabel] = useState<string | null>(null);
  const [mode, setMode] = useState<TransportMode>("driving");
  const [clickMode, setClickMode] = useState<"START" | "END" | "NONE">("NONE");

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SafeRouteOutput | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("safest");
  const [showGuidanceSteps, setShowGuidanceSteps] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const calculateSafePath = useCallback(
    async (
      sLat: number,
      sLng: number,
      eLat: number,
      eLng: number,
      targetMode: TransportMode = mode
    ) => {
      setIsLoading(true);
      setError(null);
      setResult(null);

      try {
        if (isNaN(sLat) || isNaN(sLng) || isNaN(eLat) || isNaN(eLng)) {
          throw new Error("Please enter valid start and destination coordinates.");
        }

        const data = await apiFetch<SafeRouteOutput>("/routes/safe-path", {
          method: "POST",
          body: JSON.stringify({
            startLat: sLat,
            startLng: sLng,
            endLat: eLat,
            endLng: eLng,
            mode: targetMode,
          }),
        });

        setResult(data);
        const rec = data.routes?.find((r) => r.isRecommended);
        if (rec) {
          setSelectedRouteId(rec.id);
        } else if (data.routes && data.routes.length > 0) {
          setSelectedRouteId(data.routes[0].id);
        }
      } catch (err: any) {
        setError(err.message || "Failed to calculate safe route");
      } finally {
        setIsLoading(false);
      }
    },
    [mode]
  );

  useEffect(() => {
    initAuth();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qStartLat = params.get("startLat");
      const qStartLng = params.get("startLng");
      const qEndLat = params.get("endLat");
      const qEndLng = params.get("endLng");
      const qMode = params.get("mode") as TransportMode;
      const qDestName = params.get("destName") || params.get("name");

      if (qStartLat) setStartLat(qStartLat);
      if (qStartLng) setStartLng(qStartLng);
      if (qEndLat) setEndLat(qEndLat);
      if (qEndLng) setEndLng(qEndLng);
      if (qMode === "walking" || qMode === "driving") setMode(qMode);
      if (qDestName) setDestinationLabel(decodeURIComponent(qDestName));

      if (qStartLat && qStartLng && qEndLat && qEndLng) {
        calculateSafePath(
          parseFloat(qStartLat),
          parseFloat(qStartLng),
          parseFloat(qEndLat),
          parseFloat(qEndLng),
          qMode || "driving"
        );
      }
    }
  }, [initAuth, calculateSafePath]);

  const handleModeChange = (newMode: TransportMode) => {
    setMode(newMode);
    const sLat = parseFloat(startLat);
    const sLng = parseFloat(startLng);
    const eLat = parseFloat(endLat);
    const eLng = parseFloat(endLng);
    if (!isNaN(sLat) && !isNaN(sLng) && !isNaN(eLat) && !isNaN(eLng)) {
      calculateSafePath(sLat, sLng, eLat, eLng, newMode);
    }
  };

  const handleCalculateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    calculateSafePath(
      parseFloat(startLat),
      parseFloat(startLng),
      parseFloat(endLat),
      parseFloat(endLng),
      mode
    );
  };

  const handleUseMyLocation = () => {
    if (!("geolocation" in navigator)) {
      showToast("Geolocation is not supported by your browser.", "error");
      return;
    }

    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStartLat(pos.coords.latitude.toFixed(6));
        setStartLng(pos.coords.longitude.toFixed(6));
        setIsLocatingUser(false);
      },
      () => {
        setIsLocatingUser(false);
        showToast(
          "Failed to retrieve GPS location. Please allow browser location access.",
          "error"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSwapEndpoints = () => {
    const tempLat = startLat;
    const tempLng = startLng;
    setStartLat(endLat);
    setStartLng(endLng);
    setEndLat(tempLat);
    setEndLng(tempLng);
  };

  const handleMapClick = (lat: number, lng: number) => {
    if (clickMode === "START") {
      setStartLat(lat.toFixed(6));
      setStartLng(lng.toFixed(6));
      setClickMode("NONE");
    } else if (clickMode === "END") {
      setEndLat(lat.toFixed(6));
      setEndLng(lng.toFixed(6));
      setDestinationLabel(null);
      setClickMode("NONE");
    }
  };

  const handleShareRoute = () => {
    const url = `${window.location.origin}/routes?startLat=${startLat}&startLng=${startLng}&endLat=${endLat}&endLng=${endLng}&mode=${mode}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const activeRouteAlternative = useMemo(() => {
    if (result?.routes && result.routes.length > 0) {
      const match = result.routes.find((r) => r.id === selectedRouteId);
      return match || result.routes.find((r) => r.isRecommended) || result.routes[0];
    }
    return null;
  }, [result, selectedRouteId]);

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
          <RoutesHeader
            isBn={isBn}
            hasResult={Boolean(result)}
            copiedLink={copiedLink}
            onShareRoute={handleShareRoute}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Planner & Route Alternatives (5 cols) */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <RoutePlannerPanel
                isBn={isBn}
                mode={mode}
                onModeChange={handleModeChange}
                startLat={startLat}
                startLng={startLng}
                endLat={endLat}
                endLng={endLng}
                onStartLatChange={setStartLat}
                onStartLngChange={setStartLng}
                onEndLatChange={setEndLat}
                onEndLngChange={setEndLng}
                destinationLabel={destinationLabel}
                onClearDestinationLabel={() => setDestinationLabel(null)}
                onSelectOriginLocation={(loc: GeocodedLocation) => {
                  setStartLat(loc.lat.toString());
                  setStartLng(loc.lng.toString());
                }}
                onSelectDestLocation={(loc: GeocodedLocation) => {
                  setEndLat(loc.lat.toString());
                  setEndLng(loc.lng.toString());
                  setDestinationLabel(loc.name);
                }}
                clickMode={clickMode}
                onToggleClickMode={(target) =>
                  setClickMode((prev) => (prev === target ? "NONE" : target))
                }
                onUseMyLocation={handleUseMyLocation}
                isLocatingUser={isLocatingUser}
                onSwapEndpoints={handleSwapEndpoints}
                onSubmit={handleCalculateRoute}
                isLoading={isLoading}
              />

              <RouteAlternativesList
                isBn={isBn}
                routes={result?.routes || []}
                selectedRouteId={selectedRouteId}
                onSelectRoute={setSelectedRouteId}
              />
            </div>

            {/* Right Column: Interactive Map & Results (7 cols) */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              {clickMode !== "NONE" && (
                <Alert
                  type="info"
                  showIcon
                  icon={<MapPin className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.5} />}
                  message={
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#0F172A]">
                        {clickMode === "START"
                          ? isBn
                            ? "যাত্রার শুরু নির্ধারণ করতে নিচের ম্যাপে ক্লিক করুন"
                            : "Tap anywhere on the map below to set your Origin"
                          : isBn
                            ? "গন্তব্য নির্ধারণ করতে নিচের ম্যাপে ক্লিক করুন"
                            : "Tap anywhere on the map below to set your Destination"}
                      </span>
                      <Button
                        size="small"
                        onClick={() => setClickMode("NONE")}
                        icon={<X className="w-3 h-3" strokeWidth={1.5} />}
                      >
                        {isBn ? "বাতিল" : "Cancel"}
                      </Button>
                    </div>
                  }
                  className="!rounded-xl"
                />
              )}

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between px-1 gap-2">
                  <h3 className="text-xs font-semibold text-[#0F172A]">
                    {isBn ? "সড়ক নেটওয়ার্ক ও বিপদ মানচিত্র" : "Road network & hazard map"}
                  </h3>
                  {activeRouteAlternative && (
                    <Tag
                      className={`!m-0 !font-medium tabular-nums ${
                        activeRouteAlternative.hazardCount > 0
                          ? "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]"
                          : "!bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]"
                      }`}
                    >
                      {activeRouteAlternative.hazardCount > 0
                        ? isBn
                          ? `শনাক্ত বিপদ (${activeRouteAlternative.hazardCount}টি)`
                          : `Corridor hazards (${activeRouteAlternative.hazardCount})`
                        : isBn
                          ? "করিডোর নিরাপদ"
                          : "Corridor clear"}
                    </Tag>
                  )}
                </div>

                <RoutePathMap
                  startLat={parseFloat(startLat)}
                  startLng={parseFloat(startLng)}
                  endLat={parseFloat(endLat)}
                  endLng={parseFloat(endLng)}
                  routes={result?.routes || []}
                  selectedRouteId={selectedRouteId}
                  onSelectRoute={(id) => setSelectedRouteId(id)}
                  onMapClick={handleMapClick}
                  clickMode={clickMode}
                  language={language}
                  className="w-full h-[340px] sm:h-[420px] lg:h-[460px]"
                />
              </div>

              <RouteResultsPanel
                isBn={isBn}
                isLoading={isLoading}
                error={error}
                result={result}
                activeRouteAlternative={activeRouteAlternative}
                mode={mode}
                startLat={startLat}
                startLng={startLng}
                endLat={endLat}
                endLng={endLng}
                showGuidanceSteps={showGuidanceSteps}
                onToggleGuidanceSteps={() => setShowGuidanceSteps((prev) => !prev)}
              />
            </div>
          </div>
        </main>
      </div>
    </ConfigProvider>
  );
}

export default function RoutesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-4">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] bg-white px-4 py-2 rounded-lg border border-[#E2E8F0]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
            <span>Loading route planner...</span>
          </div>
        </div>
      }
    >
      <RoutesContent />
    </Suspense>
  );
}
