"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpenCheck, Check, ClipboardList, Layers, RotateCcw, Target } from "lucide-react";
import { StreakStrip } from "@/components/student/StreakStrip";
import { Button } from "@/components/ui/button";
import { STUDENT_ROUTES } from "@/constants/routes";
import { TONES, partTone, type Tone } from "@/constants/tones";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import type { DailyTask, StudentOverview } from "@/services/student.service";

interface Item {
  key: string;
  title: string;
  detail: string;
  icon: typeof Layers;
  tone: Tone;
  done: boolean;
  /** A page to open, or a practice to start. */
  href?: string;
  start?: () => void;
}

function resumeItem(resume: NonNullable<StudentOverview["resume"]>): Item {
  const isExam = resume.mode === "exam";
  const name =
    resume.mode === "retry_wrong"
      ? "Làm lại câu sai"
      : resume.skillName
        ? `Luyện dạng câu ${resume.skillName}`
        : "Bài luyện tập";
  return {
    key: "resume",
    title: `Làm tiếp ${resume.testTitle}`,
    detail:
      isExam && resume.remainingSeconds !== null
        ? `Bài thi thử, còn ${Math.ceil(resume.remainingSeconds / 60)} phút`
        : `${name} đang dở, đã trả lời ${resume.answered} câu`,
    icon: ClipboardList,
    tone: TONES.exam,
    done: false,
    href: (isExam ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION : STUDENT_ROUTES.PRACTICE_SESSION)(
      resume.bookId,
      resume.testId,
      resume.attemptId
    ),
  };
}

/** Today's short tasks, an unfinished attempt first, and the days studied this week. */
export function TodayPanel({ data, tasks }: { data: StudentOverview; tasks: DailyTask[] }) {
  const router = useRouter();
  const { open, opening } = useOpenAttempt();

  const toItem = (task: DailyTask): Item => {
    const base = { key: task.kind, done: task.done };
    const minutes = `khoảng ${task.minutes} phút`;
    const test = { bookId: task.bookId!, testId: task.testId! };
    switch (task.kind) {
      case "homework":
        return {
          ...base,
          title: `Nộp bài tập: ${task.homeworkTitle}`,
          detail: `${task.courseTitle}, ${minutes}`,
          icon: BookOpenCheck,
          tone: TONES.homework,
          href: `/homework/${task.assignmentId}`,
        };
      case "words":
        return {
          ...base,
          title: `Ôn ${task.target} từ vựng`,
          detail: `Từ đã tới lúc ôn lại, ${minutes}`,
          icon: Layers,
          tone: TONES.words,
          href: STUDENT_ROUTES.REVIEW_WORDS,
        };
      case "new_words":
        return {
          ...base,
          title: `Học ${task.target} từ mới`,
          detail: `Chọn một bộ thẻ, ${minutes}`,
          icon: Layers,
          tone: TONES.words,
          href: STUDENT_ROUTES.FLASHCARDS,
        };
      case "wrong":
        return {
          ...base,
          title: `Làm lại ${task.target} câu sai`,
          detail: `${task.testTitle}, ${minutes}`,
          icon: RotateCcw,
          tone: TONES.review,
          start: () => open(test, { mode: "retry_wrong", questionLimit: task.target }),
        };
      case "skill":
        return {
          ...base,
          title: `Luyện dạng câu hay sai: ${task.skillName}`,
          detail: `${task.target} câu, ${minutes}`,
          icon: Target,
          tone: TONES.exam,
          start: () => open(test, { mode: "practice", skillId: task.skillId! }),
        };
      case "part":
        return {
          ...base,
          title: `Luyện Part ${task.partNo}`,
          detail: `${task.target} câu, ${task.testTitle}, ${minutes}`,
          icon: ClipboardList,
          tone: partTone(task.partNo!),
          start: () => open(test, { mode: "practice", selectedParts: [task.partNo!] }),
        };
    }
  };

  const daily = tasks.map(toItem);
  const { resume } = data;
  // Opening that task continues the unfinished attempt, so it is listed once.
  const isTask = tasks.some(
    (task) =>
      !task.done &&
      task.testId === resume?.testId &&
      (task.kind === "wrong" ? resume?.mode === "retry_wrong" : task.kind === "skill" && task.skillName === resume?.skillName)
  );
  const items = [...(resume && !isTask ? [resumeItem(resume)] : []), ...daily];
  const next = items.find((item) => !item.done);
  const homework = data.pendingHomework[0];
  const doneCount = daily.filter((item) => item.done).length;

  return (
    <section className="soft-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-bold text-slate-900">Hôm nay</h2>
        {daily.length > 0 && (
          <p className="text-sm text-slate-600">
            Xong {doneCount}/{daily.length} việc
          </p>
        )}
      </div>
      {items.length > 0 ? (
        <>
          <ol className="mt-3 divide-y divide-border">
            {items.map((item) => (
              <li key={item.key}>
                <TaskRow item={item} disabled={opening} />
              </li>
            ))}
          </ol>
          {next ? (
            <Button
              className="mt-3 h-12 w-full text-base sm:w-auto"
              disabled={opening}
              onClick={() => (next.start ? next.start() : router.push(next.href!))}
            >
              Học tiếp
            </Button>
          ) : homework ? (
            <p className="mt-3 text-slate-600">
              Bạn đã làm xong việc hôm nay. Vẫn còn bài tập chưa nộp:{" "}
              <Link href={`/homework/${homework.assignmentId}`} className="font-semibold text-primary-hover underline">
                {homework.title}
              </Link>
              .
            </p>
          ) : (
            <p className="mt-3 text-slate-600">
              Bạn đã làm xong việc hôm nay. Muốn học thêm, hãy{" "}
              <Link href={`${STUDENT_ROUTES.PRACTICE_HOME}?tab=parts`} className="font-semibold text-primary-hover underline">
                luyện một Part
              </Link>
              .
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-slate-600">
          Chưa có bài nào để học. Việc cần làm mỗi ngày sẽ hiện ở đây khi trung tâm phát hành đề hoặc giao bài tập.
        </p>
      )}
      <div className="mt-5 border-t border-border pt-4">
        <StreakStrip streak={data.streak} />
      </div>
    </section>
  );
}

function TaskRow({ item, disabled }: { item: Item; disabled: boolean }) {
  const className = "group flex min-h-14 w-full items-center gap-3 py-2.5 text-left";
  const content = (
    <>
      <span
        data-tone={item.tone}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          item.done ? "bg-emerald-700 text-white" : "bg-tone-soft text-tone"
        }`}
      >
        {item.done ? <Check className="h-5 w-5" aria-hidden="true" /> : <item.icon className="h-5 w-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900 group-hover:text-primary-hover">{item.title}</span>
        <span className="block text-sm text-slate-600">{item.done ? "Đã xong" : item.detail}</span>
      </span>
      {!item.done && <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />}
    </>
  );
  if (item.done) return <div className="flex min-h-14 items-center gap-3 py-2.5">{content}</div>;
  return item.href ? (
    <Link href={item.href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" className={className} disabled={disabled} onClick={item.start}>
      {content}
    </button>
  );
}
