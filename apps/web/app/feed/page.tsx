"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "@/components/layout/Navbar";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { useStatsStore } from "@/store/useStatsStore";
import { showToast } from "@/store/useToastStore";
import { getSocket } from "@/lib/socket";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import {
  SOCKET_EVENTS,
  getSocketReportId,
  type ReportVotedPayload,
  type ReportResolvedPayload,
  type ReportPurgedPayload,
  type ReportExpiredPayload,
  type ReportVerifiedPayload,
} from "@repo/shared";
import FeedHeader from "@/components/feed/FeedHeader";
import FeedFilters from "@/components/feed/FeedFilters";
import IncidentCard from "@/components/feed/IncidentCard";
import {
  FeedEmptyState,
  FeedErrorState,
  FeedLoadingState,
} from "@/components/feed/FeedStates";
import {
  checkTimeWindowOverlap,
  extractLocationName,
  isMinuteInWindow,
  type Incident,
  type IncidentComment,
  type SortOption,
  type TimeFilterMode,
  type UserTypeFilter,
} from "@/components/feed/feedTypes";

export default function FeedPage() {
  const { user, initAuth } = useAuthStore();
  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const currentLang = (language === "bn" ? "bn" : "en") as "en" | "bn";

  const fetchStats = useStatsStore((state) => state.fetchStats);
  const initStatsListener = useStatsStore((state) => state.initStatsListener);

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [userTypeFilter, setUserTypeFilter] = useState<UserTypeFilter>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [timeFilterMode, setTimeFilterMode] = useState<TimeFilterMode>("ALL");
  const [customStartTime, setCustomStartTime] = useState<string>("18:00");
  const [customEndTime, setCustomEndTime] = useState<string>("06:00");
  const [includeContinuous, setIncludeContinuous] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("NEWEST");
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

  const handleSelectCategory = (catId: string) => {
    setCategoryFilter(catId);
  };

  const applyTimePreset = (start: string, end: string, mode: TimeFilterMode) => {
    setCustomStartTime(start);
    setCustomEndTime(end);
    setTimeFilterMode(mode);
  };

  const hasActiveFilters =
    categoryFilter !== "ALL" ||
    userTypeFilter !== "ALL" ||
    severityFilter !== "ALL" ||
    timeFilterMode !== "ALL" ||
    searchQuery.trim().length > 0;

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (categoryFilter !== "ALL") count++;
    if (userTypeFilter !== "ALL") count++;
    if (severityFilter !== "ALL") count++;
    if (timeFilterMode !== "ALL") count++;
    if (searchQuery.trim().length > 0) count++;
    return count;
  }, [categoryFilter, userTypeFilter, severityFilter, timeFilterMode, searchQuery]);

  const handleResetFilters = () => {
    setCategoryFilter("ALL");
    setUserTypeFilter("ALL");
    setSeverityFilter("ALL");
    setTimeFilterMode("ALL");
    setCustomStartTime("18:00");
    setCustomEndTime("06:00");
    setIncludeContinuous(true);
    setSearchQuery("");
  };

  // Interaction States
  const [votingId, setVotingId] = useState<string | null>(null);
  const [expandedCommentsId, setExpandedCommentsId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, IncidentComment[]>>({});
  const [loadingCommentsId, setLoadingCommentsId] = useState<string | null>(null);
  const [commentInputText, setCommentInputText] = useState("");
  const [submittingCommentId, setSubmittingCommentId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch all reports within Bangladesh territorial boundary
  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let query = "/reports?minLat=20.0&maxLat=27.0&minLng=88.0&maxLng=93.0";
      if (categoryFilter !== "ALL") query += `&category=${categoryFilter}`;
      if (severityFilter !== "ALL") query += `&severity=${severityFilter}`;

      const data = await apiFetch<Incident[]>(query);
      setIncidents(data || []);
    } catch (err: any) {
      console.error("[FeedPage] Error fetching incidents:", err);
      setError(err.message || (isBn ? "তথ্য লোড করতে সমস্যা হয়েছে" : "Failed to load safety alerts."));
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, severityFilter, isBn]);

  useEffect(() => {
    initAuth();
    fetchStats();
    initStatsListener();
    fetchIncidents();
  }, [initAuth, fetchStats, initStatsListener, fetchIncidents]);

  // Real-time WebSocket subscriptions
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewReport = (
      newReport: Incident & { threatStatus?: string; locationPrecision?: string; expiresAt?: string | Date }
    ) => {
      if (newReport.status && newReport.status !== "ACTIVE") return;
      if (newReport.threatStatus && newReport.threatStatus !== "ACTIVE") return;
      if (newReport.locationPrecision === "AMBIGUOUS") return;
      if (newReport.expiresAt && new Date(newReport.expiresAt).getTime() <= Date.now()) return;
      setIncidents((prev) => {
        if (prev.some((i) => i.id === newReport.id)) return prev;
        return [newReport, ...prev];
      });
      fetchStats();
    };

    const handleReportEnriched = (
      enriched: Incident & { threatStatus?: string; locationPrecision?: string; expiresAt?: string | Date }
    ) => {
      const isInactive =
        enriched.status === "RESOLVED" ||
        enriched.status === "PURGED" ||
        (enriched.threatStatus && enriched.threatStatus !== "ACTIVE") ||
        enriched.locationPrecision === "AMBIGUOUS" ||
        (enriched.expiresAt && new Date(enriched.expiresAt).getTime() <= Date.now());

      setIncidents((prev) => {
        if (isInactive) {
          return prev.filter((item) => item.id !== enriched.id);
        }
        if (prev.some((item) => item.id === enriched.id)) {
          return prev.map((item) => (item.id === enriched.id ? { ...item, ...enriched } : item));
        }
        return [enriched, ...prev];
      });
      fetchStats();
    };

    const handleReportVoted = (data: ReportVotedPayload) => {
      const targetId = getSocketReportId(data);
      if (!targetId) return;
      setIncidents((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? {
                ...item,
                upvotes: data.upvotes,
                downvotes: data.downvotes,
                status: data.status || item.status,
              }
            : item
        )
      );
    };

    const handleReportResolved = (data: ReportResolvedPayload) => {
      const targetId = getSocketReportId(data);
      if (!targetId) return;
      setIncidents((prev) => prev.filter((item) => item.id !== targetId));
      fetchStats();
    };

    const handleReportPurged = (data: ReportPurgedPayload) => {
      const targetId = getSocketReportId(data);
      if (!targetId) return;
      setIncidents((prev) => prev.filter((item) => item.id !== targetId));
      fetchStats();
    };

    const handleReportExpired = (data: ReportExpiredPayload) => {
      if (!data.reportIds?.length) return;
      setIncidents((prev) => prev.filter((item) => !data.reportIds.includes(item.id)));
      fetchStats();
    };

    const handleReportVerified = (data: ReportVerifiedPayload) => {
      const targetId = getSocketReportId(data);
      if (!targetId) return;
      const pressTag = `[Verified by Press: ${data.verifiedBy}]`;
      setIncidents((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item;
          const currentDesc = item.description || "";
          const nextDesc = currentDesc.includes(pressTag)
            ? currentDesc
            : currentDesc
              ? `${currentDesc}\n\n${pressTag}`
              : pressTag;
          return {
            ...item,
            sourceName: data.verifiedBy,
            sourceUrl: data.sourceUrl ?? item.sourceUrl,
            description: nextDesc,
          };
        })
      );
    };

    socket.on(SOCKET_EVENTS.NEW_REPORT, handleNewReport);
    socket.on(SOCKET_EVENTS.REPORT_ENRICHED, handleReportEnriched);
    socket.on(SOCKET_EVENTS.REPORT_VOTED, handleReportVoted);
    socket.on(SOCKET_EVENTS.REPORT_RESOLVED, handleReportResolved);
    socket.on(SOCKET_EVENTS.REPORT_PURGED, handleReportPurged);
    socket.on(SOCKET_EVENTS.REPORT_EXPIRED, handleReportExpired);
    socket.on(SOCKET_EVENTS.REPORT_VERIFIED, handleReportVerified);

    return () => {
      socket.off(SOCKET_EVENTS.NEW_REPORT, handleNewReport);
      socket.off(SOCKET_EVENTS.REPORT_ENRICHED, handleReportEnriched);
      socket.off(SOCKET_EVENTS.REPORT_VOTED, handleReportVoted);
      socket.off(SOCKET_EVENTS.REPORT_RESOLVED, handleReportResolved);
      socket.off(SOCKET_EVENTS.REPORT_PURGED, handleReportPurged);
      socket.off(SOCKET_EVENTS.REPORT_EXPIRED, handleReportExpired);
      socket.off(SOCKET_EVENTS.REPORT_VERIFIED, handleReportVerified);
    };
  }, [fetchStats]);

  // Community Voting
  const handleVote = async (reportId: string, voteType: 1 | -1) => {
    if (votingId) return;
    setVotingId(reportId);

    const targetItem = incidents.find((item) => item.id === reportId);
    const previousCounts = targetItem
      ? { upvotes: targetItem.upvotes, downvotes: targetItem.downvotes }
      : null;

    setIncidents((prev) =>
      prev.map((item) => {
        if (item.id === reportId) {
          return {
            ...item,
            upvotes: voteType === 1 ? item.upvotes + 1 : item.upvotes,
            downvotes: voteType === -1 ? item.downvotes + 1 : item.downvotes,
          };
        }
        return item;
      })
    );

    try {
      const updated = await apiFetch<any>(`/reports/${reportId}/vote`, {
        method: "POST",
        body: JSON.stringify({ voteType }),
      });

      if (updated?.status === "PURGED") {
        setIncidents((prev) => prev.filter((item) => item.id !== reportId));
      } else if (updated && typeof updated.upvotes === "number") {
        setIncidents((prev) =>
          prev.map((item) =>
            item.id === reportId
              ? { ...item, upvotes: updated.upvotes, downvotes: updated.downvotes }
              : item
          )
        );
      }
    } catch (err: any) {
      if (previousCounts) {
        setIncidents((prev) =>
          prev.map((item) =>
            item.id === reportId
              ? {
                  ...item,
                  upvotes: previousCounts.upvotes,
                  downvotes: previousCounts.downvotes,
                }
              : item
          )
        );
      }
      showToast(err.message || (isBn ? "ভোট সম্পন্ন করা যায়নি" : "Failed to record vote."), "error");
      fetchIncidents();
    } finally {
      setVotingId(null);
    }
  };

  // Fetch comments / updates for an incident
  const toggleComments = async (reportId: string) => {
    if (expandedCommentsId === reportId) {
      setExpandedCommentsId(null);
      return;
    }

    setExpandedCommentsId(reportId);
    if (!commentsMap[reportId]) {
      setLoadingCommentsId(reportId);
      try {
        const data = await apiFetch<IncidentComment[]>(`/reports/${reportId}/updates`);
        setCommentsMap((prev) => ({ ...prev, [reportId]: data || [] }));
      } catch (err) {
        console.warn("[FeedPage] Failed to fetch updates:", err);
      } finally {
        setLoadingCommentsId(null);
      }
    }
  };

  // Post a context update
  const handlePostComment = async (reportId: string) => {
    if (!commentInputText.trim() || submittingCommentId) return;
    setSubmittingCommentId(reportId);

    try {
      const newComment = await apiFetch<IncidentComment>(`/reports/${reportId}/updates`, {
        method: "POST",
        body: JSON.stringify({ content: commentInputText.trim() }),
      });

      setCommentsMap((prev) => ({
        ...prev,
        [reportId]: [newComment, ...(prev[reportId] || [])],
      }));
      setCommentInputText("");
    } catch (err: any) {
      showToast(err.message || (isBn ? "আপডেট পোস্ট করা যায়নি" : "Failed to submit update."), "error");
    } finally {
      setSubmittingCommentId(null);
    }
  };

  const handleShare = (incident: Incident) => {
    const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/reports/${incident.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedId(incident.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Filtered and Sorted Incidents
  const filteredIncidents = useMemo(() => {
    let result = incidents.filter((item) => {
      if (userTypeFilter === "PRESS") {
        if (!item.sourceUrl && !item.sourceName) return false;
      } else if (userTypeFilter === "CITIZEN") {
        if (item.sourceUrl || item.sourceName) return false;
      } else if (userTypeFilter === "VERIFIED_RESPONDER") {
        const isResponder =
          item.isGpsVerified ||
          (item as any).verificationStage === "COMMUNITY_CONFIRMED" ||
          (item as any).verificationStage === "ADMIN_VERIFIED";
        if (!isResponder) return false;
      } else if (userTypeFilter === "MY_REPORTS") {
        const currentUserId = user?.id;
        const currentAnonId = (user as any)?.anonymousId;
        if (!currentUserId && !currentAnonId) return false;
        const isOwner =
          (currentUserId && (item as any).userId === currentUserId) ||
          (currentAnonId && (item as any).anonymousId === currentAnonId);
        if (!isOwner) return false;
      }

      if (timeFilterMode !== "ALL") {
        const filterStart = customStartTime;
        const filterEnd = customEndTime;

        if (item.activeTimeStart && item.activeTimeEnd) {
          if (!checkTimeWindowOverlap(item.activeTimeStart, item.activeTimeEnd, filterStart, filterEnd)) {
            return false;
          }
        } else if (item.isNightReport) {
          if (!checkTimeWindowOverlap("18:00", "06:00", filterStart, filterEnd)) {
            return false;
          }
        } else if (!includeContinuous) {
          if (item.createdAt) {
            const d = new Date(item.createdAt);
            const bstMinutes = ((d.getUTCHours() + 6) % 24) * 60 + d.getUTCMinutes();
            if (!isMinuteInWindow(bstMinutes, filterStart, filterEnd)) {
              return false;
            }
          } else {
            return false;
          }
        }
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchesCategory = item.category.toLowerCase().includes(q);
      const matchesDescription = item.description && item.description.toLowerCase().includes(q);
      const matchesSource = item.sourceName && item.sourceName.toLowerCase().includes(q);
      const matchesLocation = extractLocationName(item).toLowerCase().includes(q);
      return matchesCategory || matchesDescription || matchesSource || matchesLocation;
    });

    if (sortBy === "NEWEST") {
      result = result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "MOST_UPVOTED") {
      result = result.sort((a, b) => b.upvotes - a.upvotes);
    } else if (sortBy === "SEVERITY_HIGH") {
      const score = (s: string) => (s === "HIGH" ? 3 : s === "MEDIUM" ? 2 : 1);
      result = result.sort((a, b) => score(b.severity) - score(a.severity));
    }

    return result;
  }, [
    incidents,
    userTypeFilter,
    user,
    searchQuery,
    sortBy,
    timeFilterMode,
    customStartTime,
    customEndTime,
    includeContinuous,
  ]);

  // Derived Telemetry Counts
  const activeCount = incidents.length;
  const criticalCount = useMemo(
    () => incidents.filter((i) => i.severity === "HIGH").length,
    [incidents]
  );
  const nightCount = useMemo(
    () => incidents.filter((i) => i.isNightReport).length,
    [incidents]
  );
  const totalVotes = useMemo(
    () => incidents.reduce((sum, i) => sum + i.upvotes, 0),
    [incidents]
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div
        data-lang={isBn ? "bn" : "en"}
        className="min-h-screen flex flex-col bg-[var(--bg-page-stone)] text-[var(--ink-primary)] font-sans overflow-x-hidden w-full"
      >
        <Navbar totalIncidents={activeCount} showFilters={false} />

        <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <FeedHeader
            isBn={isBn}
            isLoading={isLoading}
            activeCount={activeCount}
            criticalCount={criticalCount}
            nightCount={nightCount}
            totalVotes={totalVotes}
            onRefresh={fetchIncidents}
          />

          <FeedFilters
            isBn={isBn}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            categoryFilter={categoryFilter}
            onSelectCategory={handleSelectCategory}
            userTypeFilter={userTypeFilter}
            onUserTypeChange={setUserTypeFilter}
            severityFilter={severityFilter}
            onSeverityChange={setSeverityFilter}
            timeFilterMode={timeFilterMode}
            onTimeFilterModeChange={setTimeFilterMode}
            customStartTime={customStartTime}
            onCustomStartTimeChange={setCustomStartTime}
            customEndTime={customEndTime}
            onCustomEndTimeChange={setCustomEndTime}
            includeContinuous={includeContinuous}
            onIncludeContinuousChange={setIncludeContinuous}
            onApplyTimePreset={applyTimePreset}
            isFilterMenuOpen={isFilterMenuOpen}
            onToggleFilterMenu={() => setIsFilterMenuOpen((prev) => !prev)}
            onCloseFilterMenu={() => setIsFilterMenuOpen(false)}
            hasActiveFilters={hasActiveFilters}
            activeFiltersCount={activeFiltersCount}
            onResetFilters={handleResetFilters}
            matchingCount={filteredIncidents.length}
            isAuthenticatedUser={Boolean(user)}
          />

          {isLoading ? (
            <FeedLoadingState />
          ) : error ? (
            <FeedErrorState isBn={isBn} error={error} onRetry={fetchIncidents} />
          ) : filteredIncidents.length === 0 ? (
            <FeedEmptyState isBn={isBn} onResetFilters={handleResetFilters} />
          ) : (
            <section
              aria-label={isBn ? "বিপদ সংকেতের তালিকা" : "Incident stream"}
              className="bg-white rounded-2xl ring-1 ring-black/[0.06] divide-y divide-[var(--hairline)] overflow-hidden"
            >
              {filteredIncidents.map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  isBn={isBn}
                  language={currentLang}
                  isVoting={votingId === incident.id}
                  isCopied={copiedId === incident.id}
                  isCommentsOpen={expandedCommentsId === incident.id}
                  comments={commentsMap[incident.id] || []}
                  isLoadingComments={loadingCommentsId === incident.id}
                  commentInputText={commentInputText}
                  isSubmittingComment={submittingCommentId === incident.id}
                  onVote={handleVote}
                  onToggleComments={toggleComments}
                  onShare={handleShare}
                  onCommentInputChange={setCommentInputText}
                  onPostComment={handlePostComment}
                />
              ))}
            </section>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
