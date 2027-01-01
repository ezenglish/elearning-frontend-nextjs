"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { ExamRoomFooter } from "@/components/exam-room/ExamRoomFooter";
import { ExamRoomHeader } from "@/components/exam-room/ExamRoomHeader";
import { LeaveExamDialog } from "@/components/exam-room/LeaveExamDialog";
import { QuestionContext } from "@/components/exam-room/QuestionContext";
import { QuestionItem } from "@/components/exam-room/QuestionItem";
import { QuestionTools } from "@/components/exam-room/QuestionTools";
import { ReadingToolbar, useReadingPreferences } from "@/components/exam-room/ReadingToolbar";
import { QuestionNavigatorDrawer } from "@/components/exam-test/QuestionNavigatorDrawer";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { forgetPracticeTime, useAttemptRoom, type RoomMode } from "@/hooks/practice/useAttemptRoom";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { useQuestionMarks } from "@/hooks/practice/useQuestionMarks";
import { useRoomShortcuts } from "@/hooks/practice/useRoomShortcuts";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import { useLocalState } from "@/hooks/useLocalState";
import { groupHasTranslation, isListening, pickGroups, questionRange, visibleOptions } from "@/lib/exam-room";
import { notify } from "@/lib/notify";
import type { AttemptState } from "@/types/practice";

const NO_FLAGS: string[] = [];

