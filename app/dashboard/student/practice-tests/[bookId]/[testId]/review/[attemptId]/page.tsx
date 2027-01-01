"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { QuestionContext } from "@/components/exam-room/QuestionContext";
import { QuestionItem } from "@/components/exam-room/QuestionItem";
import { QuestionTools } from "@/components/exam-room/QuestionTools";
import { ReadingToolbar, useReadingPreferences } from "@/components/exam-room/ReadingToolbar";
import { QuestionNavigatorDrawer } from "@/components/exam-test/QuestionNavigatorDrawer";
import { TestHeader } from "@/components/exam-test/TestHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { useQuestionMarks } from "@/hooks/practice/useQuestionMarks";
import { useReview } from "@/hooks/practice/useReview";
import { answerStatus, groupHasTranslation, pickGroups } from "@/lib/exam-room";
import type { QuestionResponse } from "@/types/exam-test";

type Filter = "all" | "wrong" | "skipped" | "saved";

const EMPTY_TEXT: Record<Filter, string> = {
  all: "Bài này không có câu hỏi.",
  wrong: "Bạn không sai câu nào trong bài này.",
  skipped: "Bạn không bỏ qua câu nào.",
  saved: "Chưa có câu nào được lưu. Bấm “Lưu câu” dưới một câu để xem lại sau.",
};

