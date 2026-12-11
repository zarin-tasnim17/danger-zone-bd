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
  const calibrateUserLocation = useMapStore(
    (state) => state.calibrateUserLocation
  );

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchPlaces = useCallback(
    async (searchQuery: string) => {
      const trimmed = searchQuery.trim();
      if (trimmed.length < 2) {
        setResults([]);
        setIsLoading(false);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);

      try {
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
          trimmed
        )}&lat=23.8103&lon=90.4125&limit=6`;

        const res = await fetch(photonUrl);
        const data = await res.json();

        let mapped: GeocodedLocation[] = [];

        if (
          data?.features &&
          Array.isArray(data.features) &&
          data.features.length > 0
        ) {
          mapped = data.features
            .filter((f: any) => {
              const [lng, lat] = f.geometry.coordinates;
              return lat >= 20.0 && lat <= 27.5 && lng >= 88.0 && lng <= 93.5;
            })
            .map((f: any) => {
              const p = f.properties || {};
              const city =
                p.city || p.county || p.district || p.state || "Bangladesh";
              return {
                name: p.name || trimmed,
                description: [p.street, city, p.country]
                  .filter(Boolean)
                  .join(", "),
                lat: Number(f.geometry.coordinates[1].toFixed(6)),
                lng: Number(f.geometry.coordinates[0].toFixed(6)),
                type: p.osm_value || p.type || "place",
              };
            });
        }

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
    },
    [isBn]
  );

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
    ? "স্থান বা এলাকা খুঁজুন (যেমন: ধানমন্ডি ৩২)..."
    : "Search road, place, or area in BD...";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <div className="absolute left-3.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
          {isLoading ? (
            <Loader2
              className="w-4 h-4 animate-spin text-[#1D4ED8] dark:text-blue-400"
              strokeWidth={1.75}
            />
          ) : (
            <Search className="w-4 h-4" strokeWidth={1.75} />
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
          aria-label={isBn ? "স্থান অনুসন্ধান" : "Search location"}
          className="w-full min-h-[44px] sm:min-h-[42px] pl-10 pr-9 text-xs sm:text-sm bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-full text-zinc-950 dark:text-zinc-50 placeholder-zinc-500 dark:placeholder-zinc-400 shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.06] dark:ring-white/[0.10] focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 transition-shadow leading-normal"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 p-1.5 rounded-full text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title={isBn ? "মুছুন" : "Clear search"}
            aria-label={isBn ? "মুছুন" : "Clear search"}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Floating Sheet */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 rounded-2xl shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.08] dark:ring-white/[0.12] overflow-hidden z-[1260] divide-y divide-zinc-200/70 dark:divide-zinc-800 max-h-72 overflow-y-auto">
          {results.map((item, idx) => (
            <div
              key={`${item.lat}-${item.lng}-${idx}`}
              onClick={() => handleSelect(item)}
              className={`px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                selectedIndex === idx
                  ? "bg-zinc-100 dark:bg-zinc-800"
                  : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 truncate leading-normal">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate leading-normal">
                    {item.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSetAsMyLocation(item);
                }}
                className="px-2.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                title={isBn ? "আমার অবস্থান সেট করুন" : "Set as my location"}
              >
                <Crosshair className="w-3 h-3" />
                <span>{isBn ? "আমার অবস্থান" : "My Spot"}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
