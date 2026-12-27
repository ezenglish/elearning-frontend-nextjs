"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import { isWeakSkill, sortByWeakness } from "@/lib/skill-progress";
import type { SkillProgress } from "@/types/review";

const FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "grammar", label: "Ngữ pháp" },
] as const;

/** What kinds of question go wrong most, each with a short practice. */
export function PracticeBySkill({ skills, error }: { skills: SkillProgress[] | null; error: string }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  if (!skills || skills.length === 0) {
    return (
      <div className="soft-card">
        <DataState
          loading={!skills && !error}
          error={error}
          empty="Chưa có câu hỏi nào được xếp theo dạng."
          hint="Khi giáo viên gắn dạng câu cho đề, bạn sẽ luyện được từng dạng ở đây."
        />
      </div>
    );
  }

  const shown = sortByWeakness(filter === "grammar" ? skills.filter((skill) => skill.is_grammar) : skills);
  const hasGrammar = skills.some((skill) => skill.is_grammar);
  const weakCount = skills.filter(isWeakSkill).length;

  return (
    <section className="soft-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Luyện theo dạng câu</h2>
          <p className="text-sm text-slate-600">
            {weakCount > 0
              ? `Bạn đang hay sai ${weakCount} dạng câu, xếp ở đầu danh sách.`
              : "Làm vài câu mỗi dạng để biết bạn hay sai ở đâu."}
          </p>
        </div>
        {hasGrammar && (
          <div role="group" aria-label="Lọc dạng câu" className="flex gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`min-h-10 rounded-lg border px-3 text-sm font-semibold ${
                  filter === item.id
                    ? "border-primary bg-primary-light text-primary-hover"
                    : "border-border bg-surface text-slate-700 hover:border-primary"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="mt-3 divide-y divide-border">
        {shown.map((skill) => (
          <SkillRow key={skill.skill_id} skill={skill} />
        ))}
      </ul>
    </section>
  );
}

function SkillRow({ skill }: { skill: SkillProgress }) {
  const { open, opening } = useOpenAttempt();
  const [testId, setTestId] = useState(skill.tests[0].test_id);
  const test = skill.tests.find((item) => item.test_id === testId) ?? skill.tests[0];
  const percent = skill.answered ? Math.round((skill.correct / skill.answered) * 100) : 0;

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
          {skill.name}
          {isWeakSkill(skill) && (
            <span className="ui-badge bg-red-100 text-red-700">
              Hay sai
            </span>
          )}
        </p>
        <p className="text-sm text-slate-600">
          Part {skill.parts.join(", ")}
          {skill.answered > 0 ? `, đúng ${skill.correct}/${skill.answered} câu đã làm` : ", chưa làm câu nào"}
        </p>
        {skill.answered > 0 && (
          <div className="mt-2 flex max-w-md items-center gap-3">
            <Progress
              value={percent}
              aria-label={`Tỉ lệ đúng dạng ${skill.name}`}
              indicatorClassName={percent < 50 ? "bg-amber-500" : "bg-emerald-700"}
            />
            <span className="text-sm font-semibold tabular-nums text-slate-900">{percent}%</span>
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {skill.tests.length > 1 && (
          <select
            aria-label={`Chọn đề để luyện dạng ${skill.name}`}
            value={testId}
            onChange={(event) => setTestId(event.target.value)}
            className="ui-field !h-10 w-auto max-w-56 !py-0"
          >
            {skill.tests.map((item) => (
              <option key={item.test_id} value={item.test_id}>
                {item.title}, {item.book_title}
              </option>
            ))}
          </select>
        )}
        <Button
          variant={isWeakSkill(skill) ? "default" : "outline"}
          size="sm"
          disabled={opening}
          aria-label={`Luyện ${test.count} câu dạng ${skill.name}`}
          onClick={() =>
            open({ bookId: test.book_id, testId: test.test_id }, { mode: "practice", skillId: skill.skill_id })
          }
        >
          Luyện {test.count} câu
        </Button>
      </div>
    </li>
  );
}