export default function ReviewSessionPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const { bookId, testId, attemptId } = use(props.params);
  const router = useRouter();
  const { meta, fullTest, loading, error } = useExamTest(testId, attemptId, "review");
  const { data: attempt, loading: loadingAttempt, error: attemptError } = useReview(attemptId);
  const { marks, setBookmark, saveNote } = useQuestionMarks(testId);
  const preferences = useReadingPreferences();
  const [showList, setShowList] = useState(false);
  const [chosenFilter, setChosenFilter] = useState<Filter | null>(null);
  const [index, setIndex] = useState(0);
  /** The question whose proof is underlined, and how often the student asked to see it. */
  const [proof, setProof] = useState<{ id: string; asked: number } | null>(null);
  const [showAllProof, setShowAllProof] = useState(false);
  const { containerRef, rightPercent, dragging, startDrag } = useSplitPane();
  const contentRef = useRef<HTMLDivElement | null>(null);

  const answers = useMemo<Record<string, string>>(() => attempt?.answers ?? {}, [attempt]);
  const allGroups = useMemo(() => (fullTest ? pickGroups(fullTest.parts) : []), [fullTest]);

  const matches = useMemo(() => {
    const saved = new Set(marks?.bookmarks);
    return {
      all: () => true,
      wrong: (q: QuestionResponse) => answerStatus(q, answers) === "wrong",
      skipped: (q: QuestionResponse) => answerStatus(q, answers) === "skipped",
      saved: (q: QuestionResponse) => saved.has(q.question_id),
    } satisfies Record<Filter, (q: QuestionResponse) => boolean>;
  }, [answers, marks]);

  const counts = useMemo(() => {
    const questions = allGroups.flatMap((group) => group.questions);
    return {
      all: questions.length,
      wrong: questions.filter(matches.wrong).length,
      skipped: questions.filter(matches.skipped).length,
      saved: questions.filter(matches.saved).length,
    };
  }, [allGroups, matches]);

  // Open on the mistakes, when there are any.
  const filter = chosenFilter ?? (counts.wrong > 0 ? "wrong" : "all");
  const groups = useMemo(
    () => (fullTest ? pickGroups(fullTest.parts, { keep: matches[filter] }) : []),
    [fullTest, matches, filter]
  );

  if (loading || loadingAttempt) {
    return (
      <div role="status" className="flex h-dvh items-center justify-center bg-background">
        <span className="sr-only">Đang tải bài làm...</span>
        <div className="space-y-4">
          <Skeleton className="mx-auto h-8 w-64 max-w-full" />
          <Skeleton className="mx-auto h-4 w-80 max-w-full" />
        </div>
      </div>
    );
  }

  if (error || attemptError || !meta || !fullTest || !attempt) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-600" aria-hidden="true" />
        <p role="alert" className="font-medium text-red-800">
          {error || attemptError || "Không thể tải bài làm."}
        </p>
        <Button onClick={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(bookId))} variant="outline">
          Quay lại
        </Button>
      </div>
    );
  }

  const groupIndex = Math.min(index, Math.max(groups.length - 1, 0));
  const group = groups[groupIndex];
  const proven = group?.questions.find((q) => q.question_id === proof?.id) ?? group?.questions[0];
  // All questions of the text, also those the filter leaves out.
  const textQuestions = allGroups.find((g) => g.group_id === group?.group_id)?.questions ?? [];

  const goTo = (next: number) => {
    setIndex(next);
    contentRef.current?.scrollTo({ top: 0 });
  };

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Tất cả" },
    { value: "wrong", label: "Sai" },
    { value: "skipped", label: "Bỏ qua" },
    { value: "saved", label: "Đã lưu" },
  ];

  return (
    <div className="flex h-dvh flex-col bg-background" style={preferences.style}>
      <TestHeader
        meta={meta}
        mode="review"
        onOpenNavigator={() => setShowList(true)}
        correctCount={counts.all - counts.wrong - counts.skipped}
        wrongCount={counts.wrong}
        unansweredCount={counts.skipped}
        backRoute={STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId)}
        currentQuestion={group?.questions[0]?.question_no}
      />

      <div
        role="group"
        aria-label="Lọc câu hỏi"
        className="flex shrink-0 gap-2 overflow-x-auto border-b border-border bg-surface px-4 py-2.5"
      >
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => {
              setChosenFilter(value);
              goTo(0);
            }}
            className={`h-10 shrink-0 rounded-lg px-4 text-sm font-semibold tabular-nums ${
              filter === value ? "bg-primary-light text-primary-hover" : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {label} ({counts[value]})
          </button>
        ))}
      </div>

      {!group ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="max-w-sm text-slate-700">{EMPTY_TEXT[filter]}</p>
          {filter !== "all" && (
            <Button variant="outline" onClick={() => setChosenFilter("all")}>
              Xem tất cả câu
            </Button>
          )}
        </div>
      ) : (
        <>
          <div
            ref={(node) => {
              containerRef.current = node;
              contentRef.current = node;
            }}
            className="flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden"
          >
            <div
              key={`context-${group.group_id}`}
              data-context-pane
              style={{ "--pane": `${100 - rightPercent}%` } as React.CSSProperties}
              className="shrink-0 bg-surface p-4 md:w-[var(--pane)] md:overflow-y-auto md:p-6"
            >
              <ReadingToolbar preferences={preferences} canTranslate={allGroups.some(groupHasTranslation)} />
              <p className="mb-3 text-sm font-semibold text-slate-600">Part {group.part_no}</p>
              <QuestionContext
                group={group}
                partNo={group.part_no}
                study
                showVi={preferences.showVi}
                evidence={
                  proven && {
                    questions: textQuestions,
                    current: textQuestions.findIndex((q) => q.question_id === proven.question_id),
                    asked: proof?.asked ?? 0,
                    all: showAllProof,
                    onAllChange: setShowAllProof,
                  }
                }
              />
            </div>
            <div
              aria-hidden="true"
              className={`hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center md:flex ${
                dragging ? "bg-primary" : "bg-slate-200 hover:bg-blue-400"
              }`}
              onMouseDown={startDrag}
            >
              <GripVertical className="h-3 w-3 text-slate-500" />
            </div>
            <div
              key={`questions-${group.group_id}-${filter}`}
              className="min-w-0 flex-1 space-y-6 bg-surface p-4 md:overflow-y-auto md:p-6"
            >
              {group.questions.map((question) => (
                <QuestionItem
                  key={question.question_id}
                  question={question}
                  partNo={group.part_no}
                  selectedId={answers[question.question_id]}
                  revealed
                  showSkipped
                  isCurrent={group.questions.length > 1 && proven?.question_id === question.question_id}
                  onShowEvidence={() => setProof({ id: question.question_id, asked: (proof?.asked ?? 0) + 1 })}
                  showVi={preferences.showVi}
                  tools={
                    marks && (
                      <QuestionTools
                        bookmarked={marks.bookmarks.includes(question.question_id)}
                        note={marks.notes[question.question_id] ?? ""}
                        onBookmark={(saved) => setBookmark(question.question_id, saved)}
                        onSaveNote={(content) => saveNote(question.question_id, content)}
                      />
                    )
                  }
                />
              ))}
            </div>
          </div>

          <footer className="flex shrink-0 items-center justify-between border-t border-border bg-surface px-4 py-2.5">
            <Button variant="outline" className="h-11" onClick={() => goTo(groupIndex - 1)} disabled={groupIndex === 0}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Trước
            </Button>
            <span className="text-sm tabular-nums text-slate-600">
              {groupIndex + 1} / {groups.length}
            </span>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => goTo(groupIndex + 1)}
              disabled={groupIndex === groups.length - 1}
            >
              Tiếp
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </footer>
        </>
      )}

      <QuestionNavigatorDrawer
        isOpen={showList}
        onClose={() => setShowList(false)}
        groups={groups}
        currentGroupId={group?.group_id}
        userAnswers={answers}
        onGroupClick={goTo}
        showResult
        finished
      />
    </div>
  );
}

/** Lets the student drag the border between the passage and the questions. */
function useSplitPane() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rightPercent, setRightPercent] = useState(50);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    const move = (event: MouseEvent) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;
      const percent = ((box.right - event.clientX) / box.width) * 100;
      setRightPercent(Math.max(25, Math.min(75, percent)));
    };
    const stop = () => setDragging(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", stop);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", stop);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [dragging]);

  const startDrag = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    setDragging(true);
  }, []);

  return { containerRef, rightPercent, dragging, startDrag };
}
