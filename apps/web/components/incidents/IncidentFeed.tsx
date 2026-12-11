"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Empty, Segmented, Skeleton, Tag } from "antd";
import { AlertCircle, Loader2, MapPin, PlusCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { DangerIncident } from "@repo/shared";
import { useIncidentStore } from "@/store/useIncidentStore";
import { useMapStore } from "@/store/useMapStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useFilterStore } from "@/store/useFilterStore";
import { showToast } from "@/store/useToastStore";
import { getTranslation } from "@/lib/translations";
import { isIncidentCategoryMatch } from "@/lib/filterUtils";
import IncidentFeedItem from "./IncidentFeedItem";

function formatRelativeTime(dateString: string, lang: "en" | "bn"): string {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffMin < 1) return lang === "bn" ? "এইমাত্র" : "Just now";
    if (diffMin < 60) return lang === "bn" ? `${diffMin} মিনিট আগে` : `${diffMin}m ago`;
    if (diffHour < 24) return lang === "bn" ? `${diffHour} ঘণ্টা আগে` : `${diffHour}h ago`;
    const days = Math.floor(diffHour / 24);
    return lang === "bn" ? `${days} দিন আগে` : `${days}d ago`;
  } catch {
    return lang === "bn" ? "সাম্প্রতিক" : "Recent";
  }
}

