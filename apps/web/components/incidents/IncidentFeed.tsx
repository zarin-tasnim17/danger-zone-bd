"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  Loader2,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { DangerIncident } from "@repo/shared";
import { useIncidentStore } from "@/store/useIncidentStore";
import { useMapStore } from "@/store/useMapStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useFilterStore } from "@/store/useFilterStore";
import { showToast } from "@/store/useToastStore";
import { getTranslation } from "@/lib/translations";
import { isIncidentCategoryMatch } from "@/lib/filterUtils";
import { getSocket } from "@/lib/socket";
import IncidentFeedItem from "./IncidentFeedItem";

function formatRelativeTime(dateString: string, lang: "en" | "bn"): string {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffMin < 1) return lang === "bn" ? "এইমাত্র" : "Just now";
    if (diffMin < 60)
      return lang === "bn" ? `${diffMin} মিনিট আগে` : `${diffMin}m ago`;
    if (diffHour < 24)
      return lang === "bn" ? `${diffHour} ঘণ্টা আগে` : `${diffHour}h ago`;
    const days = Math.floor(diffHour / 24);
    return lang === "bn" ? `${days} দিন আগে` : `${days}d ago`;
  } catch {
    return lang === "bn" ? "সাম্প্রতিক" : "Recent";
  }
}

