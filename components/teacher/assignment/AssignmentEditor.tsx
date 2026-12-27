"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Layers,
  List,
  Pencil,
  Send,
  TriangleAlert,
} from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { AudioPlayer } from "@/components/exam-room/AudioPlayer";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import Field from "@/components/ui/field";
import Modal from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import { getApiErrorMessage, notifyApiError } from "@/lib/api-error";
import {
  flatQuestions,
  getPartKind,
  missingInQuestion,
  optionLabels,
  outline,
  partLabel,
  toDraft,
  type GroupEntry,
  type PastedQuestion,
  type QuestionDraft,
} from "@/lib/homework";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { FullAssignment, FullPart, FullQuestion, QuestionContentRequest } from "@/types/assignment.type";
import AssignmentPreview from "./AssignmentPreview";
import EditorOutline, { groupTitle, QuestionNumbers, type Selection } from "./EditorOutline";
import GroupForm, { groupErrors, type GroupDraft } from "./GroupForm";
import InfoDialog from "./InfoDialog";
import PartPicker, { NO_PARTS, partChoiceError, toPartRequests } from "./PartPicker";
import PasteDialog from "./PasteDialog";
import QuestionForm, { isValidScore } from "./QuestionForm";
import { assignmentsPath } from "./shared";
import { useSession } from "./useSession";

/** What the centre column is editing, with the values it started from. */
type Editing =
  | { type: "question"; draft: QuestionDraft; saved: string }
  | { type: "group"; draft: GroupDraft; saved: string }
  | null;

type DialogName = "info" | "paste" | "check" | "publish" | "outline" | "addPart" | null;

const toRequest = (draft: QuestionDraft): QuestionContentRequest => ({
  questionText: draft.text.trim(),
  explanation: draft.explanation.trim(),
  score: Number(draft.score.replace(",", ".")),
  options: draft.options.map((option) => ({
    label: option.label,
    text: option.text.trim(),
    isCorrect: option.label === draft.correct,
  })),
});

const blankQuestion = (options: number): QuestionContentRequest => ({
  questionText: "",
  explanation: "",
  score: 1,
  options: optionLabels(options).map((label) => ({ label, text: "", isCorrect: false })),
});

const fromPasted = (question: PastedQuestion, options: number): QuestionContentRequest => ({
  questionText: question.text.trim(),
  explanation: question.explanation.trim(),
  score: 1,
  options: (question.options.length
    ? question.options
    : optionLabels(options).map((label) => ({ label, text: "" }))
  ).map((option) => ({ ...option, isCorrect: option.label === question.correct })),
});

function startEditing(assignment: FullAssignment, selection: Selection | null): Editing {
  const parts = outline(assignment);
  if (selection?.type === "question") {
    const entry = flatQuestions(parts).find((item) => item.question.question_id === selection.id);
    if (!entry) return null;
    const draft = toDraft(entry.question, getPartKind(entry.part));
    return { type: "question", draft, saved: JSON.stringify(draft) };
  }
  if (selection?.type === "group") {
    const part = parts.find((item) => item.part.part_id === selection.partId);
    if (!part) return null;
    const group = part.groups.find((item) => item.group.group_id === selection.groupId)?.group;
    const kind = getPartKind(part.part);
    const draft: GroupDraft = {
      title: group ? group.title ?? "" : `${kind.unit} ${part.groups.length + 1}`,
      audioUrl: group?.audio_url ?? "",
      imageUrl: group?.image_url ?? "",
      instructions: group?.instructions ?? "",
      count: kind.defaultCount,
    };
    return { type: "group", draft, saved: JSON.stringify(draft) };
  }
  return null;
}

