"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { DirectionScreen } from "@/components/exam-room/DirectionScreen";
import { ExamRoomFooter } from "@/components/exam-room/ExamRoomFooter";
import { ExamRoomHeader } from "@/components/exam-room/ExamRoomHeader";
import { LeaveExamDialog } from "@/components/exam-room/LeaveExamDialog";
import { QuestionContext } from "@/components/exam-room/QuestionContext";
import { QuestionItem } from "@/components/exam-room/QuestionItem";
import { QuestionTools } from "@/components/exam-room/QuestionTools";
import { ReadingToolbar, useReadingPreferences } from "@/components/exam-room/ReadingToolbar";
import { SplitHandle } from "@/components/exam-room/SplitHandle";
import { WordLookup } from "@/components/exam-room/WordLookup";
import { useAudioVolume, useVolumeKeys } from "@/components/exam-room/VolumeControl";
import { QuestionNavigatorDrawer } from "@/components/exam-test/QuestionNavigatorDrawer";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { forgetPracticeTime, useAttemptRoom, type RoomMode } from "@/hooks/practice/useAttemptRoom";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { useFlags } from "@/hooks/practice/useFlags";
import { useProof } from "@/hooks/practice/useProof";
import { useQuestionMarks } from "@/hooks/practice/useQuestionMarks";
import { useShortcuts } from "@/hooks/practice/useShortcuts";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import { useLocalState } from "@/hooks/useLocalState";
import {
  DIRECTIONS,
  directionBefore,
  groupCanProve,
  groupHasTranslation,
  isListening,
  pickGroups,
  questionRange,
} from "@/lib/exam-room";
import { notify } from "@/lib/notify";
import type { AttemptState } from "@/types/practice";

