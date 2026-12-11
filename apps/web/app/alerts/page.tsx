"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { ConfigProvider } from "antd";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { dangerZoneAntdTheme } from "@/lib/antdTheme";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useMapStore } from "@/store/useMapStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { showToast } from "@/store/useToastStore";
import { getSocket } from "@/lib/socket";
import { getVapidPublicKey, urlBase64ToUint8Array } from "@/lib/webPush";
import { useIncidentStore } from "@/store/useIncidentStore";
import { isPointInPolygon } from "@/lib/gpsVerification";
import { playDangerAlertSound, unlockAudioContext } from "@/lib/audioAlert";
import { triggerDangerVibration } from "@/lib/vibrationAlert";
import type { ZoneIncidentMarkerItem } from "@/components/alerts/PolygonDrawerMap";
import AlertsHeader from "@/components/alerts/AlertsHeader";
import PushNotificationBar from "@/components/alerts/PushNotificationBar";
import GeofenceBuilderCard from "@/components/alerts/GeofenceBuilderCard";
import SavedZonesCard, { type SavedAlertZone } from "@/components/alerts/SavedZonesCard";
import GeofenceIncidentsCard, {
  type GeofenceIncidentItem,
} from "@/components/alerts/GeofenceIncidentsCard";

const PolygonDrawerMap = dynamic(() => import("@/components/alerts/PolygonDrawerMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] sm:h-[400px] lg:h-[440px] rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] flex items-center justify-center p-4">
      <div className="inline-flex items-center gap-2 text-sm font-medium text-[#334155] bg-white px-4 py-2 rounded-lg border border-[#E2E8F0]">
        <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
        <span>Loading map canvas...</span>
      </div>
    </div>
  ),
});

function calculatePolygonAreaKm2(coords: [number, number][]): number {
  if (coords.length < 3) return 0;
  const radius = 6378137;
  let area = 0;
  const len = coords.length;

  for (let i = 0; i < len; i++) {
    const p1 = coords[i];
    const p2 = coords[(i + 1) % len];
    const phi1 = (p1[1] * Math.PI) / 180;
    const phi2 = (p2[1] * Math.PI) / 180;
    const deltaLambda = ((p2[0] - p1[0]) * Math.PI) / 180;
    area += deltaLambda * (2 + Math.sin(phi1) + Math.sin(phi2));
  }
  area = Math.abs(area * radius * radius) / 2.0;
  return Number((area / 1e6).toFixed(2));
}

