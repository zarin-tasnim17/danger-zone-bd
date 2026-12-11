"use client";

import React, { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useMapStore, MAP_LAYERS } from "@/store/useMapStore";
import MapLayerSwitcher from "@/components/map/MapLayerSwitcher";
import "leaflet/dist/leaflet.css";
import { Crosshair, MapPin, CheckCircle2, AlertTriangle } from "lucide-react";

interface ReportPinMapProps {
  proximityRadius?: number;
  incidentLat: number;
  incidentLng: number;
  deviceLat?: number | null;
  deviceLng?: number | null;
  proximityDistance?: number | null;
  onLocationChange: (lat: number, lng: number) => void;
  onSnapToDevice?: () => void;
  onLocateMe?: () => void;
  isLocating?: boolean;
  severity: "LOW" | "MEDIUM" | "HIGH";
  language?: "en" | "bn";
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

function MapClickHandler({
  onLocationChange,
}: {
  onLocationChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (e) => {
      onLocationChange(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

export default function ReportPinMap({
  incidentLat,
  incidentLng,
  deviceLat,
  deviceLng,
  proximityDistance,
  proximityRadius = 200,
  onLocationChange,
  onSnapToDevice,
  onLocateMe,
  isLocating = false,
  severity,
  language = "en",
}: ReportPinMapProps) {
  const activeTileLayer = useMapStore((state) => state.activeTileLayer);
  const currentTileConfig = MAP_LAYERS[activeTileLayer] || MAP_LAYERS.google_streets;
  const isBn = language === "bn";
  const isWithinProximity =
    proximityDistance === null ||
    proximityDistance === undefined ||
    proximityDistance <= (proximityRadius || 200);

  const severityColor =
    severity === "HIGH"
      ? "#DC2626"
      : severity === "MEDIUM"
      ? "#F59E0B"
      : "#10B981";

  const hasDeviceGps =
    typeof deviceLat === "number" &&
    typeof deviceLng === "number" &&
    !isNaN(deviceLat) &&
    !isNaN(deviceLng);

  return (
    <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden ring-1 ring-black/[0.06] z-0 select-none bg-[var(--bg-map-canvas)]">
      <div className="absolute top-3 right-3 z-[500]">
        <MapLayerSwitcher compact />
      </div>
      <MapContainer
        center={[incidentLat, incidentLng]}
        zoom={15}
        minZoom={6}
        maxZoom={20}
        attributionControl={false}
        className="w-full h-full"
      >
        <ChangeView center={[incidentLat, incidentLng]} />
        <MapClickHandler onLocationChange={onLocationChange} />

        {/* Active High-Detail Tile Layer (Google Streets / Satellite Hybrid / OSM) */}
        <TileLayer
          key={activeTileLayer}
          url={currentTileConfig.url}
          attribution={currentTileConfig.attribution}
          maxZoom={currentTileConfig.maxZoom}
          subdomains={currentTileConfig.subdomains || ['0', '1', '2', '3']}
        />

        {/* 200m Proximity Radar Zone around Citizen's Real Device GPS */}
        {hasDeviceGps && (
          <>
            <Circle
              center={[deviceLat!, deviceLng!]}
              radius={proximityRadius || 200}
              pathOptions={{
                color: isWithinProximity ? "#10B981" : "#EF4444",
                fillColor: isWithinProximity ? "#10B981" : "#EF4444",
                fillOpacity: 0.12,
                weight: 2,
                dashArray: "5 5",
              }}
            />

            {/* Device Marker */}
            <CircleMarker
              center={[deviceLat!, deviceLng!]}
              radius={7}
              pathOptions={{
                color: "#FFFFFF",
                fillColor: "#2563EB",
                fillOpacity: 1,
                weight: 2,
              }}
            />
          </>
        )}

        {/* Selected Incident Pin */}
        <CircleMarker
          center={[incidentLat, incidentLng]}
          radius={11}
          pathOptions={{
            color: "#FFFFFF",
            fillColor: severityColor,
            fillOpacity: 1,
            weight: 3,
          }}
        />
        <CircleMarker
          center={[incidentLat, incidentLng]}
          radius={22}
          pathOptions={{
            color: severityColor,
            fillColor: severityColor,
            fillOpacity: 0.2,
            weight: 1,
          }}
        />
      </MapContainer>

      {/* Bottom Overlay Bar: Guidance Pill + GPS Snap Button (zero overlap) */}
      <div className="absolute inset-x-3 bottom-3 z-[1000] flex items-end justify-between gap-2 pointer-events-none">
        <div className="min-w-0 hidden sm:block">
          <span className="inline-block max-w-full truncate text-[11px] font-medium text-[var(--ink-secondary)] bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full ring-1 ring-black/[0.06] shadow-floating-day">
            {hasDeviceGps
              ? "Blue dot = Your Device • 200m Radar"
              : "Click map to place hazard pin"}
          </span>
        </div>

        {(onLocateMe || (hasDeviceGps && onSnapToDevice)) && (
          <button
            type="button"
            onClick={onLocateMe || onSnapToDevice}
            disabled={isLocating}
            className="pointer-events-auto shrink-0 ml-auto w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[var(--ink-primary)] ring-1 ring-black/[0.06] shadow-floating-day flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md hover:text-[#1D4ED8] disabled:opacity-60"
            title={isBn ? "আমার বর্তমান জিপিএস স্থানে পিন বসান" : "Snap pin to current GPS location"}
            aria-label={isBn ? "আমার বর্তমান অবস্থান" : "Use current location"}
          >
            <Crosshair className={`w-4 h-4 text-[#1D4ED8] ${isLocating ? "animate-spin" : ""}`} />
          </button>
        )}
      </div>
    </div>
  );
}
