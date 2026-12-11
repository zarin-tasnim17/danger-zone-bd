"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ConfigProvider, Tag } from "antd";
import { Crosshair, Hospital, Loader2, Pill, Shield } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { showToast } from "@/store/useToastStore";
import type { SafeZoneItem, SafeZoneType } from "@repo/shared";
import { getSafeZonePresentation, normalizeSafeZoneType } from "@/lib/safeZoneMeta";
import SafeZonesHeader from "@/components/safe-zones/SafeZonesHeader";
import SafeZonesFilters, { type CityPreset } from "@/components/safe-zones/SafeZonesFilters";
import SafeZoneAdminPanel from "@/components/safe-zones/SafeZoneAdminPanel";
import SafeZoneCard from "@/components/safe-zones/SafeZoneCard";
import {
  SafeZonesEmptyState,
  SafeZonesErrorState,
  SafeZonesLoadingState,
} from "@/components/safe-zones/SafeZonesStates";

const SafeZonesMap = dynamic(() => import("@/components/safe-zones/SafeZonesMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] sm:h-[380px] lg:h-[520px] rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] flex items-center justify-center p-4">
      <div className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] bg-white px-4 py-2 rounded-lg border border-[#E2E8F0]">
        <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
        <span>Loading safe shelters map...</span>
      </div>
    </div>
  ),
});

const CITY_PRESETS: CityPreset[] = [
  {
    nameEn: "All Bangladesh",
    nameBn: "সমগ্র বাংলাদেশ",
    bounds: { minLat: 20.5, maxLat: 27.0, minLng: 88.0, maxLng: 93.0 },
  },
  { nameEn: "Dhaka Metro", nameBn: "ঢাকা মহানগর", center: { lat: 23.7565, lng: 90.3888 }, radius: 15000 },
  { nameEn: "Chittagong", nameBn: "চট্টগ্রাম", center: { lat: 22.3592, lng: 91.8267 }, radius: 15000 },
  { nameEn: "Khulna", nameBn: "খুলনা", center: { lat: 22.8456, lng: 89.5403 }, radius: 15000 },
  { nameEn: "Rajshahi", nameBn: "রাজশাহী", center: { lat: 24.3707, lng: 88.5833 }, radius: 15000 },
  { nameEn: "Sylhet", nameBn: "সিলেট", center: { lat: 24.8998, lng: 91.8541 }, radius: 15000 },
];

function calculateHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

const ICON_MAP = {
  hospital: Hospital,
  police: Shield,
  pharmacy: Pill,
} as const;

