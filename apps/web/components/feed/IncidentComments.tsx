"use client";

import React from "react";
import { RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { formatRelativeTime, type IncidentComment } from "./feedTypes";

interface IncidentCommentsProps {
  incidentId: string;
  isBn: boolean;
  language: "en" | "bn";
  comments: IncidentComment[];
  isLoading: boolean;
  commentInputText: string;
  onCommentInputChange: (val: string) => void;
  onPostComment: () => void;
  isSubmitting: boolean;
}

export default function IncidentComments({
  isBn,
  language,
  comments,
  isLoading,
  commentInputText,
  onCommentInputChange,
  onPostComment,
  isSubmitting,
}: IncidentCommentsProps) {
  return (
    <div className="pt-3.5 mt-3.5 border-t border-[var(--hairline)] space-y-3">
      <div className="flex items-center justify-between">
        <span
          className={`text-xs font-semibold text-[var(--ink-secondary)] ${
            isBn ? "leading-[1.55]" : ""
          }`}
        >
          {isBn ? "ফিল্ড আপডেট ও মন্তব্য" : "Field updates"}
        </span>
        {comments.length > 0 && (
          <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
            {comments.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="py-2 text-xs text-[var(--ink-secondary)] flex items-center gap-2">
          <RefreshCw
            className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]"
            strokeWidth={1.75}
          />
          <span className={isBn ? "leading-[1.55]" : ""}>
            {isBn ? "আপডেট লোড হচ্ছে" : "Loading updates"}
          </span>
        </div>
      ) : comments.length === 0 ? (
        <p
          className={`text-xs text-[var(--ink-muted)] ${
            isBn ? "leading-[1.6]" : "leading-relaxed"
          }`}
        >
          {isBn
            ? "এখনো কোনো আপডেট নেই। প্রথম আপডেট জানান।"
            : "No field updates yet. Share the latest situation below."}
        </p>
      ) : (
        <div className="max-h-44 overflow-y-auto divide-y divide-[var(--hairline)] pr-1">
          {comments.map((c) => (
            <div key={c.id} className="py-2 first:pt-0 last:pb-0 space-y-0.5">
              <p
                className={`text-xs text-[var(--ink-primary)] break-words ${
                  isBn ? "leading-[1.6]" : "leading-relaxed"
                }`}
              >
                {c.content}
              </p>
              <span className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums block">
                {formatRelativeTime(c.createdAt, language)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-0.5">
        <Input
          type="text"
          placeholder={
            isBn ? "পরিস্থিতির আপডেট লিখুন..." : "Add a situation update..."
          }
          value={commentInputText}
          onChange={(e) => onCommentInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onPostComment();
            }
          }}
          aria-label={isBn ? "পরিস্থিতির আপডেট লিখুন" : "Add a situation update"}
          className={`flex-1 min-h-[38px] rounded-full border-0 bg-[var(--surface-recessed)] px-3.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] shadow-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
            isBn ? "leading-[1.5]" : ""
          }`}
        />
        <Button
          type="button"
          onClick={onPostComment}
          disabled={!commentInputText.trim() || isSubmitting}
          aria-label={isBn ? "আপডেট পাঠান" : "Send update"}
          className="rounded-full min-h-[38px] px-3.5 bg-[#09090B] hover:bg-[#27272A] text-white shrink-0"
        >
          {isSubmitting ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
          ) : (
            <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
          )}
        </Button>
      </div>
    </div>
  );
}