export function MockTestClient({
  testId,
  attemptId,
  mode = "mock",
}: {
  testId: string;
  attemptId: string;
  mode?: RoomMode;
}) {
  const practice = mode === "practice";
  const router = useRouter();
  const confirm = useConfirm();
  const bookId = useParams().bookId as string;
  // Optional starting part, from the practice intro page.
  const partParam = Number(useSearchParams().get("part"));

  const { fullTest, loading, error } = useExamTest(testId, undefined, practice ? "practice" : "exam");
  const { submit } = useSubmitAttempt();
  const [submitting, setSubmitting] = useState(false);
  const { answers, selectAnswer, restoreAnswers, waitForPendingAnswers, saveError } = useAnswer(attemptId, submitting);
  const onLoaded = useCallback((state: AttemptState) => restoreAnswers(state.answers), [restoreAnswers]);
  const {
    attempt,
    error: attemptError,
    deadline,
    timeLeft,
    timeSpent,
  } = useAttemptRoom({ bookId, testId, attemptId, mode, onLoaded });
  const { marks, setBookmark, saveNote } = useQuestionMarks(testId, practice);
  const preferences = useReadingPreferences();
  const [flags, setFlags] = useLocalState(`exam-flags:${attemptId}`, NO_FLAGS);

  const groups = useMemo(() => {
    if (!fullTest || !attempt) return [];
    const kept = attempt.question_ids && new Set(attempt.question_ids);
    return pickGroups(fullTest.parts, {
      selectedParts: attempt.selected_parts,
      keep: kept ? (question) => kept.has(question.question_id) : undefined,
    });
  }, [fullTest, attempt]);

  // Until the student moves, open the chosen part, or the place they stopped at.
  const [movedTo, setMovedTo] = useState<number | null>(null);
  const startIndex = useMemo(() => {
    if (!attempt) return 0;
    const isDone = (id: string) => Boolean(attempt.answers[id]);
    const partIndex = groups.findIndex((group) => group.part_no === partParam);
    if (partIndex >= 0) return partIndex;
    const last = groups.findLastIndex((group) => group.questions.some((q) => isDone(q.question_id)));
    if (last < 0) return 0;
    const finished = groups[last].questions.every((q) => isDone(q.question_id));
    return Math.min(last + (finished ? 1 : 0), groups.length - 1);
  }, [attempt, groups, partParam]);
  const groupIndex = movedTo ?? startIndex;
  const group = groups[groupIndex];

  const [focusedId, setFocusedId] = useState<string | null>(null);
  /** Practice: the question whose proof is underlined, and how often the student asked to see it. */
  const [proof, setProof] = useState<{ id: string; asked: number } | null>(null);
  const [showAllProof, setShowAllProof] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const releaseGuard = useLeaveGuard(deadline !== null, () => setShowLeave(true));

  const goTo = (index: number) => {
    if (index < 0 || index >= groups.length) return;
    setMovedTo(index);
    setFocusedId(null);
    contentRef.current?.scrollTo({ top: 0 });
  };

  // An exam plays each recording by itself; in practice the student controls it.
  const examAudio = practice ? null : group?.audio_url;
  useEffect(() => {
    if (examAudio) audioRef.current?.play().catch(() => {}); // the browser may block autoplay
  }, [examAudio, group?.group_id]);

  const total = groups.reduce((sum, item) => sum + item.questions.length, 0);
  const answered = Object.keys(answers).length;

  const submittingRef = useRef(false);
  const handleSubmit = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setShowLeave(false);
    try {
      await waitForPendingAnswers(); // throws when an answer is not saved; saveError says so
      if (await submit(attemptId, practice ? timeSpent : undefined)) {
        forgetPracticeTime(attemptId);
        localStorage.removeItem(`exam-flags:${attemptId}`);
        await releaseGuard();
        router.replace(STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId));
      }
    } catch {
      notify.error("Chưa nộp được vì còn câu trả lời chưa lưu. Kiểm tra mạng rồi thử lại.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // A manual submit asks first when questions are still open; the timer never asks.
  const confirmSubmit = async () => {
    setShowLeave(false);
    const open = [
      total > answered && `${total - answered} câu chưa trả lời`,
      !practice && flags.length > 0 && `${flags.length} câu đánh dấu xem lại`,
    ].filter(Boolean);
    if (open.length > 0) {
      const ok = await confirm({
        title: "Nộp bài ngay?",
        description: `Bạn còn ${open.join(" và ")}. Sau khi nộp, bạn không thể sửa đáp án.`,
        confirmLabel: "Nộp bài",
        cancelLabel: "Làm tiếp",
        variant: "warning",
      });
      if (!ok) return;
    }
    handleSubmit();
  };

  // Exams only: deadline stays null in practice, which has no time limit.
  const timeUp = deadline !== null && timeLeft === 0;
  useEffect(() => {
    if (timeUp) handleSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- submit once, when the time runs out
  }, [timeUp]);

  const leaveWarnedRef = useRef(false);
  const leave = async () => {
    setLeaving(true);
    try {
      await waitForPendingAnswers();
    } catch {
      // Leaving a second time goes ahead without that answer.
      if (!leaveWarnedRef.current) {
        leaveWarnedRef.current = true;
        setLeaving(false);
        notify.error("Câu trả lời gần nhất chưa lưu được. Bấm Thoát lần nữa nếu bạn chấp nhận mất câu đó.");
        return;
      }
    }
    await releaseGuard();
    router.replace(STUDENT_ROUTES.PRACTICE_BOOK(bookId));
  };

  const questions = group?.questions ?? [];
  const isOpen = (id: string) => !practice || !answers[id];
  // The question the A/B/C/D keys answer: the one in use, else the first blank one.
  const answeredHere = practice ? questions.filter((q) => answers[q.question_id]) : [];
  const proven = answeredHere.find((q) => q.question_id === proof?.id) ?? answeredHere.at(-1);
  const current =
    questions.find((q) => q.question_id === focusedId && isOpen(q.question_id)) ??
    questions.find((q) => !answers[q.question_id]);

  // Listening in an exam moves on by itself, as on the real test day. Without a recording
  // nothing would ever end, so the student moves.
  const canMove = practice || (group !== undefined && (!isListening(group.part_no) || !examAudio));

  useRoomShortcuts(group !== undefined && !submitting, {
    onChoose: (index) => {
      const option = current && visibleOptions(group.part_no, current.options)[index];
      if (!option) return;
      selectAnswer(current.question_id, option.option_id);
      setFocusedId(null);
    },
    onPrevious: canMove ? () => goTo(groupIndex - 1) : undefined,
    onNext: canMove ? () => goTo(groupIndex + 1) : undefined,
  });

  if (attemptError || error || (fullTest && attempt && !group)) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-600" aria-hidden="true" />
        <p role="alert" className="font-medium text-red-800">
          {attemptError ?? error ?? "Đề này chưa có câu hỏi."}
        </p>
        <div className="flex gap-2">
          <Button onClick={() => router.push(STUDENT_ROUTES.PRACTICE_HOME)}>Về danh sách đề</Button>
          <Button onClick={() => window.location.reload()} variant="outline">
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !attempt || !fullTest || !group) {
    return (
      <div role="status" className="flex h-dvh items-center justify-center bg-background">
        <span className="sr-only">Đang mở bài làm...</span>
        <div className="space-y-4">
          <Skeleton className="mx-auto h-8 w-64 max-w-full" />
          <Skeleton className="mx-auto h-4 w-80 max-w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-surface text-base" style={preferences.style}>
      <ExamRoomHeader
        title={`${isListening(group.part_no) ? "Listening" : "Reading"}, câu ${questionRange(questions)}`}
        subtitle={
          attempt.mode === "retry_wrong"
            ? `Làm lại câu sai, Part ${group.part_no}`
            : attempt.skill_name
              ? `Luyện dạng câu: ${attempt.skill_name}`
            : `${practice ? "Luyện tập, " : ""}Part ${group.part_no}`
        }
        answered={answered}
        total={total}
        clock={
          practice
            ? { label: "Thời gian đã làm", seconds: timeSpent }
            : {
                label: "Thời gian còn lại",
                seconds: deadline === null ? null : timeLeft,
                urgent: deadline !== null && timeLeft <= 300,
              }
        }
        onLeave={practice ? leave : () => setShowLeave(true)}
        onSubmit={confirmSubmit}
        busy={submitting || leaving}
        mute={examAudio ? { muted, onToggle: () => setMuted(!muted) } : undefined}
      />

      {saveError && (
        <div role="alert" className="bg-red-700 px-4 py-2 text-center text-sm font-medium text-white">
          {saveError}
        </div>
      )}

      <div
        ref={contentRef}
        className="flex flex-1 flex-col overflow-y-auto bg-background md:flex-row md:overflow-hidden"
      >
        <div
          key={`context-${group.group_id}`}
          data-context-pane
          className="border-b border-border bg-surface p-4 sm:p-6 md:w-1/2 md:overflow-y-auto md:border-b-0 md:border-r lg:p-8"
        >
          <ReadingToolbar
            preferences={preferences}
            canTranslate={practice && groups.some(groupHasTranslation)}
          />
          <QuestionContext
            group={group}
            partNo={group.part_no}
            study={practice}
            // The translation gives answers away, so it waits until every question is answered.
            showVi={preferences.showVi && questions.every((q) => answers[q.question_id])}
            evidence={
              proven && {
                questions: answeredHere,
                current: answeredHere.indexOf(proven),
                asked: proof?.asked ?? 0,
                all: showAllProof,
                onAllChange: setShowAllProof,
              }
            }
          />
        </div>

        <div key={`questions-${group.group_id}`} className="space-y-6 bg-surface p-4 sm:p-6 md:w-1/2 md:overflow-y-auto lg:p-8">
          {questions.map((question) => {
            const id = question.question_id;
            const revealed = practice && Boolean(answers[id]);
            return (
              <QuestionItem
                key={id}
                question={question}
                partNo={group.part_no}
                selectedId={answers[id]}
                revealed={revealed}
                showVi={preferences.showVi}
                onSelect={(optionId) => {
                  selectAnswer(id, optionId);
                  setProof({ id, asked: proof?.asked ?? 0 });
                }}
                onShowEvidence={() => setProof({ id, asked: (proof?.asked ?? 0) + 1 })}
                disabled={submitting}
                isCurrent={questions.length > 1 && current?.question_id === id}
                onFocus={() => setFocusedId(id)}
                flagged={flags.includes(id)}
                onFlag={
                  practice
                    ? undefined
                    : (flagged) => setFlags(flagged ? [...flags, id] : flags.filter((item) => item !== id))
                }
                tools={
                  practice &&
                  marks && (
                    <QuestionTools
                      bookmarked={marks.bookmarks.includes(id)}
                      note={marks.notes[id] ?? ""}
                      onBookmark={(saved) => setBookmark(id, saved)}
                      onSaveNote={(content) => saveNote(id, content)}
                    />
                  )
                }
              />
            );
          })}
        </div>
      </div>

      {canMove && (
        <ExamRoomFooter
          onPrevious={() => goTo(groupIndex - 1)}
          onNext={() => goTo(groupIndex + 1)}
          hasPrevious={groupIndex > 0}
          hasNext={groupIndex < groups.length - 1}
          onOpenList={() => setShowList(true)}
          optionKeys={current ? visibleOptions(group.part_no, current.options).map((option) => option.option_label) : []}
        />
      )}

      <QuestionNavigatorDrawer
        isOpen={showList}
        onClose={() => setShowList(false)}
        groups={groups}
        currentGroupId={group.group_id}
        userAnswers={answers}
        flagged={practice ? undefined : flags}
        onGroupClick={goTo}
        showResult={practice}
      />

      <LeaveExamDialog
        open={showLeave}
        onOpenChange={setShowLeave}
        answered={answered}
        total={total}
        timeLeft={timeLeft}
        deadline={deadline}
        saveFailed={Boolean(saveError)}
        leaving={leaving}
        onLeave={leave}
        onSubmit={confirmSubmit}
      />

      {examAudio && (
        <audio
          key={group.group_id}
          ref={audioRef}
          src={examAudio}
          muted={muted}
          onEnded={() =>
            window.setTimeout(
              () =>
                setMovedTo((now) =>
                  (now ?? groupIndex) === groupIndex ? Math.min(groupIndex + 1, groups.length - 1) : now
                ),
              2000
            )
          }
          className="hidden"
        />
      )}
    </div>
  );
}
