"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Tags, Upload } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import { QuestionContentDialog } from "@/components/teacher/exam/QuestionContentDialog";
import { SkillsDialog } from "@/components/teacher/exam/SkillsDialog";
import { SupplementDialog } from "@/components/teacher/exam/SupplementDialog";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { examContentService } from "@/services/exam-content.service";
import type { ExamQuestion, QuestionSkill } from "@/types/exam-content";

const hasExplanation = (q: ExamQuestion) => Boolean(q.explanation || q.explanation_vi);
const hasTranslation = (q: ExamQuestion) =>
  Boolean(q.question_text_vi || q.options.some((option) => option.option_text_vi));

/** The questions of a test: explanation, translation and kind, one by one or from Excel. */
export function ExamQuestions({ assignmentId, title }: { assignmentId: string; title: string }) {
  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null);
  const [skills, setSkills] = useState<QuestionSkill[]>([]);
  const [error, setError] = useState("");
  const [partNo, setPartNo] = useState<number>();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkSkill, setBulkSkill] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<ExamQuestion | null>(null);
  const [dialog, setDialog] = useState<"supplement" | "skills" | null>(null);

  const load = useCallback(
    () =>
      Promise.all([examContentService.getQuestions(assignmentId), examContentService.getSkills()])
        .then(([questionList, skillList]) => {
          setQuestions(questionList);
          setSkills(skillList);
          setError("");
        })
        .catch((err) => setError(getApiErrorMessage(err, "Không tải được câu hỏi của đề."))),
    [assignmentId]
  );
  useEffect(() => {
    void load();
  }, [load]);

  if (!questions || questions.length === 0) {
    return (
      <section className="soft-card p-5 sm:p-6">
        <h3 className="text-lg font-bold text-slate-900">Câu hỏi</h3>
        <DataState loading={!questions && !error} error={error} empty="Đề chưa có câu hỏi nào." />
      </section>
    );
  }

  const parts = [...new Set(questions.map((question) => question.part_no))].sort((a, b) => a - b);
  const part = partNo ?? parts[0];
  const shown = questions.filter((question) => question.part_no === part);
  const partSkills = skills.filter((skill) => skill.parts.includes(part));
  const allSelected = shown.every((question) => selected.has(question.question_id));

  const openPart = (next: number) => {
    setPartNo(next);
    setSelected(new Set());
    setBulkSkill("");
  };

  const setSkill = async (ids: string[], skillId: string | null) => {
    setBusy(true);
    try {
      await examContentService.setSkill(assignmentId, ids, skillId);
      setQuestions((list) =>
        list!.map((question) => (ids.includes(question.question_id) ? { ...question, skill_id: skillId } : question))
      );
      setSelected(new Set());
      if (ids.length > 1) notify.success(`Đã cập nhật dạng câu cho ${ids.length} câu.`);
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Chưa lưu được dạng câu. Vui lòng thử lại."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="soft-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Câu hỏi</h3>
          <p className="text-sm text-slate-600">
            {questions.length} câu, {questions.filter(hasExplanation).length} câu có lời giải,{" "}
            {questions.filter(hasTranslation).length} câu có bản dịch,{" "}
            {questions.filter((question) => question.skill_id).length} câu đã gắn dạng.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setDialog("skills")}>
            <Tags className="h-[18px] w-[18px]" aria-hidden="true" />
            Danh sách dạng câu
          </Button>
          <Button variant="outline" size="sm" onClick={() => setDialog("supplement")}>
            <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
            Nhập bổ sung từ Excel</Button>
        </div>
      </div>

      <div role="group" aria-label="Chọn Part" className="mt-4 flex flex-wrap gap-2">
        {parts.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={part === item}
            onClick={() => openPart(item)}
            className={`min-h-10 rounded-lg border px-3 text-sm font-semibold ${
              part === item
                ? "border-primary bg-primary-light text-primary-hover"
                : "border-border bg-surface text-slate-700 hover:border-primary"
            }`}
          >
            Part {item}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-primary-light px-4 py-2.5">
        <label className="flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-900">
          <input
            type="checkbox"
            className="h-[18px] w-[18px] accent-primary"
            checked={allSelected}
            onChange={() => setSelected(allSelected ? new Set() : new Set(shown.map((q) => q.question_id)))}
          />
          Chọn cả Part ({shown.length} câu)
        </label>
        {selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Dạng câu cho ${selected.size} câu đã chọn`}
              value={bulkSkill}
              onChange={(event) => setBulkSkill(event.target.value)}
              className="ui-field h-10 w-auto max-w-64 py-0"
            >
              <option value="">Chọn dạng câu</option>
              <option value="none">Bỏ gắn dạng</option>
              {partSkills.map((skill) => (
                <option key={skill.skill_id} value={skill.skill_id}>
                  {skill.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              disabled={busy || !bulkSkill}
              onClick={() => setSkill([...selected], bulkSkill === "none" ? null : bulkSkill)}
            >
              Áp dụng cho {selected.size} câu
            </Button>
          </div>
        )}
      </div>

      <ul className="mt-2 divide-y divide-border">
        {shown.map((question) => (
          <li key={question.question_id} className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-4">
            <label className="flex min-w-0 flex-1 items-start gap-3">
              <input
                type="checkbox"
                aria-label={`Chọn câu ${question.question_no}`}
                className="mt-1 h-[18px] w-[18px] shrink-0 accent-primary"
                checked={selected.has(question.question_id)}
                onChange={() =>
                  setSelected((prev) => {
                    const next = new Set(prev);
                    if (!next.delete(question.question_id)) next.add(question.question_id);
                    return next;
                  })
                }
              />
              <span className="min-w-0">
                <span className="line-clamp-2 block text-slate-900">
                  <strong>{question.question_no}.</strong> {question.question_text || question.group_title || "Câu nghe"}
                </span>
                <span className="mt-1.5 flex flex-wrap gap-2">
                  <Mark done={hasExplanation(question)} label="lời giải" />
                  <Mark done={hasTranslation(question)} label="bản dịch" />
                </span>
              </span>
            </label>
            <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 lg:pl-0">
              <select
                aria-label={`Dạng của câu ${question.question_no}`}
                value={question.skill_id ?? ""}
                disabled={busy}
                onChange={(event) => setSkill([question.question_id], event.target.value || null)}
                className="ui-field h-10 w-56 py-0"
              >
                <option value="">Chưa gắn dạng</option>
                {partSkills.map((skill) => (
                  <option key={skill.skill_id} value={skill.skill_id}>
                    {skill.name}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="sm"
                aria-label={`Sửa lời giải và bản dịch câu ${question.question_no}`}
                onClick={() => setEditing(question)}
              >
                Lời giải, bản dịch
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <QuestionContentDialog
          key={editing.question_id}
          question={editing}
          groupSize={questions.filter((question) => question.group_id === editing.group_id).length}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
      <SupplementDialog
        open={dialog === "supplement"}
        onClose={() => setDialog(null)}
        assignmentId={assignmentId}
        title={title}
        onSaved={load}
      />
      <SkillsDialog open={dialog === "skills"} onClose={() => setDialog(null)} skills={skills} onChanged={load} />
    </section>
  );
}

function Mark({ done, label }: { done: boolean; label: string }) {
  return done ? (
    <span className="ui-badge bg-emerald-50 text-emerald-800">
      <Check className="h-4 w-4" aria-hidden="true" />
      Có {label}
    </span>
  ) : (
    <span className="ui-badge bg-slate-100 text-slate-700">Chưa có {label}</span>
  );
}
