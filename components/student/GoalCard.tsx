"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDay, todayKey } from "@/lib/day";
import { notify } from "@/lib/notify";
import { studentService, type StudyGoal } from "@/services/student.service";

/** Target score and exam date. A new student sees the three questions first. */
export function GoalCard({ initial }: { initial: StudyGoal | null }) {
  const [goal, setGoal] = useState(initial);
  const [editing, setEditing] = useState(initial === null);

  if (editing) {
    return (
      <GoalForm
        goal={goal}
        onClose={() => setEditing(false)}
        onSaved={(saved) => {
          setGoal(saved);
          setEditing(false);
        }}
      />
    );
  }

  const facts = [
    goal?.currentScore != null && { label: "Điểm hiện tại", value: String(goal.currentScore) },

    goal?.targetScore != null && { label: "Mục tiêu", value: String(goal.targetScore) },
    goal?.examDate != null &&
      goal.daysLeft !== null && {
        label: goal.daysLeft < 0 ? "Đã thi ngày" : `Thi ngày ${formatDay(goal.examDate)}`,
        value:
          goal.daysLeft < 0 ? formatDay(goal.examDate) : goal.daysLeft === 0 ? "Hôm nay" : `Còn ${goal.daysLeft} ngày`,
      },
  ].filter((fact) => !!fact);
  const hasGoal = goal?.targetScore != null || goal?.examDate != null || goal?.currentScore != null;

  return (
    <section aria-label="Mục tiêu" className="soft-card flex flex-wrap items-center justify-between gap-x-8 gap-y-3 p-4 sm:px-6">
      {hasGoal ? (
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-slate-600">{fact.label}</dt>
              <dd className="text-xl font-bold tabular-nums text-slate-900">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-slate-600">Đặt điểm mục tiêu và ngày thi để biết còn bao nhiêu ngày.</p>
      )}
      <Button variant="outline" onClick={() => setEditing(true)}>
        {hasGoal ? "Sửa mục tiêu" : "Đặt mục tiêu"}
      </Button>
    </section>
  );
}

const toScore = (value: string) => (value.trim() === "" ? null : Number(value));
const scoreError = (value: string) => {
  const score = toScore(value);
  return score !== null && (!Number.isInteger(score) || score < 10 || score > 990 || score % 5 !== 0)
    ? "Nhập điểm từ 10 đến 990, chia hết cho 5."
    : "";
};

function GoalForm({
  goal,
  onClose,
  onSaved,
}: {
  goal: StudyGoal | null;
  onClose: () => void;
  onSaved: (goal: StudyGoal) => void;
}) {
  const isFirst = goal === null;
  const [current, setCurrent] = useState(goal?.currentScore?.toString() ?? "");
  const [target, setTarget] = useState(goal?.targetScore?.toString() ?? "");
  const [examDate, setExamDate] = useState(goal?.examDate ?? "");
  const [reminders, setReminders] = useState(goal?.reminders ?? true);
  const [saving, setSaving] = useState(false);

  const currentError = scoreError(current);
  const targetError =
    scoreError(target) ||
    (current && target && !currentError && Number(target) <= Number(current)
      ? "Điểm mục tiêu phải cao hơn điểm hiện tại."
      : "");

  const save = async (value: Omit<StudyGoal, "daysLeft">) => {
    setSaving(true);
    try {
      onSaved(await studentService.saveGoal(value));
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Chưa lưu được mục tiêu. Vui lòng thử lại."));
      setSaving(false);
    }
  };

  const score = (id: string, label: string, value: string, onChange: (value: string) => void, error: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        placeholder="Chưa biết thì để trống"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <section className="soft-card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{isFirst ? "Bạn đang nhắm tới bao nhiêu điểm?" : "Mục tiêu của bạn"}</h2>
      {isFirst && (
        <p className="text-sm text-slate-600">Trả lời 3 câu để theo dõi mục tiêu và số ngày còn lại. Bạn sửa được bất cứ lúc nào.</p>
      )}
      <form
        className="mt-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save({
            currentScore: toScore(current),
            targetScore: toScore(target),
            examDate: examDate || null,
            reminders,
          });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {score("goal-current", "Điểm TOEIC hiện tại", current, setCurrent, currentError)}
          {score("goal-target", "Điểm mục tiêu", target, setTarget, targetError)}
          <div className="space-y-1.5">
            <Label htmlFor="goal-date">Ngày thi dự kiến</Label>
            <Input
              id="goal-date"
              type="date"
              // A date that has passed stays valid until it is changed.
              min={examDate && examDate === goal?.examDate ? undefined : todayKey()}
              value={examDate}
              onChange={(event) => setExamDate(event.target.value)}
            />
          </div>
        </div>
        <label className="flex items-start gap-2.5 text-slate-900">
          <input
            type="checkbox"
            className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-primary"
            checked={reminders}
            onChange={(event) => setReminders(event.target.checked)}
          />
          Buổi tối, nhắc tôi bằng thông báo trên web nếu có từ cần ôn hoặc sắp mất chuỗi ngày học
        </label>
        <div className="flex flex-wrap gap-3">
          {/* The one primary button of this page is "Học tiếp". */}
          <Button type="submit" variant="outline" disabled={saving || Boolean(currentError || targetError)}>
            Lưu mục tiêu
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={() =>
              isFirst
                ? save({ currentScore: null, targetScore: null, examDate: null, reminders: false })
                : onClose()
            }
          >
            {isFirst ? "Để sau" : "Hủy"}
          </Button>
        </div>
      </form>
    </section>
  );
}
