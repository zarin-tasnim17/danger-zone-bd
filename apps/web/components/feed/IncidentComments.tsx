"use client";

import React from "react";
import { Button, Divider, Input } from "antd";
import { RefreshCw, Send } from "lucide-react";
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
    <div className="pt-3 mt-3 border-t border-[#EEF1F5] space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#334155]">
          {isBn ? "ফিল্ড আপডেট ও মন্তব্য" : "Field updates"}
        </span>
        {comments.length > 0 && (
          <span
            className="text-xs text-[#475569] tabular-nums"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            {comments.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="py-2 text-xs text-[#475569] flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" strokeWidth={1.5} />
          <span>{isBn ? "আপডেট লোড হচ্ছে" : "Loading updates"}</span>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-[#475569]">
          {isBn
            ? "এখনো কোনো আপডেট নেই। প্রথম আপডেট জানান।"
            : "No field updates yet. Share the latest situation below."}
        </p>
      ) : (
        <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
          {comments.map((c, idx) => (
            <div key={c.id}>
              {idx > 0 && <Divider className="!my-1.5" />}
              <div className="space-y-0.5">
                <p className="text-xs text-[#0F172A] leading-relaxed break-words">{c.content}</p>
                <span
                  className="text-xs text-[#475569] tabular-nums block"
                  style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
                >
                  {formatRelativeTime(c.createdAt, language)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-0.5">
        <Input
          size="small"
          placeholder={isBn ? "পরিস্থিতির আপডেট লিখুন" : "Add a situation update"}
          value={commentInputText}
          onChange={(e) => onCommentInputChange(e.target.value)}
          onPressEnter={onPostComment}
          aria-label={isBn ? "পরিস্থিতির আপডেট লিখুন" : "Add a situation update"}
          className="flex-1"
        />
        <Button
          type="primary"
          size="small"
          onClick={onPostComment}
          loading={isSubmitting}
          disabled={!commentInputText.trim() || isSubmitting}
          icon={<Send className="w-3.5 h-3.5" strokeWidth={1.5} />}
          aria-label={isBn ? "আপডেট পাঠান" : "Send update"}
        />
      </div>
    </div>
  );
}
