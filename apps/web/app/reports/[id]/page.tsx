"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useIncidentStore } from "@/store/useIncidentStore";
import { useLanguageStore } from "@/store/useLanguageStore";
import { getSocket } from "@/lib/socket";
import { getSafeZonePresentation } from "@/lib/safeZoneMeta";
import {
  SOCKET_EVENTS,
  getSocketReportId,
  ReportCategory,
  type NewReportUpdatePayload,
  type ReportVotedPayload,
  type ReportPurgedPayload,
  type ReportResolvedPayload,
  type ReportExpiredPayload,
  type ReportVerifiedPayload,
} from "@repo/shared";
import DynamicIncidentMiniMap from "@/components/map/DynamicIncidentMiniMap";
import { getCategoryVisual } from "@/lib/incidentCategoryVisuals";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Separator } from "@/components/shadcn/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import {
  ArrowLeft,
  Clock,
  MapPin,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  AlertTriangle,
  Send,
  CheckCircle2,
  Trash2,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  Image as ImageIcon,
  Share2,
  ShieldAlert,
  Pill,
  Moon,
  Copy,
  Check,
  Building2,
  Hospital,
  Compass,
  Radio,
  FileCheck2,
  HeartPulse,
} from "lucide-react";

interface ReportUpdate {
  id: string;
  reportId: string;
  content: string;
  createdAt: string;
  author?: {
    isVerified: boolean;
    role: string;
    alias: string;
  };
  user?: {
    role: string;
    trustScore: number;
  };
}

interface ReportDetails {
  id: string;
  isOwner?: boolean;
  category: ReportCategory;
  severity: "LOW" | "MEDIUM" | "HIGH";
  isNightReport?: boolean;
  isGpsVerified?: boolean;
  latitude: number;
  longitude: number;
  fuzzedRadiusMeters?: number;
  description?: string | null;
  status: "ACTIVE" | "RESOLVED" | "PURGED" | "EXPIRED";
  upvotes: number;
  downvotes: number;
  expiresAt: string;
  createdAt: string;
  sourceUrl?: string | null;
  sourceName?: string | null;
  authorVerified?: boolean;
  authorRole?: string;
  updates?: ReportUpdate[];
  media?: Array<{
    id: string;
    blurredUrl?: string;
    originalUrl?: string;
    isBlurred?: boolean;
    createdAt?: string;
  }>;
}

