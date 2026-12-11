"use client";

import React, { useState, useRef, useEffect } from "react";
import { useMapStore, MAP_LAYERS, MapTileLayer } from "@/store/useMapStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { Layers, Map, Satellite, Globe, Check } from "lucide-react";

interface MapLayerSwitcherProps {
  className?: string;
  compact?: boolean;
}

export default function MapLayerSwitcher({
  className = "",
  compact = false,
}: MapLayerSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const activeTileLayer = useMapStore((state) => state.activeTileLayer);
  const setActiveTileLayer = useMapStore((state) => state.setActiveTileLayer);
  const { language } = useLanguageStore();
  const isBn = language === "bn";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const layersList: {
    id: MapTileLayer;
    icon: React.ComponentType<{ className?: string }>;
    descEn: string;
    descBn: string;
  }[] = [
    {
      id: "google_streets",
      icon: Map,
      descEn: "Detailed roads & buildings",
      descBn: "রাস্তা ও ভবন বিস্তারিত",
    },
    {
      id: "google_hybrid",
      icon: Satellite,
      descEn: "High-res aerial imagery",
      descBn: "উচ্চ রেজোলিউশন স্যাটেলাইট",
    },
    {
      id: "osm",
      icon: Globe,
      descEn: "Open-source baseline",
      descBn: "ওপেন-সোর্স স্ট্যান্ডার্ড",
    },
  ];

  const currentLayerConfig =
    MAP_LAYERS[activeTileLayer] || MAP_LAYERS.google_streets;

  return (
    <div ref={dropdownRef} className={`relative z-[500] ${className}`}>
      {/* Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center gap-1.5 rounded-full text-zinc-800 hover:bg-zinc-100 text-xs font-semibold transition-colors cursor-pointer leading-normal whitespace-nowrap ${
          compact
            ? "w-9 h-9 p-0 bg-white/95 hover:bg-white backdrop-blur-md ring-1 ring-black/[0.06] shadow-floating-day"
            : "px-3 min-h-[34px]"
        }`}
        title={isBn ? "ম্যাপ লেয়ার পরিবর্তন করুন" : "Switch Map Layer"}
        aria-expanded={isOpen}
      >
        <Layers className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
        {!compact && (
          <span className="hidden sm:inline whitespace-nowrap">
            {isBn ? currentLayerConfig.nameBn : currentLayerConfig.nameEn}
          </span>
        )}
      </button>

      {/* Layer Selection Popover */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 sm:left-auto sm:right-0 w-64 p-1.5 rounded-2xl bg-white shadow-floating-day ring-1 ring-black/[0.08] space-y-0.5 z-[1260]">
          <div className="px-3 py-1.5 border-b border-zinc-200/70 flex items-center justify-between text-[11px] font-semibold text-zinc-500">
            <span>{isBn ? "ম্যাপ শৈলী" : "Map Layer"}</span>
            <span className="text-[#1D4ED8] font-mono">HD 20+</span>
          </div>

          {layersList.map(({ id, icon: Icon, descEn, descBn }) => {
            const config = MAP_LAYERS[id];
            const isSelected = activeTileLayer === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTileLayer(id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-800 hover:bg-zinc-100"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`p-1.5 rounded-full shrink-0 ${
                      isSelected
                        ? "bg-white/15 text-white"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="text-xs truncate leading-normal">
                      {isBn ? config.nameBn : config.nameEn}
                    </div>
                    <div
                      className={`text-[11px] font-normal truncate leading-normal ${
                        isSelected ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {isBn ? descBn : descEn}
                    </div>
                  </div>
                </div>

                {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
