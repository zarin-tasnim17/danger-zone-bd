"use client";

import React from "react";
import Link from "next/link";
import { Button, Input, Tag, Tooltip } from "antd";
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
import { cleanIncidentTitle, getCategoryBadgeClass, getCategoryIcon } from "@/lib/incidentUtils";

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
    item.severity.toUpperCase() === "HIGH" || item.severity.toLowerCase() === "critical";
  const isMedium = item.severity.toUpperCase() === "MEDIUM";

  const CatIcon = getCategoryIcon(item.category);
  const badgeClass = getCategoryBadgeClass(item.category);

  const severityTagClass = isCritical
    ? "!bg-[#FEF2F2] !text-[#B91C1C] !border-[#FECACA]"
    : isMedium
      ? "!bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]"
      : "!bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]";

  return (
    <article
      onClick={() => onSelect(item)}
      className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
        isSelected
          ? "bg-[#EFF6FF]/60 border-[#1D4ED8] ring-1 ring-[#1D4ED8]"
          : isCritical
            ? "bg-white hover:bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1] border-l-[3px] border-l-[#C81E1E]"
            : "bg-white hover:bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]"
      }`}
    >
      {/* Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <Tag className={`!m-0 !font-semibold ${severityTagClass}`}>{severityLabel}</Tag>

          {item.sourceUrl && (
            <Tag className="!m-0 !inline-flex !items-center !gap-1 !bg-[#EFF6FF] !text-[#1D4ED8] !border-[#BFDBFE]">
              <ShieldCheck className="w-3 h-3 shrink-0" strokeWidth={1.5} />
              <span>{isBn ? "প্রেস" : "Press"}</span>
            </Tag>
          )}

          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-md border inline-flex items-center gap-1 shrink-0 ${badgeClass}`}
          >
            <CatIcon className="w-3 h-3 shrink-0" />
            <span>{categoryLabel}</span>
          </span>
        </div>

        <span
          className="text-xs text-[#475569] inline-flex items-center gap-1 shrink-0 tabular-nums"
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          <Clock className="w-3 h-3 text-[#475569]" strokeWidth={1.5} />
          <span>{relativeTime}</span>
        </span>
      </div>

      {/* Title & Description */}
      <h3 className="text-sm font-semibold text-[#0F172A] leading-snug mb-1 break-words">
        {cleanIncidentTitle(isBn && item.titleBn ? item.titleBn : item.title)}
      </h3>

      <p className="text-xs text-[#334155] line-clamp-2 mb-2.5 leading-relaxed break-words">
        {cleanIncidentTitle(isBn && item.descriptionBn ? item.descriptionBn : item.description)}
      </p>

      {/* Location & Reporter */}
      <div className="flex items-center justify-between gap-2 text-xs text-[#475569] pt-2 border-t border-[#EEF1F5] mb-2.5 min-w-0">
        <span className="flex items-center gap-1.5 truncate text-[#334155] font-medium min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" strokeWidth={1.5} />
          <span className="truncate">{item.locationName}</span>
        </span>

        <span
          className="text-xs text-[#475569] shrink-0 truncate max-w-[110px]"
          style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
        >
          {item.reportedBy}
        </span>
      </div>

      {/* Interactive Action Strip (all interactive controls stop propagation) */}
      <div
        className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[#EEF1F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <Tooltip title={isBn ? "সত্যতা সমর্থন" : "Upvote / Corroborate"}>
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onVote(item.id, 1);
              }}
              className="!inline-flex !items-center !gap-1 !text-[#065F46] !border-[#A7F3D0] !bg-[#ECFDF5] hover:!bg-[#D1FAE5]"
              icon={<ThumbsUp className="w-3 h-3" strokeWidth={1.5} />}
            >
              <span
                className="text-xs font-semibold tabular-nums"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {item.upvotes}
              </span>
            </Button>
          </Tooltip>

          <Tooltip title={isBn ? "ভুয়া বা সমাধানকৃত" : "Downvote / Dispute"}>
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onVote(item.id, -1);
              }}
              className="!inline-flex !items-center !gap-1 !text-[#B91C1C] !border-[#FECACA] !bg-[#FEF2F2] hover:!bg-[#FEE2E2]"
              icon={<ThumbsDown className="w-3 h-3" strokeWidth={1.5} />}
            >
              <span
                className="text-xs font-semibold tabular-nums"
                style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
              >
                {item.downvotes}
              </span>
            </Button>
          </Tooltip>

          <Tooltip title={isBn ? "আপডেট যোগ করুন" : "Add status update"}>
            <Button
              size="small"
              type={isCommentOpen ? "primary" : "default"}
              onClick={(e) => {
                e.stopPropagation();
                onToggleComment(item.id);
              }}
              className={
                isCommentOpen
                  ? "!bg-[#0F172A] !border-[#0F172A] !text-white"
                  : "!text-[#334155]"
              }
              icon={<MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />}
              aria-label={isBn ? "মন্তব্য যোগ করুন" : "Add status update"}
            />
          </Tooltip>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            icon={<Crosshair className="w-3 h-3 text-[#1D4ED8]" strokeWidth={1.5} />}
            title={isBn ? "ম্যাপে দেখুন" : "Center Map on Incident"}
          >
            <span className="hidden sm:inline text-xs">{isBn ? "ম্যাপে দেখুন" : "Center"}</span>
          </Button>

          <Link href={`/reports/${item.id}`} onClick={(e) => e.stopPropagation()}>
            <Button
              size="small"
              className="!text-[#1D4ED8] !border-[#BFDBFE] hover:!border-[#1D4ED8]"
              title={isBn ? "ওয়ার রুম দেখুন" : "Open Incident War Room"}
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <span>{isBn ? "ওয়ার রুম" : "War room"}</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" strokeWidth={1.5} />
              </span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Inline Comment Composer */}
      {isCommentOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] flex items-center gap-1.5"
        >
          <Input
            size="small"
            value={commentText}
            onChange={(e) => onCommentTextChange(e.target.value)}
            onPressEnter={() => onPostUpdate(item.id)}
            placeholder={
              isBn
                ? "পরিস্থিতি আপডেট লিখুন (যেমন: পুলিশ এসেছে)"
                : "Status update (e.g. Police arrived)"
            }
            aria-label={isBn ? "পরিস্থিতি আপডেট লিখুন" : "Status update"}
            className="flex-1"
          />
          <Button
            type="primary"
            size="small"
            loading={isSubmittingComment}
            disabled={isSubmittingComment || !commentText.trim()}
            onClick={(e) => {
              e.stopPropagation();
              onPostUpdate(item.id);
            }}
            icon={<Send className="w-3 h-3" strokeWidth={1.5} />}
            aria-label={isBn ? "পাঠান" : "Send"}
          />
        </div>
      )}
    </article>
  );
}