export default function AlertsPage() {
  const { initAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const { incidents, fetchAllIncidents, initSocketListeners } = useIncidentStore();

  const [zones, setZones] = useState<SavedAlertZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  const [zoneName, setZoneName] = useState("");
  const [activeCoords, setActiveCoords] = useState<[number, number][]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const [mapCenterTarget, setMapCenterTarget] = useState<[number, number] | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("dz_last_alert_center");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (
            Array.isArray(parsed) &&
            parsed.length === 2 &&
            Number.isFinite(parsed[0]) &&
            Number.isFinite(parsed[1])
          ) {
            return parsed as [number, number];
          }
        }
      } catch {}
    }
    return null;
  });
  const [userGpsLocation, setUserGpsLocation] = useState<[number, number] | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState(false);

  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">(
    "default"
  );
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);

  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    if (typeof window !== "undefined") {
      if (
        !("serviceWorker" in navigator) ||
        !("Notification" in window) ||
        !("PushManager" in window)
      ) {
        setPushPermission("unsupported");
        setPushSubscribed(false);
      } else {
        setPushPermission(Notification.permission);
        if (Notification.permission === "granted") {
          navigator.serviceWorker.ready
            .then((reg) => reg.pushManager.getSubscription())
            .then((sub) => {
              if (!isCancelled) setPushSubscribed(!!sub);
            })
            .catch(() => {
              if (!isCancelled) setPushSubscribed(false);
            });
        } else {
          setPushSubscribed(false);
        }
      }
    }
    return () => {
      isCancelled = true;
    };
  }, []);

  const fetchZones = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SavedAlertZone[]>("/alerts/zones");
      const loadedZones = data || [];
      setZones(loadedZones);

      if (typeof window !== "undefined") {
        let targetCenter: [number, number] | null = null;
        let targetZoneId: string | null = null;

        const savedZoneId = localStorage.getItem("dz_last_alert_zone_id");
        const matchingZone = savedZoneId
          ? loadedZones.find((z) => z.id === savedZoneId)
          : null;
        const zoneToFocus = matchingZone || loadedZones[0];

        if (zoneToFocus) {
          targetZoneId = zoneToFocus.id;
          const raw = zoneToFocus.area?.coordinates?.[0] || zoneToFocus.coordinates || [];
          if (raw.length > 0) {
            const sumLng = raw.reduce((sum, c: [number, number]) => sum + c[0], 0);
            const sumLat = raw.reduce((sum, c: [number, number]) => sum + c[1], 0);
            targetCenter = [sumLat / raw.length, sumLng / raw.length];
          }
        }

        if (!targetCenter) {
          const cachedCenter = localStorage.getItem("dz_last_alert_center");
          if (cachedCenter) {
            try {
              const parsed = JSON.parse(cachedCenter);
              if (
                Array.isArray(parsed) &&
                parsed.length === 2 &&
                Number.isFinite(parsed[0]) &&
                Number.isFinite(parsed[1])
              ) {
                targetCenter = parsed as [number, number];
              }
            } catch {}
          }
        }

        if (targetCenter) {
          setMapCenterTarget(targetCenter);
          if (targetZoneId) {
            setSelectedZoneId(targetZoneId);
            localStorage.setItem("dz_last_alert_zone_id", targetZoneId);
          }
          localStorage.setItem("dz_last_alert_center", JSON.stringify(targetCenter));
        }
      }
    } catch (err: any) {
      console.warn("[Alerts] Fetch zones warning:", err.message);
      setError(err.message || "Failed to load alert zones");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleGesture = () => {
      void unlockAudioContext();
    };
    window.addEventListener("click", handleGesture, { once: true, passive: true });
    window.addEventListener("touchstart", handleGesture, { once: true, passive: true });
    window.addEventListener("keydown", handleGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener("click", handleGesture);
      window.removeEventListener("touchstart", handleGesture);
      window.removeEventListener("keydown", handleGesture);
    };
  }, []);

  const dispatchAreaAlert = useCallback(
    (item: {
      id: string;
      title: string;
      body?: string;
      category?: string;
      severity?: string;
      zoneName?: string;
    }) => {
      void playDangerAlertSound({ cooldownMs: 1500 });
      triggerDangerVibration();

      showToast(
        `${item.title} (${item.category || "HAZARD"}) — ${
          isBn ? "আপনার এলাকার ভেতরে!" : "Inside your monitored area!"
        }`,
        "error"
      );

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const notifTitle = `Danger Alert: ${item.title} [${item.severity || "HIGH"}]`;
        const notifBody = `${item.category ? `[${item.category}] ` : ""}${
          item.body || item.title
        } ${
          isBn
            ? "আপনার নিরাপত্তা জোনে উপস্থিত।"
            : "inside your active geofenced zone: " + (item.zoneName || "Perimeter")
        }`;
        const notifOptions = {
          body: notifBody,
          icon: "/icon.svg",
          tag: `geofence-${item.id}`,
          data: { url: "/alerts" },
        };

        let shown = false;
        try {
          const n = new Notification(notifTitle, notifOptions);
          shown = true;
          n.onclick = () => {
            window.focus();
            n.close();
          };
        } catch {}

        if (!shown && "serviceWorker" in navigator) {
          navigator.serviceWorker
            .getRegistration()
            .then((reg) => {
              if (reg) reg.showNotification(notifTitle, notifOptions);
            })
            .catch(() => {});
        }
      }
    },
    [isBn]
  );

  useEffect(() => {
    let isCancelled = false;
    let boundSocket: ReturnType<typeof getSocket> = null;

    const handleGeofenceAlert = (data: any) => {
      dispatchAreaAlert({
        id: data.data?.reportId || data.id || `live-${Date.now()}`,
        title:
          data.title ||
          (isBn ? "জরুরি সতর্কতা: আপনার নিরাপত্তা জোনে বিপদ!" : "Urgent Geofence Danger Alert!"),
        body: data.body || data.message || data.description,
        category: data.data?.category || data.category,
        severity: data.data?.severity || data.severity,
        zoneName: data.data?.zones?.[0] || data.zoneName,
      });

      setLiveAlerts((prev) => [
        {
          ...data,
          receivedAt: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
    };

    const bootstrap = async () => {
      await initAuth();
      if (isCancelled) return;

      await Promise.all([fetchZones(), fetchAllIncidents()]);
      if (isCancelled) return;

      initSocketListeners();

      const socket = getSocket();
      if (socket && !isCancelled) {
        boundSocket = socket;
        socket.on("GEOFENCE_ALERT", handleGeofenceAlert);
      }
    };
    bootstrap();

    return () => {
      isCancelled = true;
      if (boundSocket) {
        boundSocket.off("GEOFENCE_ALERT", handleGeofenceAlert);
      }
    };
  }, [initAuth, fetchZones, fetchAllIncidents, initSocketListeners, dispatchAreaAlert, isBn]);

  const areaKm2 = useMemo(() => calculatePolygonAreaKm2(activeCoords), [activeCoords]);
  const isAreaExceeded = areaKm2 > 25.0;

  const isClosed = useMemo(
    () =>
      activeCoords.length >= 4 &&
      activeCoords[0][0] === activeCoords[activeCoords.length - 1][0] &&
      activeCoords[0][1] === activeCoords[activeCoords.length - 1][1],
    [activeCoords]
  );

  const activeZoneIncidents = useMemo(() => {
    if (!zones.length || !incidents.length) return [];

    const results: ZoneIncidentMarkerItem[] = [];
    const relevantZones = selectedZoneId
      ? zones.filter((z) => z.id === selectedZoneId)
      : zones;

    for (const zone of relevantZones) {
      let ring: [number, number][] = [];
      if (zone.area?.coordinates?.[0]) ring = zone.area.coordinates[0];
      else if (zone.coordinates) ring = zone.coordinates;
      if (ring.length < 3) continue;

      for (const inc of incidents) {
        if (
          !inc.coordinates ||
          typeof inc.coordinates.lat !== "number" ||
          typeof inc.coordinates.lng !== "number"
        ) {
          continue;
        }
        const pt: [number, number] = [inc.coordinates.lng, inc.coordinates.lat];
        if (isPointInPolygon(pt, ring)) {
          if (!results.some((r) => r.id === inc.id && r.zoneName === zone.name)) {
            results.push({
              id: inc.id,
              title: inc.title || `${inc.category} Incident`,
              description: inc.description || "",
              category: inc.category,
              severity: inc.severity,
              coordinates: inc.coordinates,
              zoneName: zone.name,
            });
          }
        }
      }
    }

    return results;
  }, [zones, selectedZoneId, incidents]);

  const allGeofenceIncidents: GeofenceIncidentItem[] = useMemo(() => {
    const map = new Map<string, GeofenceIncidentItem>();

    activeZoneIncidents.forEach((item) => {
      map.set(item.id, {
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        severity: item.severity,
        coordinates: item.coordinates,
        zoneName: item.zoneName,
        receivedAt: (item as any).timestamp
          ? new Date((item as any).timestamp).toLocaleTimeString()
          : undefined,
      });
    });

    liveAlerts.forEach((item) => {
      const id = item.data?.reportId || item.id || `live-${Math.random()}`;
      map.set(id, {
        id,
        title: item.title || (isBn ? "বলয়ের ভেতরে জরুরি বিপদ!" : "Hazard Inside Alert Zone!"),
        description: item.body || item.message || item.description || "",
        category: item.data?.category || item.category || "GENERAL",
        severity: item.data?.severity || item.severity || "HIGH",
        coordinates: item.data
          ? { lat: item.data.latitude, lng: item.data.longitude }
          : item.coordinates,
        zoneName: item.data?.zones?.[0] || item.zoneName || "Active Zone",
        receivedAt: item.receivedAt || new Date().toLocaleTimeString(),
      });
    });

    return Array.from(map.values());
  }, [activeZoneIncidents, liveAlerts, isBn]);

  const alertedIncidentIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!allGeofenceIncidents.length) return;
    const unalerted = allGeofenceIncidents.filter(
      (inc) => !alertedIncidentIdsRef.current.has(inc.id)
    );
    if (unalerted.length > 0) {
      unalerted.forEach((inc) => alertedIncidentIdsRef.current.add(inc.id));
      const primary = unalerted[0];
      dispatchAreaAlert({
        id: primary.id,
        title: primary.title,
        body: primary.description,
        category: primary.category,
        severity: primary.severity,
        zoneName: primary.zoneName,
      });
    }
  }, [allGeofenceIncidents, dispatchAreaAlert]);

  const handleAddMapPoint = (point: [number, number]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dz_last_alert_center", JSON.stringify([point[1], point[0]]));
    }
    if (isClosed) {
      setActiveCoords([point]);
      return;
    }
    setActiveCoords([...activeCoords, point]);
    setCreateError(null);
  };

  const handleUndoPoint = () => {
    if (activeCoords.length === 0) return;
    setActiveCoords(activeCoords.slice(0, activeCoords.length - 1));
    setCreateError(null);
  };

  const handleCompleteRing = () => {
    if (activeCoords.length < 3) return;
    const firstPoint = activeCoords[0];
    const lastPoint = activeCoords[activeCoords.length - 1];
    if (firstPoint[0] === lastPoint[0] && firstPoint[1] === lastPoint[1]) return;
    setActiveCoords([...activeCoords, firstPoint]);
  };

  const handleClearPolygon = () => {
    setActiveCoords([]);
    setCreateError(null);
  };

  const handleGeolocate = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      showToast(
        isBn ? "আপনার ব্রাউজারে জিপিএস সমর্থিত নয়" : "Geolocation is not supported by your browser",
        "error"
      );
      return;
    }

    setIsLocatingUser(true);

    const applyLocationAndBox = (lat: number, lng: number) => {
      const delta = 0.005;
      const userBox: [number, number][] = [
        [lng - delta, lat - delta],
        [lng + delta, lat - delta],
        [lng + delta, lat + delta],
        [lng - delta, lat + delta],
        [lng - delta, lat - delta],
      ];
      setActiveCoords(userBox);
      setZoneName(isBn ? "আমার বর্তমান অবস্থান বলয়" : "My Current Location Perimeter");
      setUserGpsLocation([lat, lng]);
      setMapCenterTarget([lat, lng]);
      if (typeof window !== "undefined") {
        localStorage.setItem("dz_last_alert_center", JSON.stringify([lat, lng]));
      }
      setIsLocatingUser(false);
      showToast(
        isBn ? "আপনার অবস্থান মানচিত্রে প্রদর্শিত হয়েছে!" : "Successfully centered on your location!",
        "success"
      );
    };

    const tryCoarseOrStoredFallback = (primaryErr?: GeolocationPositionError) => {
      navigator.geolocation.getCurrentPosition(
        (coarsePos) => {
          const lat = parseFloat(coarsePos.coords.latitude.toFixed(5));
          const lng = parseFloat(coarsePos.coords.longitude.toFixed(5));
          applyLocationAndBox(lat, lng);
        },
        (fallbackErr) => {
          const storeLoc =
            useMapStore.getState().userLocation || useMapStore.getState().loadSavedLocation();
          if (storeLoc && typeof storeLoc.lat === "number" && typeof storeLoc.lng === "number") {
            applyLocationAndBox(storeLoc.lat, storeLoc.lng);
            showToast(
              isBn
                ? "ডিভাইসে লাইভ জিপিএস সিগন্যাল পাওয়া যায়নি, পূর্বের সংরক্ষিত অবস্থান ব্যবহার করা হয়েছে।"
                : "Live GPS unavailable. Using last known/saved location.",
              "info"
            );
            return;
          }

          setIsLocatingUser(false);
          if (primaryErr?.code === 1 || fallbackErr.code === 1) {
            showToast(
              isBn
                ? "ব্রাউজারে লোকেশন পারমিশন ব্লক করা আছে। ব্রাউজার সেটিংস থেকে লোকেশন অনুমতি দিন।"
                : "Location access denied. Please allow location permissions in your browser settings.",
              "error"
            );
          } else {
            showToast(
              isBn
                ? "ডিভাইসে জিপিএস পাওয়া যায়নি। ফোনের লোকেশন অন করুন অথবা মানচিত্রে সরাসরি ক্লিক করুন।"
                : "Could not detect GPS. Please check device location settings or click directly on the map.",
              "error"
            );
          }
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(5));
        const lng = parseFloat(pos.coords.longitude.toFixed(5));
        applyLocationAndBox(lat, lng);
      },
      (err) => {
        tryCoarseOrStoredFallback(err);
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
    );
  };

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim()) return;

    if (zones.length >= 5) {
      setCreateError(
        isBn
          ? "আপনি সর্বোচ্চ ৫টি অ্যাক্টিভ জোন তৈরি করেছেন। নতুন জোন তৈরি করতে একটি পুরোনো জোন ডিলিট করুন।"
          : "You have reached the maximum quota of 5 active alert zones. Please delete an older zone to create a new one."
      );
      return;
    }

    if (activeCoords.length < 4) {
      setCreateError(
        isBn
          ? "একটি বৈধ আবদ্ধ পলিগনের জন্য কমপক্ষে ৪টি বিন্দু প্রয়োজন (৩টি শীর্ষবিন্দু + ১টি সমাপনী বিন্দু)। মানচিত্রে ক্লিক করুন এবং 'রিং সম্পূর্ণ করুন' বাটনে চাপুন।"
          : "A valid closed polygon requires at least 4 coordinate pairs. Click on the map and select 'Close ring' to complete."
      );
      return;
    }

    const first = activeCoords[0];
    const last = activeCoords[activeCoords.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      setCreateError(
        isBn
          ? "পলিগনের প্রথম এবং শেষ বিন্দু অভিন্ন হতে হবে। 'রিং সম্পূর্ণ করুন' বাটনে চাপুন।"
          : "Polygon ring must be closed: first and last coordinates must match. Click 'Close ring'."
      );
      return;
    }

    const calculatedArea = calculatePolygonAreaKm2(activeCoords);
    if (calculatedArea > 25.0) {
      setCreateError(
        isBn
          ? `জোনের আয়তন ${calculatedArea} বর্গকিমি, যা অনুমোদিত ২৫ বর্গকিমির চেয়ে বেশি!`
          : `Geofence area (${calculatedArea} km²) exceeds the maximum limit of 25 km².`
      );
      return;
    }

    setIsCreating(true);
    setCreateError(null);
    setCreateSuccess(null);

    try {
      await apiFetch("/alerts/zones", {
        method: "POST",
        body: JSON.stringify({
          name: zoneName.trim(),
          coordinates: activeCoords,
        }),
      });

      if (activeCoords.length > 0 && typeof window !== "undefined") {
        const sumLng = activeCoords.reduce((sum, c) => sum + c[0], 0);
        const sumLat = activeCoords.reduce((sum, c) => sum + c[1], 0);
        const center: [number, number] = [sumLat / activeCoords.length, sumLng / activeCoords.length];
        localStorage.setItem("dz_last_alert_center", JSON.stringify(center));
        setMapCenterTarget(center);
      }

      setCreateSuccess(
        isBn
          ? `সফলভাবে "${zoneName}" অ্যালার্ট জোন সক্রিয় করা হয়েছে!`
          : `Alert zone "${zoneName}" created.`
      );
      setZoneName("");
      setActiveCoords([]);
      fetchZones();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create alert zone");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteZone = async (id: string) => {
    setDeletingId(id);
    try {
      await apiFetch(`/alerts/zones/${id}`, { method: "DELETE" });
      if (typeof window !== "undefined" && localStorage.getItem("dz_last_alert_zone_id") === id) {
        localStorage.removeItem("dz_last_alert_zone_id");
      }
      fetchZones();
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubscribePush = async () => {
    setIsSubscribingPush(true);
    try {
      if (
        !("serviceWorker" in navigator) ||
        !("Notification" in window) ||
        !("PushManager" in window)
      ) {
        throw new Error(
          isBn
            ? "আপনার ব্রাউজার পুশ নোটিফিকেশন সমর্থন করে না।"
            : "Push messaging is not supported in this browser."
        );
      }

      const permission = await Notification.requestPermission();
      setPushPermission(permission);

      if (permission !== "granted") {
        throw new Error(
          isBn
            ? "ব্রাউজারে নোটিফিকেশনের অনুমতি প্রদান করা হয়নি। ব্রাউজার সেটিংসে অনুমতি সক্রিয় করুন।"
            : "Notification permission was denied. Please allow notifications in your browser settings."
        );
      }

      const existingReg = await navigator.serviceWorker.getRegistration();
      if (!existingReg) {
        await navigator.serviceWorker.register("/sw.js");
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();

      const vapidPublicKey = getVapidPublicKey();
      if (!vapidPublicKey) {
        throw new Error(
          isBn
            ? "পুশ নোটিফিকেশন সার্ভার কনফিগারেশন অনুপলব্ধ। দয়া করে পরে আবার চেষ্টা করুন।"
            : "Web Push notifications are not configured on this server yet."
        );
      }
      const appServerKey = urlBase64ToUint8Array(vapidPublicKey);

      if (sub && sub.options?.applicationServerKey) {
        const existingKeyBytes = new Uint8Array(sub.options.applicationServerKey);
        const keysMatch =
          existingKeyBytes.length === appServerKey.length &&
          existingKeyBytes.every((val, idx) => val === appServerKey[idx]);
        if (!keysMatch) {
          await sub.unsubscribe();
          sub = null;
        }
      }

      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: appServerKey,
          });
        } catch (subErr: any) {
          const staleSub = await reg.pushManager.getSubscription();
          if (staleSub) {
            await staleSub.unsubscribe();
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: appServerKey,
            });
          } else {
            throw subErr;
          }
        }
      }

      if (!sub?.endpoint) {
        throw new Error(
          isBn
            ? "ব্রাউজার থেকে বৈধ পুশ সাবস্ক্রিপশন পাওয়া যায়নি।"
            : "Unable to obtain a valid browser push subscription."
        );
      }

      if (!useAuthStore.getState().user) {
        await initAuth();
      }

      const subJson = sub.toJSON();
      const p256dh = subJson.keys?.p256dh;
      const auth = subJson.keys?.auth;
      const pushPayload: {
        endpoint: string;
        keys?: { p256dh: string; auth: string };
      } = {
        endpoint: sub.endpoint,
        ...(p256dh && auth ? { keys: { p256dh, auth } } : {}),
      };

      await apiFetch("/alerts/subscribe", {
        method: "POST",
        body: JSON.stringify(pushPayload),
      });

      setPushSubscribed(true);
      showToast(
        isBn
          ? "ব্রাউজার ওয়েব পুশ অ্যালার্ট সফলভাবে নিবন্ধিত হয়েছে!"
          : "Browser Web Push alert registration successful!",
        "success"
      );
    } catch (err: any) {
      showToast(
        err?.message ||
          (isBn
            ? "ব্রাউজার ওয়েব পুশ নিবন্ধন ব্যর্থ হয়েছে।"
            : "Failed to register browser push alerts."),
        "error"
      );
    } finally {
      setIsSubscribingPush(false);
    }
  };

  const handleUnsubscribePush = async () => {
    setIsSubscribingPush(true);
    try {
      if (typeof window !== "undefined" && "serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          const endpoint = sub.endpoint;
          await sub.unsubscribe();
          try {
            await apiFetch("/alerts/unsubscribe", {
              method: "POST",
              body: JSON.stringify({ endpoint }),
            });
          } catch (apiErr) {
            console.info("[Alerts] Backend unsubscribe notice:", apiErr);
          }
        }
      }
      setPushSubscribed(false);
      showToast(
        isBn ? "ওয়েব পুশ অ্যালার্ট সফলভাবে বন্ধ করা হয়েছে।" : "Web push alerts turned off successfully.",
        "info"
      );
    } catch (err: any) {
      showToast(
        err?.message ||
          (isBn ? "পুশ নোটিফিকেশন বন্ধ করা যায়নি।" : "Failed to turn off push notifications."),
        "error"
      );
    } finally {
      setIsSubscribingPush(false);
    }
  };

  const handleTestAlertSound = async () => {
    await unlockAudioContext();
    const played = await playDangerAlertSound({ cooldownMs: 0 });
    triggerDangerVibration();

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      const notifTitle = isBn ? "DangerZoneBD পরীক্ষা অ্যালার্ট" : "DangerZoneBD Test Alert";
      const notifBody = isBn
        ? "সাউন্ড ও পুশ নোটিফিকেশন সিস্টেম সফলভাবে পরীক্ষা করা হয়েছে।"
        : "Sound and push notification alerts are fully operational.";
      const notifOptions = {
        body: notifBody,
        icon: "/icon.svg",
        tag: "test-alert",
      };

      let shown = false;
      try {
        const n = new Notification(notifTitle, notifOptions);
        shown = true;
        n.onclick = () => {
          window.focus();
          n.close();
        };
      } catch {}

      if (!shown && "serviceWorker" in navigator) {
        navigator.serviceWorker
          .getRegistration()
          .then((reg) => {
            if (reg) reg.showNotification(notifTitle, notifOptions);
          })
          .catch(() => {});
      }
    }

    if (played) {
      showToast(
        isBn
          ? "অডিও ও নোটিফিকেশন সফলভাবে পরীক্ষা করা হয়েছে!"
          : "Audio & notification alert tested successfully!",
        "success"
      );
    } else {
      showToast(
        isBn
          ? "অডিও বাজানো যায়নি। অনুগ্রহ করে ব্রাউজারের সাউন্ড আনমিউট চেক করুন।"
          : "Could not play audio. Please ensure browser audio is unmuted.",
        "info"
      );
    }
  };

  const handleSelectZone = (z: {
    id: string;
    area?: { coordinates?: [number, number][][] };
    coordinates?: [number, number][];
  }) => {
    if (selectedZoneId === z.id) {
      setSelectedZoneId(null);
      return;
    }
    setSelectedZoneId(z.id);
    const coords = z.area?.coordinates?.[0] || z.coordinates || [];
    if (coords.length > 0) {
      const sumLng = coords.reduce((sum, c) => sum + c[0], 0);
      const sumLat = coords.reduce((sum, c) => sum + c[1], 0);
      const center: [number, number] = [sumLat / coords.length, sumLng / coords.length];
      setMapCenterTarget(center);
      if (typeof window !== "undefined") {
        localStorage.setItem("dz_last_alert_center", JSON.stringify(center));
        localStorage.setItem("dz_last_alert_zone_id", z.id);
      }
    }
  };

  const pushStatusLabel = pushSubscribed
    ? isBn
      ? "সক্রিয়"
      : "Active"
    : pushPermission === "denied"
      ? isBn
        ? "ব্লকড"
        : "Blocked"
      : pushPermission === "unsupported"
        ? isBn
          ? "অসমর্থিত"
          : "N/A"
        : isBn
          ? "নিষ্ক্রিয়"
          : "Off";

  const pushStatusClass = pushSubscribed
    ? "text-[#065F46]"
    : pushPermission === "denied"
      ? "text-[#92400E]"
      : "text-[#475569]";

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
          <AlertsHeader
            isBn={isBn}
            zonesCount={zones.length}
            geofenceAlertsCount={allGeofenceIncidents.length}
            pushStatusLabel={pushStatusLabel}
            pushStatusClass={pushStatusClass}
          />

          <PushNotificationBar
            isBn={isBn}
            pushPermission={pushPermission}
            pushSubscribed={pushSubscribed}
            isSubscribingPush={isSubscribingPush}
            onTestSound={handleTestAlertSound}
            onSubscribe={handleSubscribePush}
            onUnsubscribe={handleUnsubscribePush}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 min-w-0">
              <GeofenceBuilderCard
                isBn={isBn}
                areaKm2={areaKm2}
                isAreaExceeded={isAreaExceeded}
                isClosed={isClosed}
                activeCoordsCount={activeCoords.length}
                isLocatingUser={isLocatingUser}
                zoneName={zoneName}
                onZoneNameChange={setZoneName}
                isCreating={isCreating}
                zonesCount={zones.length}
                createSuccess={createSuccess}
                createError={createError}
                onDismissSuccess={() => setCreateSuccess(null)}
                onDismissError={() => setCreateError(null)}
                onUndoPoint={handleUndoPoint}
                onCompleteRing={handleCompleteRing}
                onClearPolygon={handleClearPolygon}
                onGeolocate={handleGeolocate}
                onSubmit={handleCreateZone}
                mapElement={
                  <PolygonDrawerMap
                    activeCoords={activeCoords}
                    onAddPoint={handleAddMapPoint}
                    savedZones={zones}
                    selectedZoneId={selectedZoneId}
                    onSelectZone={handleSelectZone}
                    flyToCenter={mapCenterTarget}
                    userLocationMarker={userGpsLocation}
                    onLocateMe={handleGeolocate}
                    isLocating={isLocatingUser}
                    zoneIncidents={activeZoneIncidents}
                  />
                }
              />
            </div>

            <div className="lg:col-span-5 space-y-5 min-w-0">
              <SavedZonesCard
                isBn={isBn}
                zones={zones}
                isLoading={isLoading}
                selectedZoneId={selectedZoneId}
                deletingId={deletingId}
                calculateAreaKm2={calculatePolygonAreaKm2}
                onRefresh={fetchZones}
                onSelectZone={handleSelectZone}
                onDeleteZone={(id) => handleDeleteZone(id)}
              />

              <GeofenceIncidentsCard
                isBn={isBn}
                incidents={allGeofenceIncidents}
                selectedZoneId={selectedZoneId}
                onSoundTopAlert={async () => {
                  await unlockAudioContext();
                  const top = allGeofenceIncidents[0];
                  if (top) {
                    dispatchAreaAlert({
                      id: top.id,
                      title: top.title,
                      body: top.description,
                      category: top.category,
                      severity: top.severity,
                      zoneName: top.zoneName,
                    });
                  }
                }}
                onSoundItemAlert={async (alert) => {
                  await unlockAudioContext();
                  dispatchAreaAlert({
                    id: alert.id,
                    title: alert.title,
                    body: alert.description,
                    category: alert.category,
                    severity: alert.severity,
                    zoneName: alert.zoneName,
                  });
                }}
                onFocusMap={(lat, lng) => {
                  const center: [number, number] = [lat, lng];
                  setMapCenterTarget(center);
                  if (typeof window !== "undefined") {
                    localStorage.setItem("dz_last_alert_center", JSON.stringify(center));
                  }
                }}
              />
            </div>
          </div>
        </main>
      </div>
    </ConfigProvider>
  );
}
