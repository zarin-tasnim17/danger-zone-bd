"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Crosshair,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { DangerIncident } from "@repo/shared";
import {
  cleanIncidentTitle,
  getCategoryBadgeClass,
  getCategoryIcon,
} from "@/lib/incidentUtils";

interface IncidentFeedItemProps {
  item: DangerIncident;
  isBn: boolean;
  language: "en" | "bn";
  isSelected: boolean;
  isCommentOpen: boolean;
  commentText: string;
  isSubmittingComment: boolean;
  relativeTime: string;
  severityLabel: string;
  categoryLabel: string;
  onSelect: (incident: DangerIncident) => void;
  onVote: (incidentId: string, voteType: 1 | -1) => void;
  onToggleComment: (incidentId: string) => void;
  onCommentTextChange: (val: string) => void;
  onPostUpdate: (incidentId: string) => void;
}

export default function IncidentFeedItem({
  item,
  isBn,
  isSelected,
  isCommentOpen,
  commentText,
  isSubmittingComment,
  relativeTime,
  severityLabel,
  categoryLabel,
  onSelect,
  onVote,
  onToggleComment,
  onCommentTextChange,
  onPostUpdate,
}: IncidentFeedItemProps) {
  const isCritical =
    item.severity.toUpperCase() === "HIGH" ||
    item.severity.toLowerCase() === "critical";
  const isMedium = item.severity.toUpperCase() === "MEDIUM";

  const CatIcon = getCategoryIcon(item.category);
  const badgeClass = getCategoryBadgeClass(item.category);

  const severityPillClass = isCritical
    ? "bg-[var(--safety-critical-tint)] text-[var(--safety-critical-ink)] ring-1 ring-[var(--safety-critical-ring)]"
    : isMedium
      ? "bg-[var(--safety-caution-tint)] text-[var(--safety-caution-ink)] ring-1 ring-[var(--safety-caution-ring)]"
      : "bg-[var(--safety-safe-tint)] text-[var(--safety-safe-ink)] ring-1 ring-[var(--safety-safe-ring)]";

  return (
    <article
      onClick={() => onSelect(item)}
      className={`px-4 py-3.5 border-b border-[var(--hairline-map)] transition-colors cursor-pointer ${
        isSelected
          ? "bg-blue-50/70 dark:bg-blue-950/30"
          : "hover:bg-[var(--surface-hover)]"
      }`}
    >
      {/* Top Meta Line */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold leading-normal ${severityPillClass}`}
          >
            {isCritical && (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--safety-critical)] shrink-0" />
            )}
            <span>{severityLabel}</span>
          </span>

          {item.sourceUrl && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--safety-verified-tint)] text-[var(--safety-verified-ink)] ring-1 ring-[var(--safety-verified-ring)] leading-normal">
              <ShieldCheck className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              <span>{isBn ? "প্রেস" : "Press"}</span>
            </span>
          )}

          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shrink-0 leading-normal ${badgeClass}`}
          >
            <CatIcon className="w-3 h-3 shrink-0" />
            <span>{categoryLabel}</span>
          </span>
        </div>

        <span className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums inline-flex items-center gap-1 shrink-0">
          <Clock className="w-3 h-3 shrink-0" strokeWidth={1.5} />
          <span>{relativeTime}</span>
        </span>
      </div>

      {/* Title & Summary */}
      <h3 className="text-[14px] font-semibold text-[var(--ink-primary)] leading-[1.45] mb-1 break-words">
        {cleanIncidentTitle(isBn && item.titleBn ? item.titleBn : item.title)}
      </h3>

      <p className="text-[13px] text-[var(--ink-secondary)] line-clamp-2 mb-2.5 leading-[1.6] break-words">
        {cleanIncidentTitle(
          isBn && item.descriptionBn ? item.descriptionBn : item.description
        )}
      </p>

      {/* Location & Reporter */}
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)] mb-2.5 min-w-0">
        <span className="flex items-center gap-1.5 truncate text-[var(--ink-secondary)] font-medium min-w-0 leading-normal">
          <MapPin
            className="w-3.5 h-3.5 text-[var(--safety-critical)] shrink-0"
            strokeWidth={1.75}
          />
          <span className="truncate">{item.locationName}</span>
        </span>

        <span className="text-[11px] text-[var(--ink-muted)] font-mono shrink-0 truncate max-w-[120px]">
          {item.reportedBy}
        </span>
      </div>

      {/* Borderless Action Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(item.id, 1);
            }}
            title={isBn ? "সত্যতা সমর্থন" : "Upvote / Corroborate"}
            className="inline-flex items-center gap-1 px-2.5 min-h-[30px] rounded-full bg-[var(--safety-safe-tint)] text-[var(--safety-safe-ink)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
          >
            <ThumbsUp className="w-3 h-3 shrink-0" strokeWidth={1.75} />
            <span className="font-mono tabular-nums text-[11px]">
              {item.upvotes}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVote(item.id, -1);
            }}
            title={isBn ? "ভুয়া বা সমাধানকৃত" : "Downvote / Dispute"}
            className="inline-flex items-center gap-1 px-2.5 min-h-[30px] rounded-full bg-[var(--safety-critical-tint)] text-[var(--safety-critical-ink)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
          >
            <ThumbsDown className="w-3 h-3 shrink-0" strokeWidth={1.75} />
            <span className="font-mono tabular-nums text-[11px]">
              {item.downvotes}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleComment(item.id);
            }}
            title={isBn ? "আপডেট যোগ করুন" : "Add status update"}
            aria-label={isBn ? "মন্তব্য যোগ করুন" : "Add status update"}
            className={`inline-flex items-center justify-center w-8 h-[30px] rounded-full transition-colors cursor-pointer ${
              isCommentOpen
                ? "bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950"
                : "text-[var(--ink-secondary)] hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            title={isBn ? "ম্যাপে দেখুন" : "Center Map on Incident"}
            className="inline-flex items-center gap-1 px-2.5 min-h-[30px] rounded-full text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Crosshair
              className="w-3 h-3 text-[var(--safety-verified)] shrink-0"
              strokeWidth={1.75}
            />
            <span className="hidden sm:inline">
              {isBn ? "ম্যাপে দেখুন" : "Center"}
            </span>
          </button>

          <Link
            href={`/reports/${item.id}`}
            onClick={(e) => e.stopPropagation()}
            title={isBn ? "ওয়ার রুম দেখুন" : "Open Incident War Room"}
            className="inline-flex items-center gap-1 px-2.5 min-h-[30px] rounded-full text-xs font-semibold text-[var(--safety-verified-ink)] bg-[var(--safety-verified-tint)] hover:opacity-90 transition-opacity"
          >
            <span>{isBn ? "ওয়ার রুম" : "War room"}</span>
            <ArrowUpRight className="w-3 h-3 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      {/* Inline Comment Composer */}
      {isCommentOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2.5 pt-2.5 border-t border-[var(--hairline-map)] flex items-center gap-1.5"
        >
          <input
            type="text"
            value={commentText}
            onChange={(e) => onCommentTextChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                onPostUpdate(item.id);
              }
            }}
            placeholder={
              isBn
                ? "পরিস্থিতি আপডেট লিখুন (যেমন: পুলিশ এসেছে)"
                : "Status update (e.g. Police arrived)"
            }
            aria-label={isBn ? "পরিস্থিতি আপডেট লিখুন" : "Status update"}
            className="flex-1 min-h-[34px] px-3 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-50"
          />
          <button
            type="button"
            disabled={isSubmittingComment || !commentText.trim()}
            onClick={(e) => {
              e.stopPropagation();
              onPostUpdate(item.id);
            }}
            aria-label={isBn ? "পাঠান" : "Send"}
            className="w-8 h-8 rounded-full bg-[#C81E1E] hover:bg-[#991B1B] disabled:opacity-40 text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </article>
  );
}