/** Where to continue: the first unfinished question, else the first thing there is. */
function firstSelection(assignment: FullAssignment): Selection | null {
  const parts = outline(assignment);
  const questions = flatQuestions(parts);
  const next = questions.find((entry) => missingInQuestion(entry).length) ?? questions[0];
  if (next) return { type: "question", id: next.question.question_id };
  if (!parts.length) return null;
  const { part, groups } = parts[0];
  return { type: "group", partId: part.part_id, groupId: groups[0]?.group.group_id };
}

export default function AssignmentEditor({
  courseId,
  sessionId,
  assignmentId,
  startInPreview,
}: {
  courseId: string;
  sessionId: string;
  assignmentId: string;
  startInPreview: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const session = useSession(courseId, sessionId);
  const listPath = assignmentsPath(courseId, sessionId);

  const [assignment, setAssignment] = useState<FullAssignment | null>(null);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [dialog, setDialog] = useState<DialogName>(null);
  const [renaming, setRenaming] = useState<FullPart | null>(null);
  const [preview, setPreview] = useState(startInPreview);

  const open = useCallback((data: FullAssignment, next: Selection | null) => {
    setAssignment(data);
    setSelection(next);
    setEditing(startEditing(data, next));
    setShowErrors(false);
  }, []);

  const load = useCallback(
    () =>
      assignmentService
        .getFull(assignmentId)
        .then((data) => {
          open(data, firstSelection(data));
          setError("");
        })
        .catch((err) => setError(getApiErrorMessage(err, "Không tải được bài tập."))),
    [assignmentId, open]
  );
  useEffect(() => {
    void load();
  }, [load]);

  const parts = useMemo(() => (assignment ? outline(assignment) : []), [assignment]);
  const questions = useMemo(() => flatQuestions(parts), [parts]);
  const problems = useMemo(
    () =>
      questions
        .map((entry) => ({ entry, missing: missingInQuestion(entry) }))
        .filter((item) => item.missing.length > 0),
    [questions]
  );
  const unfinished = useMemo(
    () => new Set(problems.map((item) => item.entry.question.question_id)),
    [problems]
  );

  const index =
    selection?.type === "question"
      ? questions.findIndex((entry) => entry.question.question_id === selection.id)
      : -1;
  const current = index >= 0 ? questions[index] : null;
  const currentGroup: GroupEntry | undefined = parts
    .flatMap((part) => part.groups)
    .find(({ group }) =>
      current
        ? group.group_id === current.group.group_id
        : selection?.type === "group" && group.group_id === selection.groupId
    );
  const currentPart = parts.find(({ part }) =>
    current ? part.part_id === current.part.part_id : selection?.type === "group" && part.part_id === selection.partId
  )?.part;
  const kind = currentPart ? getPartKind(currentPart) : null;
  const isNewGroup = selection?.type === "group" && !selection.groupId;
  const dirty = Boolean(editing && JSON.stringify(editing.draft) !== editing.saved);
  const published = Boolean(assignment?.is_published);

  const markSaved = () =>
    setSavedAt(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));

  /** Runs one change to the server. Resolves to false after showing what failed. */
  const run = async (action: () => Promise<void>, failed: string) => {
    setBusy(true);
    try {
      await action();
      return true;
    } catch (err) {
      notifyApiError(err, failed);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const reload = async (pick: (data: FullAssignment) => Selection | null) => {
    const data = await assignmentService.getFull(assignmentId);
    open(data, pick(data));
    markSaved();
  };

  /**
   * Saves the open question or group. Returns the assignment as it is now, or
   * null when it could not be saved and the user should stay.
   */
  const save = async (): Promise<FullAssignment | null> => {
    if (!assignment || !editing || !dirty) return assignment;

    if (editing.type === "group") {
      if (isNewGroup) {
        const discard = await confirm({
          title: `Bỏ ${kind?.unit.toLowerCase() ?? "nhóm"} đang nhập?`,
          description: "Phần này chưa được tạo. Nếu rời đi, nội dung vừa nhập sẽ mất.",
          confirmLabel: "Bỏ và rời đi",
          cancelLabel: "Ở lại",
          variant: "warning",
        });
        return discard ? assignment : null;
      }
      if (Object.values(groupErrors(editing.draft)).some(Boolean)) {
        setShowErrors(true);
        return null;
      }
    } else if (!isValidScore(editing.draft.score)) {
      notify.error("Điểm của câu phải là số từ 0 đến 999.");
      return null;
    }

    let next = assignment;
    const mapGroups = (change: (group: GroupEntry["group"]) => GroupEntry["group"]): FullAssignment => ({
      ...assignment,
      assignment_parts: assignment.assignment_parts.map((part) => ({
        ...part,
        question_groups: part.question_groups.map(change),
      })),
    });

    const done = await run(async () => {
      if (editing.type === "question" && selection?.type === "question") {
        const saved: FullQuestion = await assignmentService.saveQuestionContent(
          selection.id,
          toRequest(editing.draft)
        );
        next = mapGroups((group) => ({
          ...group,
          assignment_questions: group.assignment_questions.map((question) =>
            question.question_id === selection.id ? { ...question, ...saved } : question
          ),
        }));
      } else if (editing.type === "group" && selection?.type === "group" && selection.groupId) {
        const { draft } = editing;
        await assignmentService.updateQuestionGroup(selection.groupId, {
          title: draft.title.trim(),
          instructions: draft.instructions.trim(),
          audioUrl: draft.audioUrl.trim(),
          imageUrl: draft.imageUrl.trim(),
        });
        next = mapGroups((group) =>
          group.group_id === selection.groupId
            ? {
                ...group,
                title: draft.title.trim(),
                instructions: draft.instructions.trim(),
                audio_url: draft.audioUrl.trim() || null,
                image_url: draft.imageUrl.trim() || null,
              }
            : group
        );
      }
      open(next, selection);
      markSaved();
    }, "Chưa lưu được. Kiểm tra kết nối mạng rồi thử lại.");
    return done ? next : null;
  };

  /** Moves to another question or group; what was typed is saved first. */
  const go = async (target: Selection) => {
    if (busy) return;
    const data = await save();
    if (!data) return;
    setDialog((name) => (name === "outline" || name === "check" ? null : name));
    open(data, target);
  };

  const release = useLeaveGuard(dirty, () => void leave());
  const leave = async () => {
    if (busy || !(await save())) return;
    await release();
    router.push(listPath);
  };

  const saveAndNext = async () => {
    if (!current) return;
    const next = questions[index + 1];
    if (next) await go({ type: "question", id: next.question.question_id });
    else if (await save()) {
      if (problems.some((item) => item.entry !== current)) setDialog("check");
      else notify.success("Đã lưu câu cuối cùng.");
    }
  };

  const saveOnly = async () => {
    if (await save()) notify.success("Đã lưu.");
  };

  /** Creates the group being typed, with empty or pasted questions. */
  const createGroup = async (pasted?: PastedQuestion[]) => {
    if (editing?.type !== "group" || !currentPart || !kind) return false;
    if (Object.values(groupErrors(editing.draft)).some(Boolean)) {
      setShowErrors(true);
      setDialog(null);
      return false;
    }
    const { draft } = editing;
    const siblings = parts.find((item) => item.part.part_id === currentPart.part_id)?.groups ?? [];
    return run(async () => {
      const group = await assignmentService.createQuestionGroup(currentPart.part_id, {
        title: draft.title.trim(),
        instructions: draft.instructions.trim(),
        audioUrl: draft.audioUrl.trim() || undefined,
        imageUrl: draft.imageUrl.trim() || undefined,
        orderIndex: Math.max(0, ...siblings.map((item) => item.group.order_index)) + 1,
      });
      const created = await assignmentService
        .createQuestions(
          group.id,
          pasted
            ? pasted.map((question) => fromPasted(question, kind.options))
            : Array.from({ length: draft.count }, () => blankQuestion(kind.options))
        )
        .catch((err) => {
          // The group exists: open it, so a second try adds to it.
          notifyApiError(err, "Đã tạo nhóm nhưng chưa thêm được câu hỏi. Vui lòng thêm lại.");
          return [];
        });
      await reload(() =>
        created.length
          ? { type: "question", id: created[0].question_id }
          : { type: "group", partId: currentPart.part_id, groupId: group.id }
      );
    }, "Chưa tạo được. Vui lòng thử lại.");
  };

  const addQuestions = async (groupId: string, items: QuestionContentRequest[]) => {
    if (busy || !(await save())) return false;
    return run(async () => {
      const created = await assignmentService.createQuestions(groupId, items);
      await reload(() => ({ type: "question", id: created[0].question_id }));
      setDialog((name) => (name === "outline" ? null : name));
    }, "Chưa thêm được câu hỏi. Vui lòng thử lại.");
  };

  const addPasted = (pasted: PastedQuestion[]) => {
    if (isNewGroup) return createGroup(pasted);
    if (!currentGroup || !kind) return Promise.resolve(false);
    return addQuestions(currentGroup.group.group_id, pasted.map((item) => fromPasted(item, kind.options)));
  };

  const deleteQuestion = async () => {
    if (!current) return;
    const confirmed = await confirm({
      title: `Xóa câu ${current.no}?`,
      description: published
        ? "Câu hỏi, đáp án và câu trả lời của học viên cho câu này sẽ bị xóa. Bạn không khôi phục lại được."
        : "Câu hỏi và các đáp án sẽ bị xóa. Bạn không khôi phục lại được.",
      confirmLabel: "Xóa câu",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    const neighbour = questions[index + 1] ?? questions[index - 1];
    await run(async () => {
      await assignmentService.deleteQuestion(current.question.question_id);
      await reload((data) =>
        neighbour ? { type: "question", id: neighbour.question.question_id } : firstSelection(data)
      );
    }, "Chưa xóa được câu hỏi. Vui lòng thử lại.");
  };

  const deleteGroup = async (entry: GroupEntry) => {
    const confirmed = await confirm({
      title: `Xóa ${entry.group.title || "nhóm câu"}?`,
      description: `File nghe, đoạn văn và ${entry.questions.length} câu hỏi bên trong sẽ bị xóa. Bạn không khôi phục lại được.`,
      confirmLabel: "Xóa",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    await run(async () => {
      await assignmentService.deleteQuestionGroup(entry.group.group_id);
      await reload(firstSelection);
    }, "Chưa xóa được. Vui lòng thử lại.");
  };

  const deletePart = async (part: FullPart) => {
    if (!(await save())) return;
    const count = questions.filter((entry) => entry.part.part_id === part.part_id).length;
    const confirmed = await confirm({
      title: `Xóa ${partLabel(part)}?`,
      description: count
        ? `${count} câu hỏi trong phần này sẽ bị xóa theo. Bạn không khôi phục lại được.`
        : "Phần này chưa có câu hỏi nào.",
      confirmLabel: "Xóa Part",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    await run(async () => {
      await assignmentService.deletePart(part.part_id);
      await reload(firstSelection);
    }, "Chưa xóa được Part. Vui lòng thử lại.");
  };

  const openPublish = async () => {
    const data = await save();
    if (!data) return;
    const all = flatQuestions(outline(data));
    setDialog(!all.length || all.some((entry) => missingInQuestion(entry).length) ? "check" : "publish");
  };

  const openPreview = async () => {
    if (await save()) setPreview(true);
  };

  const publish = () =>
    run(async () => {
      await assignmentService.publish(assignmentId);
      setAssignment((data) => data && { ...data, is_published: true });
      setDialog(null);
      notify.success("Đã xuất bản. Học viên làm được bài này rồi.");
    }, "Chưa xuất bản được. Vui lòng thử lại.");

  const frame = (children: React.ReactNode) => (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giáo viên"
      title="Soạn bài tập"
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      layout="bare"
    >
      {children}
    </DashboardLayout>
  );

  if (!assignment) {
    return frame(
      <div className="mx-auto max-w-[820px] space-y-4 p-6">
        {error ? (
          <>
            <ErrorState message={error} onRetry={() => void load()} />
            <Button variant="outline" onClick={() => router.push(listPath)}>Về danh sách bài tập</Button>
          </>
        ) : (
          <div role="status" className="space-y-4">
            <span className="sr-only">Đang tải bài tập...</span>
            <Skeleton className="h-16" />
            <Skeleton className="h-96" />
          </div>
        )}
      </div>
    );
  }

  if (preview) return frame(<AssignmentPreview assignment={assignment} onClose={() => setPreview(false)} />);

  const outlineView = (
    <EditorOutline
      parts={parts}
      unfinished={unfinished}
      selection={selection}
      onSelect={(target) => void go(target)}
      onAddQuestion={(groupId) => {
        const entry = parts.find((part) => part.groups.some((item) => item.group.group_id === groupId));
        if (entry) void addQuestions(groupId, [blankQuestion(getPartKind(entry.part).options)]);
      }}
      onAddPart={async () => {
        if (await save()) setDialog("addPart");
      }}
      onRenamePart={async (part) => {
        if (!(await save())) return;
        setDialog(null);
        setRenaming(part);
      }}
      onDeletePart={(part) => void deletePart(part)}
    />
  );

  const status = busy ? "Đang lưu..." : dirty ? "Có thay đổi chưa lưu" : savedAt ? `Đã lưu lúc ${savedAt}` : "";
  const next = questions[index + 1];

  return frame(
    <>
      <div
        className="flex h-dvh flex-col bg-[var(--background)]"
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
          event.preventDefault();
          if (current) void saveAndNext();
          else if (isNewGroup) void createGroup();
          else if (editing) void saveOnly();
        }}
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-border bg-white px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5">
          <button type="button" onClick={() => void leave()} aria-label="Về danh sách bài tập" className="ui-btn ui-btn-ghost ui-btn-icon shrink-0">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h1 className="truncate font-semibold text-slate-900">{assignment.title}</h1>
              <button type="button" onClick={() => setDialog("info")} aria-label="Sửa thông tin bài tập" title="Sửa thông tin" className="focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100">
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className={`ui-badge hidden sm:inline-flex ${published ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                {published ? "Đã xuất bản" : "Bản nháp"}
              </span>
            </div>
            <p className="truncate text-sm text-slate-600">
              <span className="hidden sm:inline">
                {[session.courseTitle, session.name].filter(Boolean).join(", ")}
                {status ? ". " : ""}
              </span>
              <span role="status" className={dirty ? "text-amber-800" : "text-green-800"}>{status}</span>
              {status ? null : (
                <span className="sm:hidden">
                  {questions.length - problems.length}/{questions.length} câu xong
                </span>
              )}
            </p>
          </div>
          <Button variant="outline" className="hidden sm:inline-flex" disabled={busy} onClick={() => void openPreview()}>
            <Eye className="h-5 w-5" aria-hidden="true" />
            Xem trước
          </Button>
          <button type="button" aria-label="Xem trước" onClick={() => void openPreview()} className="ui-btn ui-btn-ghost ui-btn-icon shrink-0 sm:hidden">
            <Eye className="h-5 w-5" aria-hidden="true" />
          </button>
          {!published ? (
            <Button className="max-sm:h-10 max-sm:px-3.5 max-sm:text-sm" disabled={busy} onClick={() => void openPublish()}>
              Xuất bản
            </Button>
          ) : problems.length ? (
            <Button variant="outline" className="max-sm:h-10 max-sm:px-3.5 max-sm:text-sm" onClick={() => setDialog("check")}>
              <TriangleAlert className="h-5 w-5 text-amber-800" aria-hidden="true" />
              Còn {problems.length} câu thiếu
            </Button>
          ) : null}
        </header>

        <div className="flex min-h-0 flex-1">
          <aside aria-label="Danh sách câu hỏi" className="hidden w-80 shrink-0 overflow-y-auto border-r border-border bg-white p-5 lg:block">
            {outlineView}
          </aside>
          <main
            key={JSON.stringify(selection)}
            className="min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
          >
            <div className="mx-auto max-w-[820px] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{currentPart ? partLabel(currentPart) : "Chưa có Part"}</p>
                  <p className="text-sm text-slate-600">
                    {currentGroup ? groupTitle(currentGroup.group, currentGroup.questions) : ""}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setDialog("outline")}>
                  <List className="h-4 w-4" aria-hidden="true" />
                  Danh sách câu
                </Button>
                {current && currentGroup ? (
                  <div className="flex w-full flex-wrap gap-2">
                    <QuestionNumbers
                      questions={currentGroup.questions}
                      currentId={current.question.question_id}
                      unfinished={unfinished}
                      onSelect={(id) => void go({ type: "question", id })}
                    />
                  </div>
                ) : null}
              </div>

              {published ? (
                <p className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
                  Bài đã xuất bản. Học viên thấy thay đổi ngay khi bạn lưu.
                </p>
              ) : null}

              {current && editing?.type === "question" && kind && currentGroup ? (
                <>
                  <section className="soft-card space-y-4 p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900">
                          {groupTitle(currentGroup.group, currentGroup.questions)}
                        </h2>
                        <p className="text-sm text-slate-600">
                          {partLabel(current.part)}.{" "}
                          {current.group.audio_url || current.group.image_url || current.group.instructions
                            ? "Phần dưới đây dùng chung cho các câu trong nhóm."
                            : "Chưa có file nghe, hình hay đoạn văn dùng chung."}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => void go({ type: "group", partId: current.part.part_id, groupId: current.group.group_id })}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Sửa
                      </Button>
                    </div>
                    {current.group.audio_url ? <AudioPlayer key={current.group.audio_url} src={current.group.audio_url} /> : null}
                    {current.group.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={current.group.image_url} alt="Hình dùng chung của nhóm câu" className="max-h-64 rounded-xl border border-border object-contain" />
                    ) : null}
                    {current.group.instructions ? (
                      <p className="max-h-60 overflow-y-auto whitespace-pre-line text-slate-800">{current.group.instructions}</p>
                    ) : null}
                  </section>
                  <QuestionForm
                    no={current.no}
                    kind={kind}
                    draft={editing.draft}
                    onChange={(draft) => setEditing({ ...editing, draft })}
                    onCopy={() => {
                      if (!isValidScore(editing.draft.score)) return notify.error("Điểm của câu phải là số từ 0 đến 999.");
                      void addQuestions(current.group.group_id, [toRequest(editing.draft)]);
                    }}
                    onDelete={() => void deleteQuestion()}
                  />
                </>
              ) : editing?.type === "group" && kind ? (
                <GroupForm
                  kind={kind}
                  heading={isNewGroup ? `${kind.unit} mới` : `Sửa ${currentGroup?.group.title || kind.unit.toLowerCase()}`}
                  draft={editing.draft}
                  isNew={isNewGroup}
                  showErrors={showErrors}
                  onChange={(draft) => setEditing({ ...editing, draft })}
                  onDelete={currentGroup ? () => void deleteGroup(currentGroup) : undefined}
                  onPaste={() => {
                    if (Object.values(groupErrors(editing.draft)).some(Boolean)) setShowErrors(true);
                    else setDialog("paste");
                  }}
                />
              ) : (
                <div className="soft-card flex flex-col items-center p-10 text-center">
                  <Layers className="h-10 w-10 text-slate-400" aria-hidden="true" />
                  <h2 className="mt-3 text-lg font-bold text-slate-900">Bài tập chưa có Part nào</h2>
                  <p className="mb-5 text-sm text-slate-600">Chọn Part trước, sau đó thêm câu hỏi vào từng Part.</p>
                  <Button onClick={() => setDialog("addPart")}>Thêm Part</Button>
                </div>
              )}
            </div>
          </main>
        </div>

        {editing ? (
          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            {current ? (
              <>
                <Button
                  variant="outline"
                  className="max-sm:w-12 max-sm:px-0"
                  aria-label="Câu trước"
                  disabled={busy || index === 0}
                  onClick={() => void go({ type: "question", id: questions[index - 1].question.question_id })}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  <span className="hidden sm:inline">Câu trước</span>
                </Button>
                <p className="hidden text-sm text-slate-600 lg:block">
                  <kbd className="rounded-md border border-border bg-slate-50 px-1.5 py-0.5 font-sans">Ctrl</kbd>{" "}
                  <kbd className="rounded-md border border-border bg-slate-50 px-1.5 py-0.5 font-sans">Enter</kbd>{" "}
                  {next ? "lưu và sang câu tiếp" : "lưu câu này"}
                </p>
                <Button className="max-sm:flex-1" disabled={busy} onClick={() => void saveAndNext()}>
                  {next ? `Lưu, sang câu ${next.no}` : `Lưu câu ${current.no}`}
                  {next ? <ChevronRight className="h-5 w-5" aria-hidden="true" /> : null}
                </Button>
              </>
            ) : isNewGroup && kind && editing.type === "group" ? (
              <>
                <Button
                  variant="outline"
                  disabled={busy || questions.length === 0}
                  onClick={() => void go(firstSelection(assignment) as Selection)}
                >
                  Hủy
                </Button>
                <Button className="max-sm:flex-1" disabled={busy} onClick={() => void createGroup()}>
                  Tạo {kind.unit.toLowerCase()} và {editing.draft.count} câu
                </Button>
              </>
            ) : (
              <>
                <span />
                <Button className="max-sm:flex-1" disabled={busy || !dirty} onClick={() => void saveOnly()}>Lưu</Button>
              </>
            )}
          </footer>
        ) : null}
      </div>

      {dialog === "outline" ? (
        <Modal title="Danh sách câu" icon={List} onClose={() => setDialog(null)}>
          {outlineView}
        </Modal>
      ) : null}
      {dialog === "info" ? (
        <InfoDialog
          assignmentId={assignmentId}
          initial={{
            title: assignment.title,
            description: assignment.description ?? "",
            assignmentType: assignment.assignment_type,
          }}
          onClose={() => setDialog(null)}
          onSaved={(form) =>
            setAssignment({
              ...assignment,
              title: form.title,
              description: form.description,
              assignment_type: form.assignmentType,
            })
          }
        />
      ) : null}
      {dialog === "paste" ? <PasteDialog onAdd={addPasted} onClose={() => setDialog(null)} /> : null}
      {dialog === "addPart" ? (
        <AddPartDialog
          assignmentId={assignmentId}
          used={parts.map((item) => item.part.part_no)}
          onClose={() => setDialog(null)}
          onAdded={(partId) => reload(() => ({ type: "group", partId }))}
        />
      ) : null}
      {renaming ? (
        <RenamePartDialog
          part={renaming}
          onClose={() => setRenaming(null)}
          onSaved={() => reload(() => selection)}
        />
      ) : null}
      {dialog === "check" ? (
        <Modal
          title={questions.length ? `Còn ${problems.length} câu chưa xong` : "Bài tập chưa có câu hỏi"}
          description={
            questions.length
              ? `Học viên không làm đúng được câu còn thiếu. Hãy sửa ${published ? "sớm" : "trước khi xuất bản"}.`
              : "Thêm ít nhất một câu hỏi trước khi xuất bản."
          }
          icon={ClipboardList}
          tone="amber"
          width={560}
          onClose={() => setDialog(null)}
          footer={
            <>
              <Button variant="outline" onClick={() => setDialog(null)}>Đóng</Button>
              {problems.length ? (
                <Button onClick={() => void go({ type: "question", id: problems[0].entry.question.question_id })}>
                  Sửa câu đầu tiên
                </Button>
              ) : null}
            </>
          }
        >
          {problems.length ? (
            <ul className="divide-y divide-border">
              {problems.map(({ entry, missing }) => (
                <li key={entry.question.question_id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">
                      Câu {entry.no}, {entry.group.title || partLabel(entry.part)}
                    </p>
                    <p className="text-sm text-slate-600">{missing.join(". ")}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => void go({ type: "question", id: entry.question.question_id })}
                  >
                    Sửa câu {entry.no}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </Modal>
      ) : null}
      {dialog === "publish" ? (
        <Modal
          title="Xuất bản bài tập?"
          description={`Học viên của buổi học này sẽ thấy và làm được “${assignment.title}”.`}
          icon={Send}
          onClose={() => setDialog(null)}
          footer={
            <>
              <Button variant="outline" onClick={() => setDialog(null)}>Hủy</Button>
              <Button disabled={busy} onClick={() => void publish()}>{busy ? "Đang xuất bản..." : "Xuất bản"}</Button>
            </>
          }
        >
          <dl className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
            {[
              ["Số câu", questions.length],
              ["Tổng điểm", questions.reduce((sum, entry) => sum + Number(entry.question.score ?? 0), 0).toLocaleString("vi-VN")],
              ["File nghe", parts.flatMap((part) => part.groups).filter((item) => item.group.audio_url).length],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-slate-600">{label}</dt>
                <dd className="text-lg font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-slate-600">Hạn nộp đặt ở mục Bài tập trong trang lớp học.</p>
        </Modal>
      ) : null}
    </>
  );
}

function AddPartDialog({
  assignmentId,
  used,
  onAdded,
  onClose,
}: {
  assignmentId: string;
  used: number[];
  onAdded: (partId: string) => Promise<void>;
  onClose: () => void;
}) {
  const [choice, setChoice] = useState(NO_PARTS);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const problem = partChoiceError(choice);

  const add = async () => {
    setTried(true);
    if (problem) return;
    setBusy(true);
    let first = "";
    try {
      for (const part of toPartRequests(choice, used)) {
        const created = await assignmentService.createPart(assignmentId, part);
        first ||= created.id;
      }
    } catch (error) {
      notifyApiError(error, "Chưa thêm được Part. Vui lòng thử lại.");
    }
    if (first) {
      await onAdded(first).catch((error) => notifyApiError(error, "Đã thêm Part. Hãy tải lại trang để xem."));
      onClose();
    } else setBusy(false);
  };

  return (
    <Modal
      title="Thêm Part"
      icon={Layers}
      width={760}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button disabled={busy} onClick={() => void add()}>{busy ? "Đang thêm..." : "Thêm"}</Button>
        </>
      }
    >
      <PartPicker value={choice} onChange={setChoice} used={used} />
      {tried && problem ? <p role="alert" className="mt-3 text-sm text-red-700">{problem}</p> : null}
    </Modal>
  );
}

function RenamePartDialog({
  part,
  onSaved,
  onClose,
}: {
  part: FullPart;
  onSaved: () => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(part.title ?? "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await assignmentService.updatePart(part.part_id, { title: title.trim() });
      await onSaved();
      onClose();
    } catch (error) {
      notifyApiError(error, "Chưa đổi được tên. Vui lòng thử lại.");
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Đổi tên Part"
      icon={Pencil}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button disabled={busy || !title.trim()} onClick={() => void save()}>Lưu</Button>
        </>
      }
    >
      <Field label="Tên hiển thị" required>
        <input autoFocus className="ui-field h-12" maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
    </Modal>
  );
}