function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export default function ReportDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const reportId = params?.id as string;
  const user = useAuthStore((state) => state.user);
  const initAuth = useAuthStore((state) => state.initAuth);
  const { language } = useLanguageStore();
  const isBn = language === "bn";
  const safeZones = useIncidentStore((state) => state.safeZones);
  const fetchSafeZones = useIncidentStore((state) => state.fetchSafeZones);

  const [report, setReport] = useState<ReportDetails | null>(null);
  const [updates, setUpdates] = useState<ReportUpdate[]>([]);
  const [newUpdateContent, setNewUpdateContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingUpdate, setIsSubmittingUpdate] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [purgeReason, setPurgeReason] = useState("");
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [userVoteType, setUserVoteType] = useState<1 | -1 | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3500);
    },
    []
  );

  useEffect(() => {
    initAuth();
    fetchSafeZones();
  }, [initAuth, fetchSafeZones]);

  const loadData = useCallback(async () => {
    if (!reportId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [repData, upData] = await Promise.all([
        apiFetch<ReportDetails>(`/reports/${reportId}`),
        apiFetch<ReportUpdate[]>(`/reports/${reportId}/updates`).catch(() => []),
      ]);
      setReport(repData);
      setUpdates(upData || []);
    } catch (err: any) {
      setError(err.message || "Failed to load incident details");
    } finally {
      setIsLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    loadData();

    const socket = getSocket();
    if (socket) {
      const handleNewUpdate = (payload: NewReportUpdatePayload<ReportUpdate>) => {
        if (getSocketReportId(payload) === reportId) {
          setUpdates((prev) => {
            if (prev.some((u) => u.id === payload.update.id)) return prev;
            return [payload.update, ...prev];
          });
          showToast(
            language === "en"
              ? "New live context update posted!"
              : "নতুন তথ্য আপডেট যুক্ত হয়েছে!",
            "info"
          );
        }
      };

      const handleVote = (payload: ReportVotedPayload) => {
        if (getSocketReportId(payload) === reportId) {
          setReport((prev) =>
            prev
              ? {
                  ...prev,
                  upvotes: payload.upvotes,
                  downvotes: payload.downvotes,
                  status:
                    (payload.status as ReportDetails["status"]) || prev.status,
                }
              : null
          );
        }
      };

      const handlePurged = (payload: ReportPurgedPayload) => {
        if (getSocketReportId(payload) === reportId) {
          setReport((prev) => (prev ? { ...prev, status: "PURGED" } : null));
          setIsResolveModalOpen(false);
          setIsPurgeModalOpen(false);
          showToast(
            language === "en"
              ? "This report has been purged by administrators."
              : "এই রিপোর্টটি অ্যাডমিন কর্তৃক বাতিল করা হয়েছে।",
            "error"
          );
        }
      };

      const handleResolved = (payload: ReportResolvedPayload) => {
        if (getSocketReportId(payload) === reportId) {
          setReport((prev) =>
            prev
              ? {
                  ...prev,
                  status:
                    (payload.status as ReportDetails["status"]) || "RESOLVED",
                }
              : null
          );
          setIsResolveModalOpen(false);
          showToast(
            language === "en"
              ? "Incident has been marked as RESOLVED."
              : "ঘটনাটি সমাধানকৃত হিসেবে চিহ্নিত হয়েছে।",
            "success"
          );
        }
      };

      const handleExpired = (payload: ReportExpiredPayload) => {
        if (payload.reportIds?.includes(reportId)) {
          setReport((prev) => (prev ? { ...prev, status: "EXPIRED" } : null));
          setIsResolveModalOpen(false);
          setIsPurgeModalOpen(false);
          showToast(
            language === "en"
              ? "This incident alert has expired."
              : "এই সতর্কতাটির সময়সীমা শেষ হয়েছে।",
            "info"
          );
        }
      };

      const handleVerified = (payload: ReportVerifiedPayload) => {
        if (getSocketReportId(payload) === reportId) {
          const pressTag = `[Verified by Press: ${payload.verifiedBy}]`;
          setReport((prev) => {
            if (!prev) return null;
            const currentDesc = prev.description || "";
            const nextDesc = currentDesc.includes(pressTag)
              ? currentDesc
              : currentDesc
                ? `${currentDesc}\n\n${pressTag}`
                : pressTag;
            return {
              ...prev,
              sourceName: payload.verifiedBy,
              sourceUrl: payload.sourceUrl ?? prev.sourceUrl,
              description: nextDesc,
            };
          });
          showToast(
            language === "en"
              ? `Cross-verified by press: ${payload.verifiedBy}`
              : `সংবাদমাধ্যম দ্বারা যাচাইকৃত: ${payload.verifiedBy}`,
            "success"
          );
        }
      };

      socket.on(SOCKET_EVENTS.NEW_REPORT_UPDATE, handleNewUpdate);
      socket.on(SOCKET_EVENTS.REPORT_VOTED, handleVote);
      socket.on(SOCKET_EVENTS.REPORT_PURGED, handlePurged);
      socket.on(SOCKET_EVENTS.REPORT_RESOLVED, handleResolved);
      socket.on(SOCKET_EVENTS.REPORT_EXPIRED, handleExpired);
      socket.on(SOCKET_EVENTS.REPORT_VERIFIED, handleVerified);

      return () => {
        socket.off(SOCKET_EVENTS.NEW_REPORT_UPDATE, handleNewUpdate);
        socket.off(SOCKET_EVENTS.REPORT_VOTED, handleVote);
        socket.off(SOCKET_EVENTS.REPORT_PURGED, handlePurged);
        socket.off(SOCKET_EVENTS.REPORT_RESOLVED, handleResolved);
        socket.off(SOCKET_EVENTS.REPORT_EXPIRED, handleExpired);
        socket.off(SOCKET_EVENTS.REPORT_VERIFIED, handleVerified);
      };
    }
  }, [reportId, loadData, language, showToast]);

  // Re-sync ownership flag once auth completes if the initial lookup ran before cookies were ready
  useEffect(() => {
    if (!reportId || !user?.id) return;
    let cancelled = false;
    apiFetch<ReportDetails>(`/reports/${reportId}`)
      .then((fresh) => {
        if (!cancelled && fresh) {
          setReport((prev) =>
            prev ? { ...prev, isOwner: fresh.isOwner } : fresh
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [reportId, user?.id]);

  const handleVote = async (voteType: 1 | -1) => {
    if (!report) return;

    if (report.isOwner) {
      showToast(
        language === "en"
          ? "You cannot vote on your own incident report."
          : "নিজের রিপোর্টে ভোট দেওয়া যাবে না।",
        "error"
      );
      return;
    }

    if (hasVoted) {
      showToast(
        language === "en"
          ? "You have already voted on this incident."
          : "আপনি ইতিমধ্যে এই রিপোর্টে ভোট দিয়েছেন।",
        "info"
      );
      return;
    }

    const previous = { ...report };
    setHasVoted(true);
    setUserVoteType(voteType);
    setReport((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        upvotes: voteType === 1 ? prev.upvotes + 1 : prev.upvotes,
        downvotes: voteType === -1 ? prev.downvotes + 1 : prev.downvotes,
      };
    });

    try {
      const updated = await apiFetch<any>(`/reports/${reportId}/vote`, {
        method: "POST",
        body: JSON.stringify({ voteType }),
      });
      setReport((prev) =>
        prev
          ? {
              ...prev,
              upvotes: updated.upvotes,
              downvotes: updated.downvotes,
            }
          : null
      );
      showToast(
        voteType === 1
          ? language === "en"
            ? "Thank you! Upvoted as verified & genuine."
            : "ধন্যবাদ! রিপোর্টটি সত্য বলে নিশ্চিত করা হয়েছে।"
          : language === "en"
            ? "Flagged as false or inaccurate."
            : "রিপোর্টটি ভুল বা ভুয়া হিসেবে চিহ্নিত করা হয়েছে।",
        "success"
      );
    } catch (err: any) {
      setReport(previous);
      setHasVoted(false);
      setUserVoteType(null);
      showToast(err.message || "Could not register community vote.", "error");
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newUpdateContent.trim();
    if (!content || content.length < 2) {
      showToast(
        language === "en"
          ? "Update must be at least 2 characters long."
          : "আপডেট কমপক্ষে ২ অক্ষরের হতে হবে।",
        "error"
      );
      return;
    }

    setIsSubmittingUpdate(true);
    try {
      const created = await apiFetch<ReportUpdate>(
        `/reports/${reportId}/updates`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        }
      );
      setUpdates((prev) =>
        prev.some((u) => u.id === created.id) ? prev : [created, ...prev]
      );
      setNewUpdateContent("");
      showToast(
        language === "en"
          ? "Live context update broadcasted successfully!"
          : "নতুন আপডেট সফলভাবে সম্প্রচারিত হয়েছে!",
        "success"
      );
    } catch (err: any) {
      showToast(err.message || "Failed to post context update", "error");
    } finally {
      setIsSubmittingUpdate(false);
    }
  };

  const handleResolve = async () => {
    setIsResolving(true);
    try {
      const updated = await apiFetch<ReportDetails>(
        `/reports/${reportId}/resolve`,
        {
          method: "PATCH",
        }
      );
      setReport((prev) =>
        prev
          ? {
              ...prev,
              status: updated.status,
              isOwner: updated.isOwner ?? prev.isOwner,
            }
          : updated
      );
      setIsResolveModalOpen(false);
      showToast(
        language === "en"
          ? "Incident marked as RESOLVED & CLEARED."
          : "ঘটনাটি সমাধান ও নিরাপদ হিসেবে চিহ্নিত হয়েছে।",
        "success"
      );
    } catch (err: any) {
      showToast(err.message || "Failed to resolve incident", "error");
    } finally {
      setIsResolving(false);
    }
  };

  const handlePurge = async () => {
    if (!purgeReason.trim() || purgeReason.trim().length < 3) {
      showToast(
        language === "en"
          ? "Please provide a valid moderation reason (min 3 chars)."
          : "যথাযথ কারণ উল্লেখ করুন।",
        "error"
      );
      return;
    }

    setIsPurging(true);
    try {
      await apiFetch(`/admin/reports/${reportId}/purge`, {
        method: "POST",
        body: JSON.stringify({ reason: purgeReason.trim() }),
      });
      setIsPurgeModalOpen(false);
      showToast(
        language === "en"
          ? "Report purged by administrator."
          : "অ্যাডমিন কর্তৃক রিপোর্টটি মুছে ফেলা হয়েছে।",
        "success"
      );
      setTimeout(() => router.push("/feed"), 1200);
    } catch (err: any) {
      showToast(err.message || "Failed to purge report", "error");
    } finally {
      setIsPurging(false);
    }
  };

  const copyToClipboard = (text: string, type: "id" | "link") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === "id") {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
        showToast(
          language === "en"
            ? "Incident UUID copied to clipboard"
            : "ঘটনার আইডি কপি করা হয়েছে",
          "info"
        );
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
        showToast(
          language === "en"
            ? "Incident War Room link copied to clipboard!"
            : "ঘটনার লিঙ্ক কপি করা হয়েছে!",
          "info"
        );
      }
    }
  };

  const appendQuickTag = (tag: string) => {
    setNewUpdateContent((prev) => (prev ? `${prev.trim()} • ${tag}` : tag));
  };

  const nearbySafeHavens = useMemo(() => {
    if (!report || !safeZones || safeZones.length === 0) return [];
    return safeZones
      .map((zone) => ({
        ...zone,
        distanceMeters: calculateDistanceMeters(
          report.latitude,
          report.longitude,
          zone.latitude,
          zone.longitude
        ),
      }))
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 3);
  }, [report, safeZones]);

  const categoryMeta = useMemo(() => {
    const visual = getCategoryVisual(report?.category);
    return {
      icon: visual.icon,
      labelEn: visual.labelEn,
      labelBn: visual.labelBn,
      colorClass: visual.badgeClass,
      descriptionEn: visual.descriptionEn,
      descriptionBn: visual.descriptionBn,
    };
  }, [report?.category]);

  const isAuthor = Boolean(report?.isOwner);
  const isAdmin = user?.role === "ADMIN";
  const isVerifiedResponder = user?.role === "VERIFIED_RESPONDER";
  const canResolve = Boolean(
    (isAuthor || isAdmin || isVerifiedResponder) && report?.status === "ACTIVE"
  );

  const totalVotes = (report?.upvotes || 0) + (report?.downvotes || 0);
  const trustPercentage =
    totalVotes > 0
      ? Math.round(((report?.upvotes || 0) / totalVotes) * 100)
      : 100;

  return (
    <div
      data-lang={isBn ? "bn" : "en"}
      className="min-h-screen flex flex-col bg-[var(--bg-page-stone)] text-[var(--ink-primary)] font-sans overflow-x-hidden w-full"
    >
      <Navbar />

      {/* Floating System Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[1250] animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-none">
          <div
            className={`px-4 py-2.5 rounded-full shadow-floating-day ring-1 text-xs font-semibold flex items-center gap-2 ${
              isBn ? "leading-[1.5]" : ""
            } ${
              toast.type === "success"
                ? "bg-[#047857] text-white ring-[#065F46]"
                : toast.type === "error"
                  ? "bg-[#C81E1E] text-white ring-[#991B1B]"
                  : "bg-[#09090B] text-white ring-black/20"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            ) : toast.type === "error" ? (
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Radio className="w-4 h-4 shrink-0 text-[#93C5FD]" strokeWidth={1.75} />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Media Lightbox Dialog */}
      <Dialog
        open={Boolean(selectedMediaUrl)}
        onOpenChange={(open) => {
          if (!open) setSelectedMediaUrl(null);
        }}
      >
        <DialogContent className="max-w-4xl w-[calc(100%-1.5rem)] p-2 sm:p-3 rounded-2xl bg-white border-0 ring-1 ring-black/[0.08] shadow-floating-day">
          <DialogHeader className="sr-only">
            <DialogTitle>
              {isBn ? "প্রমাণ ছবির পূর্ণ সংস্করণ" : "Full Resolution Evidence"}
            </DialogTitle>
            <DialogDescription>
              Bangladesh Civic Safety Network Verified Evidence Record
            </DialogDescription>
          </DialogHeader>
          {selectedMediaUrl && (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedMediaUrl}
                alt="Full Resolution Evidence"
                className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain mx-auto"
              />
              <div className="py-1.5 text-center text-xs text-[var(--ink-muted)] font-medium">
                Bangladesh Civic Safety Network • Verified Evidence Record
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mark as Resolved Dialog */}
      <Dialog
        open={isResolveModalOpen}
        onOpenChange={(open) => {
          if (!isResolving) setIsResolveModalOpen(open);
        }}
      >
        <DialogContent className="max-w-md w-[calc(100%-1.5rem)] rounded-2xl bg-white border-0 ring-1 ring-black/[0.08] shadow-floating-day p-6 space-y-4">
          <DialogHeader className="space-y-3 text-left">
            <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <DialogTitle
              className={`text-lg font-bold text-[var(--ink-primary)] ${
                isBn ? "leading-[1.45]" : ""
              }`}
            >
              {isBn
                ? "ঘটনাটি সমাধান হিসেবে চিহ্নিত করবেন?"
                : "Mark Incident as Resolved?"}
            </DialogTitle>
            <DialogDescription
              className={`text-xs text-[var(--ink-secondary)] ${
                isBn ? "leading-[1.65]" : "leading-relaxed"
              }`}
            >
              {isBn
                ? "এটি সমাধান চিহ্নিত করলে নাগরিকরা জানতে পারবে যে এই স্থানটি এখন নিরাপদ।"
                : "Marking this incident as resolved will alert citizens that the danger has cleared and the area is safe. This status change will be logged in the public ledger."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-row items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsResolveModalOpen(false)}
              disabled={isResolving}
              className="rounded-full min-h-[40px] px-4 border-0 bg-[var(--surface-recessed)] text-[var(--ink-primary)] hover:bg-[#E4DFD5] shadow-none text-xs font-semibold leading-[1.5]"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </Button>
            <Button
              type="button"
              onClick={handleResolve}
              disabled={isResolving}
              className="rounded-full min-h-[40px] px-5 bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold leading-[1.5]"
            >
              {isResolving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                  <span>{isBn ? "প্রক্রিয়াকরণ..." : "Resolving..."}</span>
                </>
              ) : (
                <span>{isBn ? "নিশ্চিত করুন" : "Confirm Resolution"}</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin Purge Dialog */}
      <Dialog
        open={isPurgeModalOpen}
        onOpenChange={(open) => {
          if (!isPurging) setIsPurgeModalOpen(open);
        }}
      >
        <DialogContent className="max-w-md w-[calc(100%-1.5rem)] rounded-2xl bg-white border-0 ring-1 ring-black/[0.08] shadow-floating-day p-6 space-y-4">
          <DialogHeader className="space-y-3 text-left">
            <div className="w-11 h-11 rounded-full bg-[#FEF2F2] text-[#C81E1E] ring-1 ring-[#FECACA] flex items-center justify-center">
              <Trash2 className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <DialogTitle
              className={`text-lg font-bold text-[var(--ink-primary)] ${
                isBn ? "leading-[1.45]" : ""
              }`}
            >
              {isBn
                ? "অ্যাডমিন মডারেশন: রিপোর্ট বাতিল"
                : "Moderation Action: Purge Incident"}
            </DialogTitle>
            <DialogDescription
              className={`text-xs text-[var(--ink-secondary)] ${
                isBn ? "leading-[1.65]" : "leading-relaxed"
              }`}
            >
              {isBn
                ? "এই রিপোর্টটি স্থায়ীভাবে মানচিত্র ও সকল ফিড থেকে মুছে ফেলা হবে।"
                : "This permanently removes the pin from heatmaps, revokes credibility points from the submitter, and archives the event."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              className={`text-xs font-semibold text-[var(--ink-primary)] block ${
                isBn ? "leading-[1.55]" : ""
              }`}
            >
              {isBn ? "বাতিলের কারণ *" : "Moderation Reason *"}
            </label>
            <Input
              type="text"
              value={purgeReason}
              onChange={(e) => setPurgeReason(e.target.value)}
              placeholder="e.g. Verified hoax, duplicate report, malicious spam..."
              className={`min-h-[40px] px-3.5 rounded-full border-0 bg-[var(--surface-recessed)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] shadow-none focus-visible:ring-2 focus-visible:ring-[#C81E1E] ${
                isBn ? "leading-[1.5]" : ""
              }`}
            />
          </div>

          <DialogFooter className="flex flex-row items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPurgeModalOpen(false)}
              disabled={isPurging}
              className="rounded-full min-h-[40px] px-4 border-0 bg-[var(--surface-recessed)] text-[var(--ink-primary)] hover:bg-[#E4DFD5] shadow-none text-xs font-semibold leading-[1.5]"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </Button>
            <Button
              type="button"
              onClick={handlePurge}
              disabled={isPurging || !purgeReason.trim()}
              className="rounded-full min-h-[40px] px-5 bg-[#C81E1E] hover:bg-[#991B1B] disabled:opacity-50 text-white text-xs font-semibold leading-[1.5]"
            >
              {isPurging ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                  <span>{isBn ? "মুছে ফেলা হচ্ছে..." : "Purging..."}</span>
                </>
              ) : (
                <span>{isBn ? "বাতিল কার্যকর করুন" : "Execute Purge"}</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main War Room Workspace */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {/* Hairline Breadcrumb & Share Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              asChild
              variant="outline"
              className="rounded-full min-h-[38px] px-3.5 border-0 bg-white ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none text-xs font-semibold leading-[1.5]"
            >
              <Link href="/feed">
                <ArrowLeft className="w-3.5 h-3.5 text-[var(--ink-secondary)]" strokeWidth={1.75} />
                <span>{isBn ? "থ্রেট ফিডে ফিরে যান" : "Back to Threat Feed"}</span>
              </Link>
            </Button>

            <span className="text-[var(--hairline)]">/</span>

            <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)] truncate">
              REP-{reportId.slice(0, 8).toUpperCase()}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              copyToClipboard(
                typeof window !== "undefined" ? window.location.href : "",
                "link"
              )
            }
            title="Share Incident Dossier"
            className="rounded-full min-h-[38px] px-3.5 border-0 bg-white ring-1 ring-black/[0.08] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] shadow-none text-xs font-semibold leading-[1.5]"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.75} />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-[var(--ink-secondary)]" strokeWidth={1.75} />
            )}
            <span>
              {copiedLink
                ? isBn
                  ? "কপি হয়েছে!"
                  : "Copied!"
                : isBn
                  ? "শেয়ার"
                  : "Share"}
            </span>
          </Button>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl ring-1 ring-black/[0.06] p-12 text-center space-y-3.5">
            <div className="w-11 h-11 rounded-full bg-[#EFF6FF] ring-1 ring-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center mx-auto">
              <RefreshCw className="w-5 h-5 animate-spin" strokeWidth={1.75} />
            </div>
            <div>
              <h2
                className={`text-base font-semibold text-[var(--ink-primary)] ${
                  isBn ? "leading-[1.5]" : ""
                }`}
              >
                {isBn ? "তথ্য লোড হচ্ছে..." : "Synchronizing Incident Dossier..."}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1 font-mono">
                Querying PostGIS coordinate verification &amp; real-time updates...
              </p>
            </div>
          </div>
        ) : error || !report ? (
          /* Error / Not Found State */
          <div className="bg-white rounded-2xl ring-1 ring-[#FECACA] p-10 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#FEF2F2] text-[#C81E1E] ring-1 ring-[#FECACA] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h2
                className={`text-lg font-bold text-[var(--ink-primary)] ${
                  isBn ? "leading-[1.45]" : ""
                }`}
              >
                {isBn ? "রিপোর্টটি খুঁজে পাওয়া যায়নি" : "Incident Report Not Found"}
              </h2>
              <p
                className={`text-xs text-[#991B1B] ${
                  isBn ? "leading-[1.6]" : ""
                }`}
              >
                {error ||
                  "This report may have expired, been resolved, or purged by administrators."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Button
                type="button"
                onClick={loadData}
                className="rounded-full min-h-[40px] px-5 bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold leading-[1.5]"
              >
                {isBn ? "পুনরায় চেষ্টা" : "Retry Fetch"}
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full min-h-[40px] px-4 border-0 bg-[var(--surface-recessed)] text-[var(--ink-primary)] hover:bg-[#E4DFD5] shadow-none text-xs font-semibold leading-[1.5]"
              >
                <Link href="/feed">
                  {isBn ? "ফিডে ফিরুন" : "Return to Feed"}
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          /* Real Incident Dossier Content */
          <div className="space-y-6">
            {/* Top War Room Command Banner */}
            <section className="bg-white rounded-2xl ring-1 ring-black/[0.06] overflow-hidden">
              <div
                className={`h-[3px] w-full ${
                  report.severity === "HIGH"
                    ? "bg-[#C81E1E]"
                    : report.severity === "MEDIUM"
                      ? "bg-[#C2410C]"
                      : "bg-[#1D4ED8]"
                }`}
              />

              <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ring-1 ${
                      report.severity === "HIGH"
                        ? "bg-[#FEF2F2] text-[#C81E1E] ring-[#FECACA]"
                        : report.severity === "MEDIUM"
                          ? "bg-[#FFF7ED] text-[#C2410C] ring-[#FED7AA]"
                          : "bg-[#EFF6FF] text-[#1D4ED8] ring-[#BFDBFE]"
                    }`}
                  >
                    <categoryMeta.icon className="w-6 h-6" />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Severity Pill (static semantic dot, zero animate-ping) */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[28px] rounded-full text-xs font-bold uppercase tracking-wide ring-1 ${
                          isBn ? "leading-[1.5]" : ""
                        } ${
                          report.severity === "HIGH"
                            ? "bg-[#FEF2F2] text-[#991B1B] ring-[#FECACA]"
                            : report.severity === "MEDIUM"
                              ? "bg-[#FFF7ED] text-[#9A3412] ring-[#FED7AA]"
                              : "bg-[#EFF6FF] text-[#1E40AF] ring-[#BFDBFE]"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            report.severity === "HIGH"
                              ? "bg-[#C81E1E]"
                              : report.severity === "MEDIUM"
                                ? "bg-[#C2410C]"
                                : "bg-[#1D4ED8]"
                          }`}
                        />
                        <span>
                          {report.severity} {isBn ? "ঝুঁকি" : "SEVERITY"}
                        </span>
                      </span>

                      {/* Status Pill */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 min-h-[28px] rounded-full text-xs font-semibold uppercase tracking-wide ring-1 ${
                          isBn ? "leading-[1.5]" : ""
                        } ${
                          report.status === "ACTIVE"
                            ? "bg-[#ECFDF5] text-[#065F46] ring-[#A7F3D0]"
                            : report.status === "RESOLVED"
                              ? "bg-[#EFF6FF] text-[#1E40AF] ring-[#BFDBFE]"
                              : "bg-[var(--surface-recessed)] text-[var(--ink-secondary)] ring-black/[0.08]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            report.status === "ACTIVE"
                              ? "bg-[#047857]"
                              : report.status === "RESOLVED"
                                ? "bg-[#1D4ED8]"
                                : "bg-[var(--ink-muted)]"
                          }`}
                        />
                        <span>STATUS: {report.status}</span>
                      </span>

                      {report.isNightReport && (
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 min-h-[28px] rounded-full bg-[#FFFBEB] text-[#92400E] ring-1 ring-[#FDE68A] text-xs font-semibold ${
                            isBn ? "leading-[1.5]" : ""
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{isBn ? "রাতের বিপদ" : "Night Hazard"}</span>
                        </span>
                      )}
                    </div>

                    <h1
                      className={`text-xl sm:text-[26px] font-bold text-[var(--ink-primary)] ${
                        isBn
                          ? "leading-[1.4] tracking-normal"
                          : "leading-[1.2] tracking-tight"
                      }`}
                    >
                      {isBn ? categoryMeta.labelBn : categoryMeta.labelEn}
                    </h1>
                  </div>
                </div>

                {/* Right: Moderation Actions (Resolve / Purge) */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canResolve && (
                    <Button
                      type="button"
                      onClick={() => setIsResolveModalOpen(true)}
                      className="rounded-full min-h-[40px] px-4 py-2 bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold leading-[1.5]"
                    >
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                      <span>
                        {isBn ? "সমাধান সম্পন্ন করুন" : "Mark as Resolved"}
                      </span>
                    </Button>
                  )}

                  {isAdmin && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsPurgeModalOpen(true)}
                      className="rounded-full min-h-[40px] px-4 py-2 border-0 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] ring-1 ring-[#FECACA] shadow-none text-xs font-semibold leading-[1.5]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      <span>{isBn ? "অ্যাডমিন রিমুভ" : "Admin Purge"}</span>
                    </Button>
                  )}
                </div>
              </div>
            </section>

            {/* Two-Column Responsive War Room Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Consolidated Borderless Dossier Sheet (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl ring-1 ring-black/[0.06] divide-y divide-[var(--hairline)] overflow-hidden">
                {/* 1. Incident Narrative Details */}
                <section className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)] ${
                        isBn ? "leading-[1.55]" : ""
                      }`}
                    >
                      {isBn ? "ঘটনার বর্ণনা" : "Situational Narrative"}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.75} />
                      <span>{new Date(report.createdAt).toLocaleString()}</span>
                    </span>
                  </div>

                  <p
                    className={`text-[15px] text-[var(--ink-primary)] whitespace-pre-line ${
                      isBn ? "leading-[1.65]" : "leading-relaxed"
                    }`}
                  >
                    {report.description ||
                      (isBn
                        ? "এই রিপোর্টের সাথে বিস্তারিত বিবরণ যুক্ত করা হয়নি।"
                        : "No additional written narrative was provided with this hazard pin.")}
                  </p>

                  {/* Verified Press Article Cross-Check Strip (flat #EFF6FF, zero gradient) */}
                  {report.sourceUrl && (
                    <div className="p-4 rounded-2xl bg-[#EFF6FF] ring-1 ring-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#1E40AF]">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <div
                            className={`font-semibold text-[var(--ink-primary)] text-xs ${
                              isBn ? "leading-[1.5]" : ""
                            }`}
                          >
                            {isBn
                              ? "জাতীয় সংবাদ মাধ্যম দ্বারা যাচাইকৃত"
                              : "Cross-Verified with National Press Outlets"}
                          </div>
                          <p
                            className={`text-[var(--ink-secondary)] text-[11px] truncate ${
                              isBn ? "leading-[1.55]" : ""
                            }`}
                          >
                            {isBn ? "প্রকাশক:" : "Published by:"}{" "}
                            <strong className="text-[var(--ink-primary)]">
                              {report.sourceName || "Bangladesh News Syndicate"}
                            </strong>
                          </p>
                        </div>
                      </div>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-full min-h-[36px] px-3.5 border-0 bg-white ring-1 ring-[#BFDBFE] text-[#1E40AF] hover:bg-[#DBEAFE] shadow-none text-xs font-semibold shrink-0 leading-[1.5]"
                      >
                        <a href={report.sourceUrl} target="_blank" rel="noreferrer">
                          <span>{isBn ? "সংবাদটি পড়ুন" : "Read Press Story"}</span>
                          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </a>
                      </Button>
                    </div>
                  )}

                  {/* Citizen Verification & Anti-Spoofing Wells */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-2xl bg-[var(--surface-recessed)] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0] flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-xs font-semibold text-[var(--ink-primary)] ${
                            isBn ? "leading-[1.5]" : ""
                          }`}
                        >
                          {report.authorVerified
                            ? isBn
                              ? "যাচাইকৃত নাগরিক"
                              : "Verified Citizen Reporter"
                            : isBn
                              ? "নাগরিক প্রতিনিধি"
                              : "Citizen Contributor"}
                        </div>
                        <div className="text-[11px] text-[var(--ink-secondary)] font-mono">
                          {isBn ? "র্যাংক:" : "Role:"} {report.authorRole || "USER"}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl flex items-center gap-3 ${
                        report.isGpsVerified
                          ? "bg-[#ECFDF5] ring-1 ring-[#A7F3D0]"
                          : "bg-[#FFFBEB] ring-1 ring-[#FDE68A]"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          report.isGpsVerified
                            ? "bg-white text-[#047857]"
                            : "bg-white text-[#B45309]"
                        }`}
                      >
                        <MapPin className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-xs font-semibold text-[var(--ink-primary)] ${
                            isBn ? "leading-[1.5]" : ""
                          }`}
                        >
                          {report.isGpsVerified
                            ? isBn
                              ? "হার্ডওয়্যার জিপিএস যাচাইকৃত"
                              : "Hardware GPS Verified"
                            : isBn
                              ? "ম্যানুয়াল পিন / অযাচাইকৃত জিপিএস"
                              : "Manual Pin / Unverified GPS"}
                        </div>
                        <div
                          className={`text-[11px] text-[var(--ink-secondary)] ${
                            isBn ? "leading-[1.55]" : ""
                          }`}
                        >
                          {report.isGpsVerified
                            ? isBn
                              ? "≤ ২০০মি অবস্থান যাচাইকৃত • ১৫০মি সুরক্ষিত"
                              : "≤ 200m proximity • 150m privacy fuzz applied"
                            : isBn
                              ? "হার্ডওয়্যার জিপিএস প্রমাণ ছাড়াই জমা দেওয়া হয়েছে"
                              : "Submitted without hardware GPS proximity proof"}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Community Trust Consensus Gauge */}
                <section className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2
                        className={`text-sm font-semibold text-[var(--ink-primary)] ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn
                          ? "নাগরিক আস্থা ও যাচাইকরণ"
                          : "Community Trust Consensus"}
                      </h2>
                      <p
                        className={`text-xs text-[var(--ink-secondary)] mt-0.5 ${
                          isBn ? "leading-[1.55]" : ""
                        }`}
                      >
                        {isBn
                          ? "মাঠপর্যায়ের নাগরিকদের প্রত্যক্ষ প্রতিক্রিয়া।"
                          : "Real-time crowdsourced validation from citizens on the ground."}
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-[#065F46] bg-[#ECFDF5] ring-1 ring-[#A7F3D0] px-3 py-1 rounded-full font-mono tabular-nums">
                      {trustPercentage}% {isBn ? "বিশ্বাসযোগ্য" : "Reliable"}
                    </span>
                  </div>

                  {/* Flat Ratio Bar */}
                  <div className="w-full h-2 bg-[var(--surface-recessed)] rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-[#047857] transition-all duration-300"
                      style={{ width: `${trustPercentage}%` }}
                    />
                    <div
                      className="h-full bg-[#C81E1E] transition-all duration-300"
                      style={{ width: `${100 - trustPercentage}%` }}
                    />
                  </div>

                  {/* Interactive Voting Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleVote(1)}
                        className={`rounded-full min-h-[40px] px-4 py-2 border-0 text-xs font-semibold shadow-none leading-[1.5] ${
                          userVoteType === 1
                            ? "bg-[#047857] text-white hover:bg-[#065F46] hover:text-white"
                            : "bg-[#ECFDF5] text-[#065F46] ring-1 ring-[#A7F3D0] hover:bg-[#D1FAE5]"
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" strokeWidth={1.75} />
                        <span>{isBn ? "সঠিক ঘটনা" : "Valid Incident"}</span>
                        <span className="font-mono tabular-nums">
                          ({report.upvotes})
                        </span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleVote(-1)}
                        className={`rounded-full min-h-[40px] px-4 py-2 border-0 text-xs font-semibold shadow-none leading-[1.5] ${
                          userVoteType === -1
                            ? "bg-[#C81E1E] text-white hover:bg-[#991B1B] hover:text-white"
                            : "bg-[#FEF2F2] text-[#991B1B] ring-1 ring-[#FECACA] hover:bg-[#FEE2E2]"
                        }`}
                      >
                        <ThumbsDown className="w-4 h-4" strokeWidth={1.75} />
                        <span>{isBn ? "ভুল / স্প্যাম" : "False / Spam"}</span>
                        <span className="font-mono tabular-nums">
                          ({report.downvotes})
                        </span>
                      </Button>
                    </div>

                    <span
                      className={`text-xs text-[var(--ink-muted)] font-medium ${
                        isBn ? "leading-[1.55]" : ""
                      }`}
                    >
                      {isBn
                        ? "৫টি ডাউনভোট পেলে স্বয়ংক্রিয়ভাবে মুছে যাবে"
                        : "5 net downvotes automatically purge false reports"}
                    </span>
                  </div>
                </section>

                {/* 3. Photographic Evidence Gallery */}
                {report.media && report.media.length > 0 && (
                  <section className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <ImageIcon
                        className="w-4 h-4 text-[var(--ink-secondary)]"
                        strokeWidth={1.75}
                      />
                      <h2
                        className={`text-sm font-semibold text-[var(--ink-primary)] ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn ? "ছবি ও প্রমাণাদি" : "Photographic Evidence"}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {report.media.map((med) => {
                        const imgUrl = med.blurredUrl || med.originalUrl;
                        if (!imgUrl) return null;
                        return (
                          <button
                            key={med.id}
                            type="button"
                            onClick={() => setSelectedMediaUrl(imgUrl)}
                            className="group relative rounded-2xl overflow-hidden ring-1 ring-black/[0.08] bg-[var(--surface-recessed)] cursor-pointer text-left"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgUrl}
                              alt="Incident Evidence"
                              className="w-full h-48 object-cover"
                            />
                            <div className="px-3 py-2 bg-white/95 backdrop-blur-md border-t border-[var(--hairline)] flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                              <span className="font-semibold text-[var(--ink-primary)]">
                                {isBn ? "গোপনীয়তা:" : "Privacy Protection:"}
                              </span>
                              <span className="text-[#065F46] font-semibold bg-[#ECFDF5] ring-1 ring-[#A7F3D0] px-2.5 py-0.5 rounded-full">
                                {isBn ? "সুরক্ষিত" : "Faces & Plates Blurred"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* 4. Live Situational Updates Thread */}
                <section className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE] flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h2
                          className={`text-sm font-semibold text-[var(--ink-primary)] ${
                            isBn ? "leading-[1.5]" : ""
                          }`}
                        >
                          {isBn
                            ? "সরাসরি পরিস্থিতির আপডেট"
                            : "Live Situational Updates"}
                        </h2>
                        <p className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                          {updates.length}{" "}
                          {isBn ? "টি আপডেট পাওয়া গেছে" : "verified updates logged"}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={loadData}
                      className="rounded-full min-h-[36px] px-3.5 border-0 bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] shadow-none text-xs font-semibold leading-[1.5]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
                    </Button>
                  </div>

                  {/* Quick Dispatch Tags (clean Lucide icons, zero emojis) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs text-[var(--ink-muted)] font-semibold mr-1 ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      {isBn ? "দ্রুত ট্যাগ:" : "Quick Tags:"}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        appendQuickTag(
                          isBn
                            ? "পুলিশ ঘটনাস্থলে পৌঁছেছে"
                            : "Police / RAB at scene"
                        )
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 min-h-[34px] rounded-full bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] transition-colors cursor-pointer ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-[#C81E1E]" strokeWidth={1.75} />
                      <span>{isBn ? "পুলিশ পৌঁছেছে" : "Police at scene"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        appendQuickTag(
                          isBn
                            ? "রাস্তা এখন নিরাপদ ও যান চলাচল স্বাভাবিক"
                            : "Street now cleared and safe"
                        )
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 min-h-[34px] rounded-full bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] transition-colors cursor-pointer ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.75} />
                      <span>{isBn ? "রাস্তা নিরাপদ" : "Road clear"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        appendQuickTag(
                          isBn
                            ? "এলাকা এড়িয়ে বিকল্প পথ ব্যবহার করুন"
                            : "Avoid area, take detour"
                        )
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 min-h-[34px] rounded-full bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] transition-colors cursor-pointer ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-[#C2410C]" strokeWidth={1.75} />
                      <span>{isBn ? "এলাকা এড়ান" : "Avoid area"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        appendQuickTag(
                          isBn ? "অ্যাম্বুলেন্স উপস্থিত" : "Ambulance on scene"
                        )
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 min-h-[34px] rounded-full bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] transition-colors cursor-pointer ${
                        isBn ? "leading-[1.5]" : ""
                      }`}
                    >
                      <HeartPulse className="w-3.5 h-3.5 text-[#1D4ED8]" strokeWidth={1.75} />
                      <span>{isBn ? "অ্যাম্বুলেন্স" : "Ambulance"}</span>
                    </button>
                  </div>

                  {/* Post Update Composer */}
                  <form onSubmit={handlePostUpdate} className="space-y-2.5">
                    <textarea
                      value={newUpdateContent}
                      onChange={(e) => setNewUpdateContent(e.target.value)}
                      placeholder={
                        isBn
                          ? "সরাসরি পরিস্থিতির তথ্য লিখুন (যেমন: 'পুলিশ এসেছে', 'রাস্তা সচল')..."
                          : "Post real-time context update (e.g., 'Police arrived', 'Intersection cleared', 'Avoid lane')..."
                      }
                      rows={3}
                      maxLength={500}
                      className={`w-full p-3.5 text-xs sm:text-sm bg-[var(--surface-recessed)] border-0 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#09090B] resize-none text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] ${
                        isBn ? "leading-[1.6]" : "leading-relaxed"
                      }`}
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                        {newUpdateContent.length}/500 {isBn ? "অক্ষর" : "chars"}
                      </span>
                      <Button
                        type="submit"
                        disabled={isSubmittingUpdate || !newUpdateContent.trim()}
                        className="rounded-full min-h-[40px] px-5 bg-[#09090B] hover:bg-[#27272A] disabled:opacity-50 text-white text-xs font-semibold leading-[1.5]"
                      >
                        <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>
                          {isSubmittingUpdate
                            ? isBn
                              ? "পাঠানো হচ্ছে..."
                              : "Broadcasting..."
                            : isBn
                              ? "আপডেট দিন"
                              : "Broadcast Update"}
                        </span>
                      </Button>
                    </div>
                  </form>

                  <Separator className="bg-[var(--hairline)]" />

                  {/* Hairline-Divided Updates Stream */}
                  {updates.length === 0 ? (
                    <div className="py-6 text-center space-y-2">
                      <MessageSquare
                        className="w-6 h-6 text-[var(--ink-muted)] mx-auto"
                        strokeWidth={1.5}
                      />
                      <p
                        className={`text-xs text-[var(--ink-secondary)] font-medium ${
                          isBn ? "leading-[1.6]" : ""
                        }`}
                      >
                        {isBn
                          ? "এখনো কোনো আপডেট নেই। বর্তমান অবস্থা সম্পর্কে প্রথম তথ্য দিন।"
                          : "No live context updates logged yet. Be the first to report situational progress."}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--hairline)]">
                      {updates.map((up) => {
                        const authorRole = up.author?.role || up.user?.role || "USER";
                        const isResponder = authorRole === "VERIFIED_RESPONDER";
                        const isUpdateAdmin = authorRole === "ADMIN";
                        const authorAlias =
                          up.author?.alias ||
                          (isUpdateAdmin
                            ? "Official Administrator"
                            : isResponder
                              ? "Verified Responder"
                              : "Community Citizen");

                        return (
                          <div
                            key={up.id}
                            className="py-3.5 first:pt-1 last:pb-0 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ring-1 ${
                                  isUpdateAdmin
                                    ? "bg-[#09090B] text-white ring-black/20"
                                    : isResponder
                                      ? "bg-[#EFF6FF] text-[#1E40AF] ring-[#BFDBFE]"
                                      : "bg-[#ECFDF5] text-[#065F46] ring-[#A7F3D0]"
                                }`}
                              >
                                {authorAlias}
                              </span>
                              <span className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
                                {new Date(up.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p
                              className={`text-xs sm:text-sm text-[var(--ink-primary)] ${
                                isBn ? "leading-[1.65]" : "leading-relaxed"
                              }`}
                            >
                              {up.content}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Tactical Mini-Map, Safe Havens & Metadata Ledger (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                {/* 1. Tactical Geo-Radar (isolated stacking context so Leaflet never bleeds over dialogs) */}
                <section className="bg-white rounded-2xl ring-1 ring-black/[0.06] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass
                        className="w-4 h-4 text-[#1D4ED8]"
                        strokeWidth={1.75}
                      />
                      <h2
                        className={`text-sm font-semibold text-[var(--ink-primary)] ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn ? "ভৌগোলিক মানচিত্র" : "Tactical Geo-Radar"}
                      </h2>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                      {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                    </span>
                  </div>

                  <div className="relative isolate z-0 rounded-2xl overflow-hidden">
                    <DynamicIncidentMiniMap
                      latitude={report.latitude}
                      longitude={report.longitude}
                      severity={report.severity}
                      category={report.category}
                      radiusMeters={report.fuzzedRadiusMeters || 150}
                    />
                  </div>

                  <p
                    className={`text-xs text-[var(--ink-muted)] ${
                      isBn ? "leading-[1.6]" : "leading-relaxed"
                    }`}
                  >
                    {isBn
                      ? "নাগরিকের গোপনীয়তা রক্ষায় জিপিএস স্থানাঙ্ক ১৫০ মিটার ব্যাসার্ধে সুরক্ষিত রাখা হয়েছে।"
                      : "Location display incorporates a 150m privacy perimeter to safeguard citizen whistleblowers in compliance with Bangladesh cybersecurity statutes."}
                  </p>
                </section>

                {/* 2. Nearest Verified Safe Havens (borderless hairline-divided rows) */}
                <section className="bg-white rounded-2xl ring-1 ring-black/[0.06] overflow-hidden">
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--hairline)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        className="w-4 h-4 text-[#047857]"
                        strokeWidth={1.75}
                      />
                      <h2
                        className={`text-sm font-semibold text-[var(--ink-primary)] ${
                          isBn ? "leading-[1.5]" : ""
                        }`}
                      >
                        {isBn
                          ? "নিকটবর্তী নিরাপদ আশ্রয়স্থল"
                          : "Nearby Verified Safe Havens"}
                      </h2>
                    </div>
                    <Link
                      href="/safe-zones"
                      className="text-xs text-[#1D4ED8] hover:underline font-semibold shrink-0"
                    >
                      {isBn ? "সকল দেখুন" : "View All"}
                    </Link>
                  </div>

                  {nearbySafeHavens.length === 0 ? (
                    <p
                      className={`text-xs text-[var(--ink-muted)] text-center py-5 px-4 ${
                        isBn ? "leading-[1.6]" : ""
                      }`}
                    >
                      {isBn
                        ? "আশ্রয়স্থলের তালিকা লোড হচ্ছে..."
                        : "Loading shelter database..."}
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--hairline)]">
                      {nearbySafeHavens.map((zone) => {
                        const zoneMeta = getSafeZonePresentation(
                          zone.type,
                          language
                        );
                        const distKm = (zone.distanceMeters / 1000).toFixed(1);
                        return (
                          <div
                            key={zone.id}
                            className="px-4 sm:px-5 py-3.5 hover:bg-zinc-50/70 transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ring-1 ring-black/[0.06] ${zoneMeta.boxClass}`}
                              >
                                {zoneMeta.iconKey === "police" ? (
                                  <Building2 className="w-4 h-4" strokeWidth={1.75} />
                                ) : zoneMeta.iconKey === "pharmacy" ? (
                                  <Pill className="w-4 h-4" strokeWidth={1.75} />
                                ) : (
                                  <Hospital className="w-4 h-4" strokeWidth={1.75} />
                                )}
                              </div>
                              <div className="min-w-0">
                                <h3
                                  className={`text-xs font-semibold text-[var(--ink-primary)] truncate ${
                                    isBn ? "leading-[1.5]" : ""
                                  }`}
                                >
                                  {isBn && zone.nameBn ? zone.nameBn : zone.name}
                                </h3>
                                <div className="text-[11px] text-[var(--ink-secondary)] flex items-center gap-1.5 font-medium">
                                  <span>{zoneMeta.label}</span>
                                  <span>•</span>
                                  <span className="font-mono tabular-nums text-[var(--ink-primary)] font-semibold">
                                    {distKm} km
                                  </span>
                                </div>
                              </div>
                            </div>

                            <Button
                              asChild
                              size="sm"
                              variant="outline"
                              className="rounded-full min-h-[34px] px-3.5 border-0 bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-primary)] shadow-none text-xs font-semibold shrink-0 leading-[1.5]"
                            >
                              <Link
                                href={`/routes?endLat=${zone.latitude}&endLng=${zone.longitude}`}
                              >
                                {isBn ? "রুট" : "Route"}
                              </Link>
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 3. Chain-of-Custody Metadata Ledger */}
                <section className="bg-white rounded-2xl ring-1 ring-black/[0.06] p-4 sm:p-5 space-y-3 text-xs">
                  <h2
                    className={`text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)] ${
                      isBn ? "leading-[1.55]" : ""
                    }`}
                  >
                    {isBn ? "ঘটনার অফিসিয়াল তথ্য" : "Incident Metadata Ledger"}
                  </h2>

                  <div className="divide-y divide-[var(--hairline)]">
                    <div className="flex items-center justify-between py-2.5 first:pt-1">
                      <span className="text-[var(--ink-secondary)]">
                        {isBn ? "রিপোর্ট আইডি:" : "Report UUID:"}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(report.id, "id")}
                        className="font-mono tabular-nums text-[var(--ink-primary)] hover:text-[#1D4ED8] flex items-center gap-1.5 font-semibold cursor-pointer"
                        title="Click to copy UUID"
                      >
                        <span>{report.id.slice(0, 14)}...</span>
                        {copiedId ? (
                          <Check className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.75} />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-[var(--ink-secondary)]">
                        {isBn ? "সময়:" : "Timestamp:"}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--ink-primary)] font-medium">
                        {new Date(report.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-[var(--ink-secondary)]">
                        {isBn ? "স্বয়ংক্রিয় মেয়াদ:" : "Auto-Expiry Window:"}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--ink-primary)] font-medium">
                        {new Date(report.expiresAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-[var(--ink-secondary)]">
                        {isBn ? "স্থানাঙ্ক সুরক্ষা:" : "Coordinate Protection:"}
                      </span>
                      <span className="font-mono text-[#065F46] font-semibold bg-[#ECFDF5] ring-1 ring-[#A7F3D0] px-2.5 py-0.5 rounded-full">
                        150m Circle Fuzzed
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 last:pb-0">
                      <span className="text-[var(--ink-secondary)]">
                        {isBn ? "জিপিএস যাচাইকরণ:" : "GPS Verification:"}
                      </span>
                      <span
                        className={`font-semibold px-2.5 py-0.5 rounded-full ring-1 ${
                          report.isGpsVerified
                            ? "text-[#065F46] bg-[#ECFDF5] ring-[#A7F3D0]"
                            : "text-[#92400E] bg-[#FFFBEB] ring-[#FDE68A]"
                        }`}
                      >
                        {report.isGpsVerified
                          ? isBn
                            ? "হার্ডওয়্যার জিপিএস যাচাইকৃত"
                            : "Hardware GPS Verified"
                          : isBn
                            ? "ম্যানুয়াল পিন / অযাচাইকৃত"
                            : "Manual Pin / Unverified GPS"}
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
