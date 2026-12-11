"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Moon,
  Share2,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { formatCategoryLabel } from "@/lib/incidentUtils";
import { Button } from "@/components/shadcn/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import {
  extractIncidentTitle,
  extractLocationName,
  formatRelativeTime,
  formatRemainingExpiry,
  type Incident,
  type IncidentComment,
} from "./feedTypes";
import IncidentComments from "./IncidentComments";

interface IncidentCardProps {
  incident: Incident;
  isBn: boolean;
  language: "en" | "bn";
  isVoting: boolean;
  isCopied: boolean;
  isCommentsOpen: boolean;
  comments: IncidentComment[];
  isLoadingComments: boolean;
  commentInputText: string;
  isSubmittingComment: boolean;
  onVote: (reportId: string, voteType: 1 | -1) => void;
  onToggleComments: (reportId: string) => void;
  onShare: (incident: Incident) => void;
  onCommentInputChange: (val: string) => void;
  onPostComment: (reportId: string) => void;
}

export default function IncidentCard({
  incident,
  isBn,
  language,
  isVoting,
  isCopied,
  isCommentsOpen,
  comments,
  isLoadingComments,
  commentInputText,
  isSubmittingComment,
  onVote,
  onToggleComments,
  onShare,
  onCommentInputChange,
  onPostComment,
}: IncidentCardProps) {
  const isHigh = incident.severity === "HIGH";
  const isMedium = incident.severity === "MEDIUM";

  const severityBadge = isHigh
    ? {
        label: isBn ? "উচ্চ ঝুঁকি" : "High severity",
        className: "bg-[#FEF2F2] text-[#991B1B] ring-1 ring-[#FECACA]",
        dotClass: "bg-[#C81E1E]",
      }
    : isMedium
      ? {
          label: isBn ? "মাঝারি ঝুঁকি" : "Medium severity",
          className: "bg-[#FFF7ED] text-[#9A3412] ring-1 ring-[#FED7AA]",
          dotClass: "bg-[#C2410C]",
        }
      : {
          label: isBn ? "স্বল্প ঝুঁকি" : "Low severity",
          className: "bg-[#ECFDF5] text-[#065F46] ring-1 ring-[#A7F3D0]",
          dotClass: "bg-[#047857]",
        };

  const locationStr = extractLocationName(incident);
  const remainingTime = formatRemainingExpiry(incident.expiresAt, language);
  const titleText = extractIncidentTitle(incident, isBn);

  return (
    <article
      className={`p-4 sm:p-5 bg-white hover:bg-zinc-50/70 transition-colors ${
        isHigh ? "border-l-[3px] border-l-[#C81E1E]" : ""
      }`}
    >
      {/* Row 1: Severity, Category, Schedule & Relative Time */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 min-h-[26px] rounded-full text-xs font-semibold ${
              isBn ? "leading-[1.5]" : "leading-normal"
            } ${severityBadge.className}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${severityBadge.dotClass}`} />
            <span>{severityBadge.label}</span>
          </span>

          <span
            className={`text-xs font-semibold text-[var(--ink-secondary)] py-0.5 ${
              isBn ? "leading-[1.55]" : ""
            }`}
          >
            {formatCategoryLabel(incident.category, language)}
          </span>

          {incident.isNightReport && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 min-h-[26px] rounded-full bg-[#FFFBEB] text-[#92400E] ring-1 ring-[#FDE68A] text-xs font-medium ${
                isBn ? "leading-[1.5]" : ""
              }`}
            >
              <Moon className="w-3 h-3" strokeWidth={1.75} />
              <span>{isBn ? "রাত্রিকালীন" : "Night"}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] font-mono tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1">
            <Clock
              className="w-3.5 h-3.5 text-[var(--ink-muted)]"
              strokeWidth={1.75}
            />
            <span>{formatRelativeTime(incident.createdAt, language)}</span>
          </span>
          {remainingTime && (
            <>
              <span aria-hidden="true">·</span>
              <span>{remainingTime}</span>
            </>
          )}
        </div>
      </div>

      {/* Row 2: Incident Title, Location & Verification Source */}
      <div className="space-y-1.5 min-w-0">
        <h3
          className={`text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] break-words ${
            isBn ? "leading-[1.55]" : "leading-snug"
          }`}
        >
          <Link
            href={`/reports/${incident.id}`}
            className="hover:text-[#1D4ED8] transition-colors"
          >
            {titleText}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
            <MapPin
              className="w-3.5 h-3.5 text-[#C81E1E] shrink-0"
              strokeWidth={1.75}
            />
            <span className="truncate max-w-[260px] sm:max-w-none">
              {locationStr}
            </span>
          </span>

          <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
            {incident.latitude.toFixed(4)}°N, {incident.longitude.toFixed(4)}°E ·{" "}
            {incident.fuzzedRadiusMeters || 150}m radius
          </span>
        </div>

        {incident.sourceUrl && (
          <div className="pt-0.5">
            <a
              href={incident.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline break-all ${
                isBn ? "leading-[1.55]" : ""
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>
                {isBn ? "সংবাদ সূত্রে যাচাইকৃত:" : "Verified source:"}{" "}
                {incident.sourceName || "Press Wire"}
              </span>
              <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.75} />
            </a>
          </div>
        )}
      </div>

      {/* Row 3: Actions & War Room Link */}
      <div className="mt-3.5 pt-3 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onVote(incident.id, 1)}
                disabled={isVoting}
                className="rounded-full min-h-[34px] px-3 border-0 bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] ring-1 ring-[#A7F3D0] shadow-none text-xs font-semibold"
              >
                <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="font-mono tabular-nums">{incident.upvotes}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isBn ? "সত্যতা সমর্থন" : "Confirm hazard presence"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onVote(incident.id, -1)}
                disabled={isVoting}
                className="rounded-full min-h-[34px] px-3 border-0 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] ring-1 ring-[#FECACA] shadow-none text-xs font-semibold"
              >
                <ThumbsDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="font-mono tabular-nums">{incident.downvotes}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isBn ? "ভুয়া বা সমাধানকৃত" : "Dispute or mark resolved"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onToggleComments(incident.id)}
                aria-label={
                  isBn ? "মন্তব্য ও আপডেট দেখুন" : "Toggle field updates"
                }
                className={`rounded-full min-h-[34px] px-3 border-0 shadow-none text-xs font-semibold leading-[1.5] ${
                  isCommentsOpen
                    ? "bg-[#09090B] text-white hover:bg-[#27272A] hover:text-white"
                    : "bg-[var(--surface-recessed)] text-[var(--ink-secondary)] hover:bg-[#E4DFD5] hover:text-[var(--ink-primary)]"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">
                  {isBn ? "আপডেট" : "Updates"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isBn ? "মন্তব্য ও আপডেট" : "Field updates"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onShare(incident)}
                aria-label={isBn ? "লিংক কপি করুন" : "Copy incident link"}
                className="rounded-full min-h-[34px] w-[34px] p-0 border-0 bg-[var(--surface-recessed)] hover:bg-[#E4DFD5] text-[var(--ink-secondary)] shadow-none"
              >
                {isCopied ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#047857]"
                    strokeWidth={1.75}
                  />
                ) : (
                  <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isCopied
                ? isBn
                  ? "লিংক কপি হয়েছে"
                  : "Link copied"
                : isBn
                  ? "লিংক শেয়ার করুন"
                  : "Copy incident link"}
            </TooltipContent>
          </Tooltip>
        </div>

        <Button
          asChild
          size="sm"
          variant="outline"
          className="rounded-full min-h-[34px] px-3.5 border-0 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] ring-1 ring-[#BFDBFE] shadow-none text-xs font-semibold leading-[1.5]"
        >
          <Link href={`/reports/${incident.id}`}>
            <span>{isBn ? "ওয়ার রুম" : "War room"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>
        </Button>
      </div>

      {isCommentsOpen && (
        <IncidentComments
          incidentId={incident.id}
          isBn={isBn}
          language={language}
          comments={comments}
          isLoading={isLoadingComments}
          commentInputText={commentInputText}
          onCommentInputChange={onCommentInputChange}
          onPostComment={() => onPostComment(incident.id)}
          isSubmitting={isSubmittingComment}
        />
      )}
    </article>
  );
}
