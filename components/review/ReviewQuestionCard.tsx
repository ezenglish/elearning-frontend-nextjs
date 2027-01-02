"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { QuestionContext } from "@/components/exam-room/QuestionContext";
import { QuestionItem } from "@/components/exam-room/QuestionItem";
import { useReadingPreferences } from "@/components/exam-room/ReadingToolbar";
import { QuestionTools } from "@/components/exam-room/QuestionTools";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useProof } from "@/hooks/practice/useProof";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { reviewService } from "@/services/review.service";
import type { ReviewQuestion } from "@/types/review";

/**
 * One question outside its test. The student can answer again before seeing the
 * solution; that try is not recorded.
 */
export function ReviewQuestionCard({
  item,
  onBookmarkChange,
}: {
  item: ReviewQuestion;
  onBookmarkChange?: (saved: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [revealed, setRevealed] = useState(false);
  const proof = useProof(false);
  const { style } = useReadingPreferences();
  const [saved, setSaved] = useState(item.bookmarked);
  const [note, setNote] = useState(item.note);

  const setBookmark = async (next: boolean) => {
    setSaved(next);
    try {
      await reviewService.setBookmark(item.question_id, next);
      onBookmarkChange?.(next);
    } catch (err) {
      setSaved(!next);
      notify.error(getApiErrorMessage(err, "Chưa lưu được. Vui lòng thử lại."));
    }
  };

  const hasTranslation = Boolean(item.question_text_vi || item.explanation_vi || item.group.transcript_vi);
  const preview = item.question_text || item.group.title || "Câu nghe, mở để nghe và trả lời";

  return (
    <article data-test-name={item.test?.title || undefined} className="soft-card overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-slate-50 sm:px-5"
      >
        <span className="min-w-0">
          <span className="block text-sm text-slate-600">
            Part {item.part_no}, câu {item.question_no}
            {item.test ? `, ${item.test.title || item.test.book_title}` : ""}
            {item.wrong_count && item.wrong_count > 1 ? `, sai ${item.wrong_count} lần` : ""}
          </span>
          <span className="mt-0.5 line-clamp-2 block font-semibold text-slate-900">{preview}</span>
          {note && !open && <span className="mt-1 line-clamp-1 block text-sm text-slate-600">Ghi chú: {note}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-hover">
          {open ? "Đóng" : "Mở"}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div style={style} className="space-y-4 border-t border-border p-4 sm:p-5">
          <QuestionContext
            group={item.group}
            partNo={item.part_no}
            study
            showVi={revealed && hasTranslation}
            evidence={
              revealed
                ? {
                    questions: [item],
                    current: proof.id === item.question_id ? 0 : -1,
                    requested: proof.id === item.question_id,
                    asked: proof.asked,
                    all: false,
                    complete: true,
                  }
                : undefined
            }
          />
          <QuestionItem
            question={item}
            partNo={item.part_no}
            selectedId={selected}
            revealed={revealed}
            showVi={hasTranslation}
            onSelect={(optionId) => {
              setSelected(optionId);
              setRevealed(true);
            }}
            onShowEvidence={() => proof.toggle(item.question_id)}
            evidenceShown={proof.isShown(item.question_id)}
            tools={
              <QuestionTools
                bookmarked={saved}
                note={note}
                onBookmark={setBookmark}
                onSaveNote={async (content) => {
                  await reviewService.saveQuestionNote(item.question_id, content);
                  setNote(content.trim());
                }}
              />
            }
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {!revealed ? (
              <button type="button" className="ui-btn ui-btn-outline" onClick={() => setRevealed(true)}>
                Xem đáp án
              </button>
            ) : (
              <button
                type="button"
                className="ui-btn ui-btn-outline"
                onClick={() => {
                  setSelected(undefined);
                  setRevealed(false);
                }}
              >
                Thử lại câu này
              </button>
            )}
            {item.test && (
              <Link href={STUDENT_ROUTES.PRACTICE_BOOK(item.test.book_id)} className="ui-btn ui-btn-link">
                Mở đề có câu này
              </Link>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
