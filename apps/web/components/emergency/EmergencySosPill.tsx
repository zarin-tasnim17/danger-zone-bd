"use client";

import React, { useState, useEffect } from "react";
import {
  PhoneCall,
  Copy,
  Check,
  Send,
  Navigation,
  ShieldAlert,
} from "lucide-react";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useMapStore } from "@/store/useMapStore";
import { usePathname } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";

export default function EmergencySosPill() {
  const isSosModalOpen = useMapStore((state) => state.isSosModalOpen);
  const openSosModal = useMapStore((state) => state.openSosModal);
  const closeSosModal = useMapStore((state) => state.closeSosModal);
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
  } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { language } = useLanguageStore();
  const pathname = usePathname();

  const isBn = language === "bn";

  useEffect(() => {
    if (isSosModalOpen && !coords && typeof window !== "undefined") {
      const saved = useMapStore.getState().loadSavedLocation();
      if (saved) {
        setCoords({
          lat: saved.lat,
          lng: saved.lng,
          accuracy: saved.accuracy || 25,
        });
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (!saved || pos.coords.accuracy <= 100) {
              setCoords({
                lat: Number(pos.coords.latitude.toFixed(6)),
                lng: Number(pos.coords.longitude.toFixed(6)),
                accuracy: Math.round(pos.coords.accuracy),
              });
            }
          },
          (err) => {
            if (!saved) {
              setGpsError(err.message || "Failed to retrieve live coordinates");
            }
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      }
    }
  }, [isSosModalOpen, coords]);

  const coordsText = coords
    ? `${coords.lat}, ${coords.lng}`
    : isBn
      ? "লাইভ জিপিএস নির্ণয় হচ্ছে..."
      : "Acquiring live GPS...";

  const handleCopy = () => {
    if (!coords) return;
    navigator.clipboard.writeText(coordsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const distressMessage = coords
    ? `🚨 জরুরি সাহায্য প্রয়োজন! (EMERGENCY DISTRESS): আমি বিপদে আছি। আমার অবস্থান (Coordinates): https://maps.google.com/?q=${coords.lat},${coords.lng}`
    : "🚨 জরুরি সাহায্য প্রয়োজন! (EMERGENCY DISTRESS): আমি বিপদে আছি।";

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(distressMessage)}`;
  const smsUrl = `sms:?body=${encodeURIComponent(distressMessage)}`;

  const showFloatingButton = pathname === "/";

  return (
    <>
      {/* Desktop Floating SOS Pill (Mobile uses MobileActionDock's SOS 999 button so there is only 1 SOS trigger) */}
      {showFloatingButton && (
        <aside aria-label={isBn ? "জরুরি সহায়তা প্যানেল" : "Emergency SOS Panel"}>
          <button
            type="button"
            onClick={openSosModal}
            className="hidden md:flex fixed bottom-4 right-4 z-[1100] min-h-[44px] px-4 rounded-full bg-[#09090B] hover:bg-[#27272A] dark:bg-zinc-900 dark:hover:bg-zinc-800 text-white shadow-floating-day dark:shadow-floating-night ring-1 ring-black/[0.08] dark:ring-white/[0.14] items-center gap-2.5 transition-colors cursor-pointer"
            title={
              isBn
                ? "জরুরি জাতীয় সহায়তা (৯৯৯)"
                : "Emergency SOS Help (999)"
            }
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#C81E1E] shrink-0" />
            <PhoneCall className="w-3.5 h-3.5 text-zinc-200 shrink-0" strokeWidth={2} />
            <span className="text-xs font-bold tracking-wide whitespace-nowrap leading-normal">
              {isBn ? "জরুরি ৯৯৯" : "SOS 999"}
            </span>
          </button>
        </aside>
      )}

      {/* Emergency Action Sheet Dialog */}
      <Dialog
        open={isSosModalOpen}
        onOpenChange={(open) => {
          if (!open) closeSosModal();
        }}
      >
        <DialogContent className="max-w-md w-[calc(100%-2rem)] rounded-2xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 border-0 ring-1 ring-black/[0.06] dark:ring-white/[0.10] shadow-floating-day dark:shadow-floating-night p-6 space-y-4">
          <DialogHeader className="text-left space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--safety-critical-tint)] text-[var(--safety-critical)] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" strokeWidth={2} />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-zinc-950 dark:text-zinc-50 leading-normal">
                  {isBn ? "জরুরি সহায়তা কেন্দ্র (৯৯৯)" : "Emergency SOS 999"}
                </DialogTitle>
                <DialogDescription className="text-xs font-medium text-[var(--safety-critical-ink)] leading-normal">
                  {isBn
                    ? "জাতীয় জরুরি সেবা ও পুলিশ কল"
                    : "National Emergency Dispatch Hotline"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Direct Solid #C81E1E 999 Call Action (Zero gradients, zero bounce) */}
          <a
            href="tel:999"
            className="w-full min-h-[48px] px-4 rounded-full bg-[#C81E1E] hover:bg-[#991B1B] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-colors leading-normal"
          >
            <PhoneCall className="w-5 h-5 shrink-0" strokeWidth={2} />
            <span>
              {isBn ? "৯৯৯ এ কল করুন (বিনামূল্যে)" : "Call 999 Dispatch Now"}
            </span>
          </a>

          {/* Coordinates & Location Copy */}
          <div className="p-3.5 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <Navigation className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                {isBn
                  ? "আপনার বর্তমান অবস্থান (GPS)"
                  : "Your Current GPS Location"}
              </span>
              {coords?.accuracy && (
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                  ±{coords.accuracy}m
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 px-3 py-2 rounded-full">
              <span className="font-mono tabular-nums text-xs text-zinc-900 dark:text-zinc-100 truncate">
                {coordsText}
              </span>
              <button
                type="button"
                disabled={!coords}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:opacity-80 disabled:opacity-40 transition-opacity shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                    <span className="text-[#047857] dark:text-emerald-400">
                      {isBn ? "কপি হয়েছে" : "Copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isBn ? "কপি" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>

            {gpsError && (
              <p className="text-[11px] text-[var(--safety-critical-ink)] font-medium">
                {gpsError}
              </p>
            )}
          </div>

          {/* Quick Share with Family & Friends */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              {isBn
                ? "পরিবার বা বন্ধুদের অবস্থান পাঠান:"
                : "Dispatch Location to Contacts:"}
            </span>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-3 rounded-full bg-[var(--safety-safe-tint)] text-[var(--safety-safe-ink)] hover:opacity-90 flex items-center justify-center gap-2 text-xs font-semibold transition-opacity"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <a
                href={smsUrl}
                className="min-h-[42px] px-3 rounded-full bg-[var(--safety-verified-tint)] text-[var(--safety-verified-ink)] hover:opacity-90 flex items-center justify-center gap-2 text-xs font-semibold transition-opacity"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>SMS</span>
              </a>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center leading-normal">
            {isBn
              ? "৯৯৯ বাংলাদেশ সরকারের জাতীয় জরুরি হেল্পলাইন (পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স)।"
              : "999 is Bangladesh Government's toll-free emergency dispatch (Police, Fire, Ambulance)."}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
export { EmergencySosPill };