export default function IncidentFeed({ onIncidentSelect }: { onIncidentSelect?: () => void }) {
  const { language } = useLanguageStore();
  const incidents = useIncidentStore((state) => state.incidents);
  const isLoading = useIncidentStore((state) => state.isLoading);
  const isUpdatingBounds = useIncidentStore((state) => state.isUpdatingBounds);
  const error = useIncidentStore((state) => state.error);
  const activeBounds = useIncidentStore((state) => state.activeBounds);
  const fetchIncidentsInBounds = useIncidentStore((state) => state.fetchIncidentsInBounds);
  const voteIncident = useIncidentStore((state) => state.voteIncident);
  const addContextUpdate = useIncidentStore((state) => state.addContextUpdate);
  const { selectedSeverity, selectedCategories, searchQuery, resetFilters } = useFilterStore();
  const flyTo = useMapStore((state) => state.flyTo);
  const t = getTranslation(language);
  const isBn = language === "bn";
  const currentLang = (language === "bn" ? "bn" : "en") as "en" | "bn";

  const [activeCommentIncidentId, setActiveCommentIncidentId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [feedTab, setFeedTab] = useState<"all" | "critical" | "verified">("all");

  const filtered = useMemo(() => {
    return incidents
      .filter((item) => {
        if (item.threatStatus && item.threatStatus !== "ACTIVE") return false;

        if (feedTab === "critical") {
          const isCrit =
            item.severity.toUpperCase() === "HIGH" || item.severity.toLowerCase() === "critical";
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
            (item.locationNameBn && item.locationNameBn.toLowerCase().includes(q));
          if (!matchesTitle && !matchesLoc) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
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
    voteIncident(incidentId, voteType).catch((err) => showToast(err.message, "error"));
  };

  const handleToggleComment = (incidentId: string) => {
    setActiveCommentIncidentId((prev) => (prev === incidentId ? null : incidentId));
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
    <aside className="w-full bg-white text-[#0F172A] flex flex-col h-full min-h-0 select-text border-r border-[#E2E8F0]">
      {/* Feed Header */}
      <div className="p-3.5 border-b border-[#E2E8F0] bg-white shrink-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-semibold text-sm text-[#0F172A] leading-tight truncate">
              {isBn ? "সরাসরি বিপদ সংকেত" : "Live Threat Feed"}
            </h2>
            <p className="text-xs text-[#475569] truncate">
              {isBn ? "মানচিত্রের দৃশ্যমান এলাকার রিপোর্ট" : "Reports in current map view"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isUpdatingBounds && (
              <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#F8FAFC] !border-[#E2E8F0] !text-[#334155]">
                <Loader2 className="w-3 h-3 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
                <span className="hidden sm:inline text-xs">
                  {isBn ? "সিঙ্ক হচ্ছে" : "Syncing"}
                </span>
              </Tag>
            )}
            <Tag
              className="!m-0 !bg-[#F1F5F9] !border-[#E2E8F0] !text-[#0F172A] !font-semibold tabular-nums"
              style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
            >
              {filtered.length} {isBn ? "টি" : "reports"}
            </Tag>
          </div>
        </div>

        {/* Quick 3-Tab Filter (fits cleanly in 360px sidebar & 390px drawer) */}
        <Segmented
          block
          value={feedTab}
          onChange={(val) => setFeedTab(val as "all" | "critical" | "verified")}
          options={[
            {
              value: "all",
              label: <span className="text-xs font-medium">{isBn ? "সকল" : "All"}</span>,
            },
            {
              value: "critical",
              label: <span className="text-xs font-medium">{isBn ? "উচ্চ ঝুঁকি" : "Critical"}</span>,
            },
            {
              value: "verified",
              label: <span className="text-xs font-medium">{isBn ? "যাচাইকৃত" : "Verified"}</span>,
            },
          ]}
        />
      </div>

      {/* Scrollable Incident Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5 bg-[#F6F7F9]">
        {isLoading && incidents.length === 0 ? (
          <div className="space-y-2.5 py-0.5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-3.5 rounded-xl border border-[#E2E8F0] bg-white space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Skeleton.Button active size="small" style={{ width: 96, height: 22 }} />
                  <Skeleton.Input active size="small" style={{ width: 64, height: 18 }} />
                </div>
                <Skeleton active title={{ width: "75%" }} paragraph={{ rows: 2, width: ["95%", "55%"] }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-5 rounded-xl bg-white border border-[#FECACA] text-center space-y-3 my-1">
            <div className="w-9 h-9 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto text-[#B91C1C]">
              <AlertCircle className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[#0F172A]">
                {isBn ? "নেটওয়ার্ক সংযোগ সতর্কতা" : "Unable to load map incidents"}
              </h4>
              <p className="text-xs text-[#334155] max-w-[240px] mx-auto leading-relaxed">
                {error}
              </p>
            </div>
            <Button
              type="primary"
              size="small"
              onClick={() => {
                if (activeBounds) {
                  fetchIncidentsInBounds(activeBounds);
                }
              }}
              icon={<RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />}
            >
              {isBn ? "পুনরায় চেষ্টা করুন" : "Retry connection"}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center bg-white rounded-xl border border-[#E2E8F0] my-1">
            <Empty
              image={
                <div className="w-10 h-10 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center mx-auto text-[#065F46]">
                  <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
                </div>
              }
              imageStyle={{ height: 44 }}
              description={
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {hasActiveFilters
                      ? isBn
                        ? "ফিল্টারে কোনো সক্রিয় বিপদ পাওয়া যায়নি"
                        : "No matching hazards"
                      : isBn
                        ? "এই এলাকায় কোনো বিপদ নেই"
                        : "No hazards in this area"}
                  </p>
                  <p className="text-xs text-[#475569] max-w-[240px] mx-auto leading-relaxed">
                    {hasActiveFilters
                      ? isBn
                        ? "ফিল্টার রিসেট করুন অথবা মানচিত্রটি সরিয়ে অন্যান্য এলাকা দেখুন।"
                        : "Reset filters or pan the map to inspect other districts."
                      : isBn
                        ? "তাৎক্ষণিক এলাকায় কোনো রিপোর্ট নেই। সারা দেশের ম্যাপ দেখতে জুম আউট করুন।"
                        : "No reports in your immediate view. Zoom out to scan all districts."}
                  </p>
                </div>
              }
            >
              {hasActiveFilters ? (
                <Button
                  onClick={() => {
                    resetFilters();
                    setFeedTab("all");
                  }}
                  icon={<RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />}
                >
                  {isBn ? "ফিল্টার রিসেট করুন" : "Reset filters"}
                </Button>
              ) : (
                <div className="flex flex-col gap-2 items-center">
                  <Button
                    onClick={() => flyTo({ lat: 23.685, lng: 90.3563 }, 7)}
                    icon={<MapPin className="w-3.5 h-3.5 text-[#1D4ED8]" strokeWidth={1.5} />}
                  >
                    {isBn ? "সারা দেশের ম্যাপ দেখুন" : "View all Bangladesh"}
                  </Button>
                  <Link href="/report">
                    <Button
                      type="primary"
                      icon={<PlusCircle className="w-3.5 h-3.5" strokeWidth={1.5} />}
                    >
                      {isBn ? "নতুন রিপোর্ট করুন" : "Report hazard"}
                    </Button>
                  </Link>
                </div>
              )}
            </Empty>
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

      {/* Feed Status Footer */}
      <div className="py-2 px-3.5 bg-white border-t border-[#E2E8F0] text-[#475569] flex items-center justify-between shrink-0 text-xs">
        <span className="font-medium text-[#334155]">
          {isBn ? "লাইভ বিপদ প্রবাহ" : "Live Threat Feed"}
        </span>
        <span
          className="tabular-nums text-[#475569]"
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          64 {isBn ? "জেলা" : "Districts"}
        </span>
      </div>
    </aside>
  );
}