const NO_DIRECTIONS: number[] = [];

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

  const { meta, fullTest, loading, error } = useExamTest(testId, undefined, practice ? "practice" : "exam");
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
  const { flags, setFlag } = useFlags(attemptId);
  const [heard, setHeard] = useLocalState(`exam-directions:${attemptId}`, NO_DIRECTIONS);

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

  const proof = useProof(preferences.showProof);
  const [showList, setShowList] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const releaseGuard = useLeaveGuard(deadline !== null, () => setShowLeave(true));

  const goTo = (index: number) => {
    if (index < 0 || index >= groups.length) return;
    setMovedTo(index);
    contentRef.current?.scrollTo({ top: 0 });
  };

  // An exam plays each recording by itself; in practice the student controls it.
  // The directions come first, unless the student already worked on this group.
  const direction =
    practice || group?.questions.some((q) => answers[q.question_id])
      ? null
      : directionBefore(groups, groupIndex, heard);
  const examAudio = practice || direction !== null ? null : group?.audio_url;
  useAudioVolume(audioRef, `${group?.group_id} ${examAudio}`);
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
        localStorage.removeItem(`exam-directions:${attemptId}`);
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
      !practice && flags.length > 0 && `${flags.length} câu gắn cờ`,
    ].filter(Boolean);
    if (open.length > 0) {
      const ok = await confirm({
        title: "Nộp bài ngay?",
        description: `Bạn còn ${open.join(" và ")}. Sau khi nộp, bạn không thể sửa đáp án.`,
        confirmLabel: "Nộp bài",
        cancelLabel: "Làm tiếp",
        variant: "submit",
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
  const answeredHere = practice ? questions.filter((q) => answers[q.question_id]) : [];
  const proven =
    answeredHere.find((q) => q.question_id === proof.id) ?? (preferences.showProof ? answeredHere.at(-1) : undefined);
  const allAnswered = questions.every((q) => answers[q.question_id]);

  // Listening in an exam moves on by itself, as on the real test day. Without a recording
  // nothing would ever end, so the student moves.
  const canMove =
    practice || (group !== undefined && direction === null && (!isListening(group.part_no) || !examAudio));

  // In practice the player has its own keys.
  const examSound = Boolean(examAudio) || direction !== null;
  const volumeKeys = useVolumeKeys();
  useShortcuts(group !== undefined && !submitting, {
    left: canMove ? () => goTo(groupIndex - 1) : undefined,
    right: canMove ? () => goTo(groupIndex + 1) : undefined,
    plus: () => preferences.setSizeIndex(preferences.sizeIndex + 1),
    minus: () => preferences.setSizeIndex(preferences.sizeIndex - 1),
    ...(examSound ? volumeKeys : {}),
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
    <div data-test-name={meta?.title} className="flex h-dvh flex-col bg-surface text-base" style={preferences.style}>
      <ExamRoomHeader
        title={
          direction !== null
            ? `Listening, hướng dẫn${direction === 0 ? "" : ` ${DIRECTIONS[direction].title}`}`
            : `${isListening(group.part_no) ? "Listening" : "Reading"}, câu ${questionRange(questions)}`
        }
        subtitle={
          attempt.mode === "retry_wrong"
            ? `Làm lại câu sai, Part ${group.part_no}`
            : attempt.skill_name
              ? `Luyện dạng câu: ${attempt.skill_name}`
            : `${practice ? "Luyện tập, " : ""}Part ${group.part_no}`
        }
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
        volume={examSound}
      />

      {saveError && (
        <div role="alert" className="bg-red-700 px-4 py-2 text-center text-sm font-medium text-white">
          {saveError}
        </div>
      )}

      {direction !== null && (
        <DirectionScreen key={direction} no={direction} onDone={() => setHeard([...heard, direction])} />
      )}

      {direction === null && (
        <div
          ref={contentRef}
          className="flex flex-1 flex-col overflow-y-auto bg-background md:flex-row md:overflow-hidden"
        >
          <div
            key={`context-${group.group_id}`}
            data-context-pane
            className="shrink-0 border-b border-border bg-surface p-4 sm:p-6 md:w-[var(--pane)] md:overflow-y-auto md:border-b-0 lg:p-8"
          >
            <ReadingToolbar
              preferences={preferences}
              canTranslate={practice && groups.some(groupHasTranslation)}
              canProve={practice && groupCanProve(group)}
            />
            <QuestionContext
              group={group}
              partNo={group.part_no}
              study={practice}
              shortcuts={!submitting}
              // The translation gives answers away, so it waits until every question is answered.
              showVi={preferences.showVi && allAnswered}
              viWaits={preferences.showVi && !allAnswered}
              evidence={
                practice
                  ? {
                      questions: answeredHere,
                      current: proven ? answeredHere.indexOf(proven) : -1,
                      requested: proven !== undefined && proven.question_id === proof.id,
                      asked: proof.asked,
                      all: preferences.showProof,
                      complete: allAnswered,
                    }
                  : undefined
              }
            />
          </div>

          <SplitHandle value={preferences.split} onChange={preferences.setSplit} />

          <div
            key={`questions-${group.group_id}`}
            className="min-w-0 flex-1 space-y-6 bg-surface p-4 sm:p-6 md:overflow-y-auto lg:p-8"
          >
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
                  onSelect={(optionId) => selectAnswer(id, optionId)}
                  onShowEvidence={() => proof.toggle(id)}
                  evidenceShown={proof.isShown(id)}
                  disabled={submitting}
                  isCurrent={questions.length > 1 && proof.isShown(id)}
                  flagged={flags.includes(id)}
                  onFlag={(flagged) => setFlag(id, flagged)}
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

      )}

      <ExamRoomFooter
        answered={answered}
        total={total}
        exam={!practice}
        move={
          canMove
            ? {
                onPrevious: () => goTo(groupIndex - 1),
                onNext: () => goTo(groupIndex + 1),
                hasPrevious: groupIndex > 0,
                hasNext: groupIndex < groups.length - 1,
                onOpenList: () => setShowList(true),
              }
            : undefined
        }
      />

      <QuestionNavigatorDrawer
        isOpen={showList}
        onClose={() => setShowList(false)}
        groups={groups}
        currentGroupId={group.group_id}
        userAnswers={answers}
        flagged={flags}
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

      {/* A real exam has no dictionary. */}
      {practice && <WordLookup />}

      {examAudio && (
        <audio
          key={group.group_id}
          ref={audioRef}
          src={examAudio}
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