export default function IncidentFeed({
  onIncidentSelect,
  onCollapse,
  hideTitle = false,
}: {
  onIncidentSelect?: () => void;
  onCollapse?: () => void;
  hideTitle?: boolean;
}) {
  const { language } = useLanguageStore();
  const incidents = useIncidentStore((state) => state.incidents);
  const isLoading = useIncidentStore((state) => state.isLoading);
  const isUpdatingBounds = useIncidentStore((state) => state.isUpdatingBounds);
  const error = useIncidentStore((state) => state.error);
  const activeBounds = useIncidentStore((state) => state.activeBounds);
  const fetchIncidentsInBounds = useIncidentStore(
    (state) => state.fetchIncidentsInBounds
  );
  const voteIncident = useIncidentStore((state) => state.voteIncident);
  const addContextUpdate = useIncidentStore((state) => state.addContextUpdate);
  const {
    selectedSeverity,
    selectedCategories,
    searchQuery,
    setSearchQuery,
    resetFilters,
  } = useFilterStore();
  const flyTo = useMapStore((state) => state.flyTo);
  const t = getTranslation(language);
  const isBn = language === "bn";
  const currentLang = (language === "bn" ? "bn" : "en") as "en" | "bn";

  const [activeCommentIncidentId, setActiveCommentIncidentId] = useState<
    string | null
  >(null);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    null
  );
  const [feedTab, setFeedTab] = useState<"all" | "critical" | "verified">(
    "all"
  );
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    setIsSocketConnected(socket.connected);
    const onConnect = () => setIsSocketConnected(true);
    const onDisconnect = () => setIsSocketConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const filtered = useMemo(() => {
    return incidents
      .filter((item) => {
        if (item.threatStatus && item.threatStatus !== "ACTIVE") return false;

        if (feedTab === "critical") {
          const isCrit =
            item.severity.toUpperCase() === "HIGH" ||
            item.severity.toLowerCase() === "critical";
          if (!isCrit) return false;
        } else if (feedTab === "verified") {
          if (!item.sourceUrl) return false;
        }

        if (
          selectedSeverity !== "all" &&
          item.severity.toUpperCase() !== selectedSeverity.toUpperCase()
        ) {
          return false;
        }
        if (!isIncidentCategoryMatch(item.category, selectedCategories)) {
          return false;
        }
        if (searchQuery.trim() !== "") {
          const q = searchQuery.toLowerCase();
          const matchesTitle =
            item.title.toLowerCase().includes(q) ||
            (item.titleBn && item.titleBn.toLowerCase().includes(q));
          const matchesLoc =
            item.locationName.toLowerCase().includes(q) ||
            (item.locationNameBn &&
              item.locationNameBn.toLowerCase().includes(q));
          if (!matchesTitle && !matchesLoc) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }, [incidents, feedTab, selectedSeverity, selectedCategories, searchQuery]);

  const hasActiveFilters =
    selectedSeverity !== "all" ||
    selectedCategories.length > 0 ||
    searchQuery.trim() !== "" ||
    feedTab !== "all";

  const handleFocusIncident = (incident: DangerIncident) => {
    setSelectedIncidentId(incident.id);
    flyTo(incident.coordinates, 16);
    if (onIncidentSelect) {
      onIncidentSelect();
    }
  };

  const handleVote = (incidentId: string, voteType: 1 | -1) => {
    voteIncident(incidentId, voteType).catch((err) =>
      showToast(err.message, "error")
    );
  };

  const handleToggleComment = (incidentId: string) => {
    setActiveCommentIncidentId((prev) =>
      prev === incidentId ? null : incidentId
    );
  };

  const handlePostUpdate = async (incidentId: string) => {
    if (!commentText.trim()) return;
    setIsSubmittingComment(true);
    try {
      await addContextUpdate(incidentId, commentText.trim());
      setCommentText("");
      setActiveCommentIncidentId(null);
    } catch (err: any) {
      showToast(err.message || "Failed to post update", "error");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <aside
      data-lang={isBn ? "bn" : "en"}
      className="w-full bg-[var(--surface-elevated)] text-[var(--ink-primary)] flex flex-col h-full min-h-0 select-text"
    >
      {/* Borderless Drawer Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-[var(--hairline-map)] shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            {!hideTitle && (
              <h2 className="font-semibold text-sm text-[var(--ink-primary)] leading-normal truncate">
                {isBn ? "সরাসরি বিপদ সংকেত" : "Live Threat Feed"}
              </h2>
            )}
            <p className="text-xs text-[var(--ink-secondary)] truncate leading-normal">
              {isBn
                ? "মানচিত্রের দৃশ্যমান এলাকার রিপোর্ট"
                : "Reports in current map view"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isUpdatingBounds && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium text-[var(--ink-secondary)]">
                <Loader2
                  className="w-3 h-3 animate-spin text-[#1D4ED8] dark:text-blue-400"
                  strokeWidth={1.75}
                />
                <span className="hidden sm:inline">
                  {isBn ? "সিঙ্ক" : "Sync"}
                </span>
              </span>
            )}

            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[var(--ink-primary)] font-mono tabular-nums text-xs font-semibold">
              {filtered.length} {isBn ? "টি" : "reports"}
            </span>

            {onCollapse && (
              <button
                type="button"
                onClick={onCollapse}
                title={isBn ? "প্যানেল লুকান" : "Collapse threat drawer"}
                aria-label={isBn ? "প্যানেল লুকান" : "Collapse threat drawer"}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        {/* Feed Text Search Pill */}
        <div className="relative flex items-center">
          <Search
            className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn
                ? "এলাকা বা শিরোনাম খুঁজুন..."
                : "Filter feed by area or title..."
            }
            aria-label={isBn ? "ফিড ফিল্টার করুন" : "Filter feed"}
            className="w-full min-h-[36px] pl-8 pr-8 rounded-full bg-zinc-100 dark:bg-zinc-800/90 text-xs text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50 leading-normal"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 p-1 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              aria-label={isBn ? "খোঁজা মুছুন" : "Clear filter search"}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* High-Contrast Filter Pills */}
        <div
          role="tablist"
          aria-label={isBn ? "ফিড ফিল্টার ট্যাব" : "Feed filter tabs"}
          className="flex items-center gap-1.5"
        >
          {(
            [
              { id: "all", label: isBn ? "সকল" : "All" },
              { id: "critical", label: isBn ? "উচ্চ ঝুঁকি" : "Critical" },
              { id: "verified", label: isBn ? "প্রেস যাচাইকৃত" : "Verified" },
            ] as const
          ).map((tab) => {
            const isActive = feedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFeedTab(tab.id)}
                className={`flex-1 px-3 min-h-[34px] rounded-full text-xs font-semibold transition-colors cursor-pointer leading-normal ${
                  isActive
                    ? "bg-[#09090B] text-white dark:bg-zinc-50 dark:text-zinc-950"
                    : "bg-zinc-100 dark:bg-zinc-800 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Borderless Incident Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {isLoading && incidents.length === 0 ? (
          <div className="divide-y divide-[var(--hairline-map)]">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="px-4 py-3.5 space-y-2.5 animate-pulse">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-5 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-14 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
                <div className="h-3 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800/70" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center space-y-3 my-4">
            <div className="w-10 h-10 rounded-full bg-[var(--safety-critical-tint)] flex items-center justify-center mx-auto text-[var(--safety-critical-ink)]">
              <AlertCircle className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[var(--ink-primary)] leading-normal">
                {isBn
                  ? "নেটওয়ার্ক সংযোগ সতর্কতা"
                  : "Unable to load map incidents"}
              </h4>
              <p className="text-xs text-[var(--ink-secondary)] max-w-[240px] mx-auto leading-relaxed">
                {error}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (activeBounds) {
                  fetchIncidentsInBounds(activeBounds);
                }
              }}
              className="px-4 min-h-[36px] rounded-full bg-[#C81E1E] hover:bg-[#991B1B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Retry connection"}</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center space-y-3 my-4">
            <div className="w-10 h-10 rounded-full bg-[var(--safety-safe-tint)] flex items-center justify-center mx-auto text-[var(--safety-safe-ink)]">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--ink-primary)] leading-normal">
                {hasActiveFilters
                  ? isBn
                    ? "ফিল্টারে কোনো সক্রিয় বিপদ পাওয়া যায়নি"
                    : "No matching hazards"
                  : isBn
                    ? "এই এলাকায় কোনো বিপদ নেই"
                    : "No hazards in this area"}
              </p>
              <p className="text-xs text-[var(--ink-secondary)] max-w-[240px] mx-auto leading-relaxed">
                {hasActiveFilters
                  ? isBn
                    ? "ফিল্টার রিসেট করুন অথবা মানচিত্রটি সরিয়ে অন্যান্য এলাকা দেখুন।"
                    : "Reset filters or pan the map to inspect other districts."
                  : isBn
                    ? "তাৎক্ষণিক এলাকায় কোনো রিপোর্ট নেই। সারা দেশের ম্যাপ দেখতে জুম আউট করুন।"
                    : "No reports in your immediate view. Zoom out to scan all districts."}
              </p>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setFeedTab("all");
                }}
                className="px-4 min-h-[36px] rounded-full bg-[#09090B] text-white dark:bg-zinc-50 dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{isBn ? "ফিল্টার রিসেট করুন" : "Reset filters"}</span>
              </button>
            ) : (
              <div className="flex flex-col gap-2 items-center pt-1">
                <button
                  type="button"
                  onClick={() => flyTo({ lat: 23.685, lng: 90.3563 }, 7)}
                  className="px-4 min-h-[36px] rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[var(--ink-primary)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin
                    className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400"
                    strokeWidth={1.75}
                  />
                  <span>
                    {isBn ? "সারা দেশের ম্যাপ দেখুন" : "View all Bangladesh"}
                  </span>
                </button>
                <Link
                  href="/report"
                  className="px-4 min-h-[36px] rounded-full bg-[#C81E1E] hover:bg-[#991B1B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{isBn ? "নতুন রিপোর্ট করুন" : "Report hazard"}</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          filtered.map((item) => {
            const severityLabel =
              (t.severity as any)[item.severity.toLowerCase()] || item.severity;
            const categoryLabel =
              (t.categories as any)[item.category] ||
              (t.categories as any)[item.category.toLowerCase()] ||
              item.category;

            return (
              <IncidentFeedItem
                key={item.id}
                item={item}
                isBn={isBn}
                language={currentLang}
                isSelected={selectedIncidentId === item.id}
                isCommentOpen={activeCommentIncidentId === item.id}
                commentText={commentText}
                isSubmittingComment={isSubmittingComment}
                relativeTime={formatRelativeTime(item.timestamp, currentLang)}
                severityLabel={severityLabel}
                categoryLabel={categoryLabel}
                onSelect={handleFocusIncident}
                onVote={handleVote}
                onToggleComment={handleToggleComment}
                onCommentTextChange={setCommentText}
                onPostUpdate={handlePostUpdate}
              />
            );
          })
        )}
      </div>

      {/* Quiet Live Socket.IO & Coverage Footer */}
      <div className="py-2.5 px-4 border-t border-[var(--hairline-map)] text-[var(--ink-muted)] flex items-center justify-between shrink-0 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isSocketConnected ? "bg-[#047857]" : "bg-[#B45309]"
            }`}
          />
          <span>
            {isSocketConnected
              ? isBn
                ? "লাইভ সকেট যুক্ত"
                : "Live feed connected"
              : isBn
                ? "লাইভ ফিড সিঙ্কিং"
                : "Live feed synced"}
          </span>
        </span>
        <span className="font-mono tabular-nums text-[var(--ink-muted)]">
          64 {isBn ? "জেলা" : "Districts"}
        </span>
      </div>
    </aside>
  );
}