export default function SafeZonesPage() {
  const router = useRouter();
  const { user, initAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  // Data states
  const [safeZones, setSafeZones] = useState<SafeZoneItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<SafeZoneItem | null>(null);

  // User GPS Location & Map Camera Fly-to Target
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    timestamp: number;
  } | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Filters & Search
  const [typeFilter, setTypeFilter] = useState<"ALL" | SafeZoneType>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCityPreset, setActiveCityPreset] = useState("All Bangladesh");
  const [viewMode, setViewMode] = useState<"split" | "grid" | "map">("split");
  const [proximityMode, setProximityMode] = useState(false);
  const [radiusMeters, setRadiusMeters] = useState("15000");

  // Admin Drawer State
  const [showAdminDrawer, setShowAdminDrawer] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<SafeZoneType>("HOSPITAL");
  const [newLat, setNewLat] = useState("");
  const [newLng, setNewLng] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Request user GPS on mount silently ONLY if permission is already granted
  useEffect(() => {
    if (typeof window !== "undefined" && "geolocation" in navigator && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((status) => {
          if (status.state === "granted") {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setUserLocation({
                  lat: pos.coords.latitude,
                  lng: pos.coords.longitude,
                });
              },
              () => {
                console.log("[SafeZones] Geolocation auto-check skipped");
              },
              { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
            );
          }
        })
        .catch(() => {});
    }
  }, []);

  const fetchSafeZones = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let query = "/safe-zones?";
      if (typeFilter !== "ALL") {
        query += `type=${typeFilter}&`;
      }

      if (proximityMode && userLocation) {
        query += `lat=${userLocation.lat}&lng=${userLocation.lng}&radius=${radiusMeters}`;
      } else {
        query += `minLat=20.5&maxLat=27.0&minLng=88.0&maxLng=93.0`;
      }

      const data = await apiFetch<SafeZoneItem[]>(query);
      setSafeZones(data || []);

      if (data && data.length > 0) {
        setSelectedZone((prev) => (prev && data.some((z) => z.id === prev.id) ? prev : data[0]));
      } else {
        setSelectedZone(null);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load verified safe shelters");
    } finally {
      setIsLoading(false);
    }
  }, [typeFilter, proximityMode, userLocation, radiusMeters]);

  useEffect(() => {
    fetchSafeZones();
  }, [fetchSafeZones]);

  const handleLocateMe = () => {
    setIsLocatingUser(true);
    setGpsError(null);

    if (userLocation) {
      setFlyToCoords({
        lat: userLocation.lat,
        lng: userLocation.lng,
        zoom: 15,
        timestamp: Date.now(),
      });
    }

    if (!("geolocation" in navigator)) {
      setGpsError("Geolocation is not supported by your browser.");
      setIsLocatingUser(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        setProximityMode(true);
        setActiveCityPreset("Nearest to GPS");
        setFlyToCoords({
          lat: coords.lat,
          lng: coords.lng,
          zoom: 15,
          timestamp: Date.now(),
        });
        setIsLocatingUser(false);
        showToast(
          isBn
            ? "আপনার বর্তমান অবস্থান চিহ্নিত হয়েছে! নিকটবর্তী আশ্রয়স্থলগুলো প্রদর্শিত হচ্ছে।"
            : "Current location acquired! Ordering safe havens by closest distance.",
          "success"
        );
      },
      (err) => {
        if (err.code === 2 || err.code === 3) {
          navigator.geolocation.getCurrentPosition(
            (coarsePos) => {
              const coarseCoords = {
                lat: coarsePos.coords.latitude,
                lng: coarsePos.coords.longitude,
              };
              setUserLocation(coarseCoords);
              setProximityMode(true);
              setActiveCityPreset("Nearest to GPS");
              setFlyToCoords({
                lat: coarseCoords.lat,
                lng: coarseCoords.lng,
                zoom: 15,
                timestamp: Date.now(),
              });
              setIsLocatingUser(false);
              showToast(
                isBn
                  ? "আপনার বর্তমান অবস্থান চিহ্নিত হয়েছে! নিকটবর্তী আশ্রয়স্থলগুলো প্রদর্শিত হচ্ছে।"
                  : "Current location acquired! Ordering safe havens by closest distance.",
                "success"
              );
            },
            () => {
              setIsLocatingUser(false);
              setGpsError(
                "Unable to access GPS location. Please allow Location access and close any floating screen overlays."
              );
            },
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
          );
          return;
        }
        setIsLocatingUser(false);
        setGpsError(
          "Unable to access GPS location. If Android says 'Try again', close any floating bubbles/overlays and enable Location in browser permissions."
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 }
    );
  };

  const handleSelectCityPreset = (preset: CityPreset) => {
    setActiveCityPreset(preset.nameEn);
    if (preset.center) {
      setUserLocation(preset.center);
      setFlyToCoords({
        lat: preset.center.lat,
        lng: preset.center.lng,
        zoom: 14,
        timestamp: Date.now(),
      });
      setProximityMode(true);
    } else {
      setProximityMode(false);
    }
  };

  const handleCreateSafeZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSuccess(null);
    setCreateError(null);

    const trimmedName = newName.trim();
    if (trimmedName.length < 2) {
      setCreateError(
        isBn
          ? "নিরাপদ আশ্রয়স্থলের নাম কমপক্ষে ২ অক্ষরের হতে হবে।"
          : "Safe shelter name must be at least 2 characters."
      );
      return;
    }

    const lat = parseFloat(newLat);
    const lng = parseFloat(newLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setCreateError(
        isBn
          ? "অনুগ্রহ করে সঠিক অক্ষাংশ ও দ্রাঘিমাংশ সংখ্যা দিন।"
          : "Please provide valid numeric latitude and longitude coordinates."
      );
      return;
    }

    if (lat < 20.0 || lat > 27.5 || lng < 88.0 || lng > 93.5) {
      setCreateError(
        isBn
          ? "স্থানাঙ্ক অবশ্যই বাংলাদেশের সীমার মধ্যে (Lat 20.0–27.5, Lng 88.0–93.5) হতে হবে।"
          : "Coordinates must be within Bangladesh bounds (Lat 20.0–27.5, Lng 88.0–93.5)."
      );
      return;
    }

    setIsCreating(true);
    try {
      const created = await apiFetch<SafeZoneItem>("/safe-zones", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          type: newType,
          latitude: lat,
          longitude: lng,
        }),
      });

      setSafeZones((prev) => [created, ...prev]);
      setSelectedZone(created);
      setCreateSuccess(`Safe shelter "${created.name}" added.`);
      setNewName("");
    } catch (err: any) {
      setCreateError(err.message || "Failed to create safe shelter");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSafeZone = async (id: string, name: string) => {
    try {
      await apiFetch(`/safe-zones/${id}`, { method: "DELETE" });
      setSafeZones((prev) => prev.filter((sz) => sz.id !== id));
      if (selectedZone?.id === id) {
        setSelectedZone(null);
      }
      showToast(`Removed "${name}"`, "success");
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, "error");
    }
  };

  const handleNavigateSafePath = (zone: SafeZoneItem) => {
    const startLat = userLocation?.lat || 23.757;
    const startLng = userLocation?.lng || 90.3905;
    router.push(
      `/routes?startLat=${startLat}&startLng=${startLng}&endLat=${zone.latitude}&endLng=${zone.longitude}&destName=${encodeURIComponent(
        isBn && zone.nameBn ? zone.nameBn : zone.name
      )}`
    );
  };

  const handleCopyCoords = (zone: SafeZoneItem) => {
    navigator.clipboard.writeText(`${zone.latitude.toFixed(6)}, ${zone.longitude.toFixed(6)}`);
    setCopiedId(zone.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSafeZones = useMemo(() => {
    const list = safeZones
      .filter((sz) => {
        if (typeFilter !== "ALL" && normalizeSafeZoneType(sz.type) !== typeFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          sz.name.toLowerCase().includes(q) ||
          (sz.nameBn ? sz.nameBn.toLowerCase().includes(q) : false) ||
          sz.type.toLowerCase().includes(q)
        );
      })
      .map((sz) => {
        if (userLocation) {
          const dist = calculateHaversineDistanceMeters(
            userLocation.lat,
            userLocation.lng,
            sz.latitude,
            sz.longitude
          );
          return {
            ...sz,
            distanceMeters: sz.distanceMeters ?? dist,
          };
        }
        return sz;
      });

    if (userLocation) {
      list.sort((a, b) => {
        const distA = a.distanceMeters != null ? Number(a.distanceMeters) : Infinity;
        const distB = b.distanceMeters != null ? Number(b.distanceMeters) : Infinity;
        return distA - distB;
      });
    }

    return list;
  }, [safeZones, typeFilter, searchQuery, userLocation]);

  const counts = useMemo(
    () => ({
      all: safeZones.length,
      hospital: safeZones.filter((z) => normalizeSafeZoneType(z.type) === "HOSPITAL").length,
      police: safeZones.filter((z) => normalizeSafeZoneType(z.type) === "POLICE_BOX").length,
      pharmacy: safeZones.filter((z) => normalizeSafeZoneType(z.type) === "PHARMACY").length,
    }),
    [safeZones]
  );

  const handleResetFilters = () => {
    setTypeFilter("ALL");
    setSearchQuery("");
    setActiveCityPreset("All Bangladesh");
    setProximityMode(false);
  };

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
          <SafeZonesHeader
            isBn={isBn}
            isLoading={isLoading}
            isLocatingUser={isLocatingUser}
            proximityMode={proximityMode}
            viewMode={viewMode}
            gpsError={gpsError}
            counts={counts}
            onLocateMe={handleLocateMe}
            onViewModeChange={setViewMode}
            onRefresh={fetchSafeZones}
          />

          <SafeZonesFilters
            isBn={isBn}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            cityPresets={CITY_PRESETS}
            activeCityPreset={activeCityPreset}
            onSelectCityPreset={handleSelectCityPreset}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            counts={counts}
            proximityMode={proximityMode}
            radiusMeters={radiusMeters}
            onRadiusChange={setRadiusMeters}
          />

          {user?.role === "ADMIN" && (
            <SafeZoneAdminPanel
              isBn={isBn}
              showAdminDrawer={showAdminDrawer}
              onToggleDrawer={() => setShowAdminDrawer((prev) => !prev)}
              newName={newName}
              onNewNameChange={setNewName}
              newType={newType}
              onNewTypeChange={setNewType}
              newLat={newLat}
              onNewLatChange={setNewLat}
              newLng={newLng}
              onNewLngChange={setNewLng}
              isCreating={isCreating}
              createSuccess={createSuccess}
              createError={createError}
              onSubmit={handleCreateSafeZone}
            />
          )}

          {isLoading ? (
            <SafeZonesLoadingState />
          ) : error ? (
            <SafeZonesErrorState isBn={isBn} error={error} onRetry={fetchSafeZones} />
          ) : filteredSafeZones.length === 0 ? (
            <SafeZonesEmptyState isBn={isBn} onReset={handleResetFilters} />
          ) : (
            <div>
              {viewMode === "split" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left: Interactive Map (7 cols) */}
                  <div className="lg:col-span-7 lg:sticky lg:top-20 min-w-0">
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between px-1 gap-2">
                        <h3 className="text-xs font-semibold text-[#0F172A] truncate">
                          {isBn ? "নিরাপদ আশ্রয়স্থল মানচিত্র" : "Safe shelters map"}
                        </h3>
                        <Tag
                          className="!m-0 !bg-[#F8FAFC] !border-[#E2E8F0] !text-[#334155] !font-medium tabular-nums shrink-0"
                          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                        >
                          {filteredSafeZones.length} {isBn ? "টি" : "pins"}
                        </Tag>
                      </div>

                      <SafeZonesMap
                        safeZones={filteredSafeZones}
                        selectedZone={selectedZone}
                        onSelectZone={(z) => setSelectedZone(z)}
                        userLocation={userLocation}
                        isLocatingUser={isLocatingUser}
                        onLocateMe={handleLocateMe}
                        flyToCoords={flyToCoords}
                        language={language}
                        onNavigateSafeRoute={handleNavigateSafePath}
                        className="w-full h-[320px] sm:h-[380px] lg:h-[520px]"
                      />
                    </div>
                  </div>

                  {/* Right: Shelters Stream (5 cols) */}
                  <div className="lg:col-span-5 space-y-3 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto pr-0.5 min-w-0">
                    {userLocation && (
                      <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#1E40AF] font-medium">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <Crosshair className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                          <span className="truncate">
                            {isBn
                              ? "নিকটবর্তী অবস্থান অনুযায়ী সাজানো"
                              : "Sorted by distance from location"}
                          </span>
                        </span>
                      </div>
                    )}

                    {filteredSafeZones.map((sz) => {
                      const meta = getSafeZonePresentation(sz.type, language);
                      const Icon = ICON_MAP[meta.iconKey];
                      return (
                        <SafeZoneCard
                          key={sz.id}
                          zone={sz}
                          isBn={isBn}
                          isSelected={selectedZone?.id === sz.id}
                          isCopied={copiedId === sz.id}
                          isAdmin={user?.role === "ADMIN"}
                          badgeLabel={meta.label}
                          badgeClass={meta.badgeClass}
                          Icon={Icon}
                          onSelect={setSelectedZone}
                          onCopyCoords={handleCopyCoords}
                          onNavigateSafePath={handleNavigateSafePath}
                          onDelete={handleDeleteSafeZone}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {viewMode === "grid" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSafeZones.map((sz) => {
                    const meta = getSafeZonePresentation(sz.type, language);
                    const Icon = ICON_MAP[meta.iconKey];
                    return (
                      <SafeZoneCard
                        key={sz.id}
                        zone={sz}
                        isBn={isBn}
                        isSelected={selectedZone?.id === sz.id}
                        isCopied={copiedId === sz.id}
                        isAdmin={user?.role === "ADMIN"}
                        badgeLabel={meta.label}
                        badgeClass={meta.badgeClass}
                        Icon={Icon}
                        onSelect={setSelectedZone}
                        onCopyCoords={handleCopyCoords}
                        onNavigateSafePath={handleNavigateSafePath}
                        onDelete={handleDeleteSafeZone}
                      />
                    );
                  })}
                </div>
              )}

              {viewMode === "map" && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-4">
                  <SafeZonesMap
                    safeZones={filteredSafeZones}
                    selectedZone={selectedZone}
                    onSelectZone={(z) => setSelectedZone(z)}
                    userLocation={userLocation}
                    isLocatingUser={isLocatingUser}
                    onLocateMe={handleLocateMe}
                    flyToCoords={flyToCoords}
                    language={language}
                    onNavigateSafeRoute={handleNavigateSafePath}
                    className="w-full h-[420px] sm:h-[540px] lg:h-[620px]"
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </ConfigProvider>
  );
}
