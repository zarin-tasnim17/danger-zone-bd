"use client";

import React from "react";
import Link from "next/link";
import { Button, Tag, Tooltip } from "antd";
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
        className: "!bg-[#FEF2F2] !text-[#B91C1C] !border-[#FECACA]",
      }
    : isMedium
      ? {
          label: isBn ? "মাঝারি ঝুঁকি" : "Medium severity",
          className: "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]",
        }
      : {
          label: isBn ? "স্বল্প ঝুঁকি" : "Low severity",
          className: "!bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]",
        };

  const locationStr = extractLocationName(incident);
  const remainingTime = formatRemainingExpiry(incident.expiresAt, language);
  const titleText = extractIncidentTitle(incident, isBn);

  return (
    <article
      className={`bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl p-4 sm:p-5 transition-colors ${
        isHigh ? "border-l-[3px] border-l-[#C81E1E]" : ""
      }`}
    >
      {/* Row 1: Severity, Category, Schedule & Relative Time */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <Tag className={`!m-0 !font-semibold ${severityBadge.className}`}>
            {severityBadge.label}
          </Tag>

          <span className="text-xs font-medium text-[#334155]">
            {formatCategoryLabel(incident.category, language)}
          </span>

          {incident.isNightReport && (
            <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#EEF2FF] !text-[#3730A3] !border-[#C7D2FE]">
              <Moon className="w-3 h-3" strokeWidth={1.5} />
              <span>{isBn ? "রাত্রিকালীন" : "Night"}</span>
            </Tag>
          )}
        </div>

        <div
          className="flex items-center gap-2 text-xs text-[#475569] tabular-nums shrink-0"
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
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

      {/* Row 2: Incident Title & Location */}
      <div className="space-y-1.5 min-w-0">
        <h3 className="text-base font-semibold text-[#0F172A] leading-snug break-words">
          <Link
            href={`/reports/${incident.id}`}
            className="hover:text-[#1D4ED8] transition-colors"
          >
            {titleText}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#334155]">
          <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" strokeWidth={1.5} />
            <span className="truncate max-w-[260px] sm:max-w-none">{locationStr}</span>
          </span>

          <span
            className="text-xs text-[#475569] tabular-nums"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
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
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline break-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>
                {isBn ? "সংবাদ সূত্রে যাচাইকৃত:" : "Verified source:"}{" "}
                {incident.sourceName || "Press Wire"}
              </span>
              <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} />
            </a>
          </div>
        )}
      </div>

      {/* Row 3: Actions & War Room Link */}
      <div className="mt-3.5 pt-3 border-t border-[#EEF1F5] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tooltip title={isBn ? "সত্যতা সমর্থন" : "Confirm hazard presence"}>
            <Button
              size="small"
              onClick={() => onVote(incident.id, 1)}
              disabled={isVoting}
              className="!inline-flex !items-center !gap-1.5 !text-[#065F46] !border-[#A7F3D0] !bg-[#ECFDF5] hover:!bg-[#D1FAE5]"
              icon={<ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.5} />}
            >
              <span
                className="tabular-nums font-semibold"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {incident.upvotes}
              </span>
            </Button>
          </Tooltip>

          <Tooltip title={isBn ? "ভুয়া বা সমাধানকৃত" : "Dispute or mark resolved"}>
            <Button
              size="small"
              onClick={() => onVote(incident.id, -1)}
              disabled={isVoting}
              className="!inline-flex !items-center !gap-1.5 !text-[#B91C1C] !border-[#FECACA] !bg-[#FEF2F2] hover:!bg-[#FEE2E2]"
              icon={<ThumbsDown className="w-3.5 h-3.5" strokeWidth={1.5} />}
            >
              <span
                className="tabular-nums font-semibold"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {incident.downvotes}
              </span>
            </Button>
          </Tooltip>

          <Tooltip title={isBn ? "মন্তব্য ও আপডেট" : "Field updates"}>
            <Button
              size="small"
              type={isCommentsOpen ? "primary" : "default"}
              onClick={() => onToggleComments(incident.id)}
              className={
                isCommentsOpen
                  ? "!bg-[#0F172A] !border-[#0F172A] !text-white"
                  : "!text-[#334155]"
              }
              icon={<MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />}
              aria-label={isBn ? "মন্তব্য ও আপডেট দেখুন" : "Toggle field updates"}
            >
              <span className="hidden sm:inline">{isBn ? "আপডেট" : "Updates"}</span>
            </Button>
          </Tooltip>

          <Tooltip title={isCopied ? (isBn ? "লিংক কপি হয়েছে" : "Link copied") : (isBn ? "লিংক শেয়ার করুন" : "Copy incident link")}>
            <Button
              size="small"
              onClick={() => onShare(incident)}
              icon={
                isCopied ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.5} />
                ) : (
                  <Share2 className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
                )
              }
              aria-label={isBn ? "লিংক কপি করুন" : "Copy incident link"}
            />
          </Tooltip>
        </div>

        <Link href={`/reports/${incident.id}`}>
          <Button
            size="small"
            className="!text-[#1D4ED8] !border-[#BFDBFE] hover:!border-[#1D4ED8]"
          >
            <span className="inline-flex items-center gap-1">
              <span>{isBn ? "ওয়ার রুম" : "War room"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </span>
          </Button>
        </Link>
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
