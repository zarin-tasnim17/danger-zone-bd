"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, MapPin, Loader2, X, Crosshair } from "lucide-react";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useMapStore } from "@/store/useMapStore";

export interface GeocodedLocation {
  name: string;
  description: string;
  lat: number;
  lng: number;
  type?: string;
}

interface LocationSearchBarProps {
  onSelectLocation: (loc: GeocodedLocation) => void;
  placeholder?: string;
  className?: string;
  initialQuery?: string;
}

export default function LocationSearchBar({
  onSelectLocation,
  placeholder,
  className = "",
  initialQuery = "",
}: LocationSearchBarProps) {
  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const calibrateUserLocation = useMapStore((state) => state.calibrateUserLocation);

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchPlaces = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Primary fast geocoder: Photon API with Bangladesh coordinate centroid
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
        trimmed
      )}&lat=23.8103&lon=90.4125&limit=6`;

      const res = await fetch(photonUrl);
      const data = await res.json();

      let mapped: GeocodedLocation[] = [];

      if (data?.features && Array.isArray(data.features) && data.features.length > 0) {
        mapped = data.features
          .filter((f: any) => {
            // Prioritize features inside or close to Bangladesh bounding box
            const [lng, lat] = f.geometry.coordinates;
            return lat >= 20.0 && lat <= 27.5 && lng >= 88.0 && lng <= 93.5;
          })
          .map((f: any) => {
            const p = f.properties || {};
            const city = p.city || p.county || p.district || p.state || "Bangladesh";
            return {
              name: p.name || trimmed,
              description: [p.street, city, p.country].filter(Boolean).join(", "),
              lat: Number(f.geometry.coordinates[1].toFixed(6)),
              lng: Number(f.geometry.coordinates[0].toFixed(6)),
              type: p.osm_value || p.type || "place",
            };
          });
      }

      // 2. Fallback to OpenStreetMap Nominatim BD if Photon returned no hits
      if (mapped.length === 0) {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          trimmed
        )}&countrycodes=bd&limit=5&addressdetails=1`;

        const nomRes = await fetch(nominatimUrl, {
          headers: { "Accept-Language": isBn ? "bn,en" : "en,bn" },
        });
        const nomData = await nomRes.json();

        if (Array.isArray(nomData)) {
          mapped = nomData.map((d: any) => ({
            name: d.name || d.display_name.split(",")[0],
            description: d.display_name,
            lat: parseFloat(d.lat),
            lng: parseFloat(d.lon),
            type: d.type || "place",
          }));
        }
      }

      setResults(mapped);
      setIsOpen(mapped.length > 0);
      setSelectedIndex(-1);
    } catch (err) {
      console.warn("[LocationSearchBar] Geocoding notice:", err);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [isBn]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!val.trim()) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    debounceTimerRef.current = setTimeout(() => {
      searchPlaces(val);
    }, 280);
  };

  const handleSelect = (item: GeocodedLocation) => {
    setQuery(item.name);
    setIsOpen(false);
    setResults([]);
    onSelectLocation(item);
  };

  const handleSetAsMyLocation = (item: GeocodedLocation) => {
    calibrateUserLocation({ lat: item.lat, lng: item.lng }, item.name);
    setQuery(item.name);
    setIsOpen(false);
    setResults([]);
    onSelectLocation(item);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const defaultPlaceholder = isBn
    ? "স্থান, রাস্তা বা এলাকা খুঁজুন (যেমন: ধানমন্ডি ৩২, মিরপুর ১০, খুলনা)..."
    : "Search road, place, or neighborhood (e.g. Mirpur 10, Khulna)...";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <div className="absolute left-3 flex items-center pointer-events-none text-[#475569]">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
          ) : (
            <Search className="w-4 h-4" strokeWidth={1.5} />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || defaultPlaceholder}
          className="w-full h-[38px] pl-9 pr-9 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder-[#475569] focus:outline-none focus:bg-white focus:border-[#0F172A] transition-colors"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 p-1 rounded-md text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            title="Clear search"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Autocomplete Results Dropdown (layered above Leaflet z-1000) */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full mt-1.5 left-0 right-0 z-[1050] p-1.5 rounded-xl bg-white border border-[#E2E8F0] shadow-sm space-y-1 max-h-72 overflow-y-auto">
          <div className="px-2.5 py-1 text-xs font-medium text-[#475569] flex items-center justify-between border-b border-[#EEF1F5]">
            <span>{isBn ? "বাংলাদেশ ভৌগোলিক অবস্থান" : "Locations in Bangladesh"}</span>
          </div>

          {results.map((item, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <div
                key={`${item.lat}-${item.lng}-${idx}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full p-2.5 rounded-lg transition-colors flex flex-col gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-[#EFF6FF] border border-[#BFDBFE] text-[#0F172A]"
                    : "hover:bg-[#F8FAFC] text-[#0F172A]"
                }`}
                onClick={() => handleSelect(item)}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`p-1.5 rounded-md shrink-0 mt-0.5 ${
                      isSelected ? "bg-[#1D4ED8] text-white" : "bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs flex items-center justify-between gap-2">
                      <span className="truncate">{item.name}</span>
                      <span
                        className="text-xs text-[#475569] font-normal tabular-nums shrink-0"
                        style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                      >
                        {item.lat.toFixed(3)}, {item.lng.toFixed(3)}
                      </span>
                    </div>
                    <div className="text-xs text-[#475569] truncate mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </div>

                {/* Quick 1-Click Calibration Action */}
                <div className="flex items-center justify-end pt-1 border-t border-[#EEF1F5]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetAsMyLocation(item);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] text-xs font-medium border border-[#A7F3D0] transition-colors cursor-pointer"
                    title={
                      isBn
                        ? "এই স্থানটিকে আপনার স্থায়ী অবস্থান হিসেবে সেট ও সংরক্ষণ করুন"
                        : "Pin & remember this place as your location"
                    }
                  >
                    <Crosshair className="w-3 h-3 text-[#047857]" strokeWidth={1.5} />
                    <span>{isBn ? "আমার অবস্থান বানান" : "Set as my location"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
