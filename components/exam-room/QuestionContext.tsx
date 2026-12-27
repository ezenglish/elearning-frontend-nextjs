"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AudioPlayer } from "./AudioPlayer";
import { RichText } from "./RichText";
import { PART_INSTRUCTIONS } from "@/lib/exam-room";

export interface ContextGroup {
  title?: string | null;
  audio_url?: string | null;
  image_url?: string | null;
  passage_title?: string | null;
  passage_text?: string | null;
  transcript?: string | null;
  transcript_vi?: string | null;
}

/**
 * What a group of questions is about: picture, passage, audio, transcript.
 * `study` is for practice and review; a mock exam plays its audio on its own.
 * Give it a `key` per group, so the transcript closes when the group changes.
 */
export function QuestionContext({
  group,
  partNo,
  study,
  showVi = false,
}: {
  group: ContextGroup;
  partNo: number;
  study: boolean;
  showVi?: boolean;
}) {
  const [showTranscript, setShowTranscript] = useState(false);
  const instruction = PART_INSTRUCTIONS[partNo];

  return (
    <div className="space-y-5 text-[length:var(--exam-text,1rem)] text-slate-900">
      {instruction && <p className="text-base font-medium">{instruction}</p>}
      {group.title && <h2 className="text-base font-bold">{group.title}</h2>}

      {study && group.audio_url && <AudioPlayer key={group.audio_url} src={group.audio_url} />}

      {group.image_url && (
        // eslint-disable-next-line @next/next/no-img-element -- size unknown, served by the media host
        <img
          src={group.image_url}
          alt="Hình minh họa cho câu hỏi"
          className="max-h-[45dvh] max-w-full rounded-xl object-contain md:max-h-none"
        />
      )}

      {(group.passage_title || group.passage_text) && (
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-6">
          {group.passage_title && <h3 className="mb-3 font-semibold">{group.passage_title}</h3>}
          {group.passage_text && <RichText html={group.passage_text} />}
        </div>
      )}

      {study && group.transcript && (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <button
            type="button"
            aria-expanded={showTranscript}
            onClick={() => setShowTranscript(!showTranscript)}
            className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-base font-semibold hover:bg-slate-50"
          >
            Lời thoại
            <span className="inline-flex items-center gap-1 text-sm text-primary-hover">
              {showTranscript ? "Ẩn" : "Hiện"}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showTranscript ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </span>
          </button>
          {showTranscript && (
            <div className="space-y-4 border-t border-border p-4">
              <RichText html={group.transcript} />
              {showVi && group.transcript_vi && (
                <RichText html={group.transcript_vi} className="border-t border-border pt-4 text-slate-600" />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
