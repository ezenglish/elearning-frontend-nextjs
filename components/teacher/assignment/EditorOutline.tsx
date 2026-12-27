"use client";

import { EllipsisVertical, Headphones, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { flatQuestions, getPartKind, partLabel, type PartEntry, type QuestionEntry } from "@/lib/homework";
import type { FullPart, FullQuestionGroup } from "@/types/assignment.type";

export type Selection =
  | { type: "question"; id: string }
  /** `groupId` empty: a new group in that part. */
  | { type: "group"; partId: string; groupId?: string };

export const groupTitle = (group: FullQuestionGroup, questions: QuestionEntry[]) => {
  const title = group.title?.trim() || "Nhóm câu";
  if (!questions.length) return `${title}, chưa có câu`;
  const first = questions[0].no;
  const last = questions[questions.length - 1].no;
  return first === last ? `${title}, câu ${first}` : `${title}, câu ${first} đến ${last}`;
};

export function QuestionNumbers({
  questions,
  currentId,
  unfinished,
  onSelect,
}: {
  questions: QuestionEntry[];
  currentId?: string;
  unfinished: Set<string>;
  onSelect: (id: string) => void;
}) {
  return questions.map(({ no, question: { question_id: id } }) => {
    const current = id === currentId;
    const missing = unfinished.has(id);
    return (
      <button
        key={id}
        type="button"
        aria-label={`Câu ${no}, ${missing ? "còn thiếu" : "đã xong"}`}
        aria-current={current || undefined}
        onClick={() => onSelect(id)}
        className={`focus-ring h-9 min-w-9 rounded-lg px-1 text-sm font-semibold tabular-nums ${
          missing ? "bg-amber-100 text-amber-800" : "bg-[#DCE7FE] text-[#1F5AE0]"
        } ${current ? "outline-2 -outline-offset-2 outline-primary" : "hover:brightness-95"}`}
      >
        {no}
      </button>
    );
  });
}

/** Left column of the editor: every part, group and question number. */
export default function EditorOutline({
  parts,
  unfinished,
  selection,
  onSelect,
  onAddQuestion,
  onAddPart,
  onRenamePart,
  onDeletePart,
}: {
  parts: PartEntry[];
  unfinished: Set<string>;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
  onAddQuestion: (groupId: string) => void;
  onAddPart: () => void;
  onRenamePart: (part: FullPart) => void;
  onDeletePart: (part: FullPart) => void;
}) {
  const questions = flatQuestions(parts);
  const done = questions.length - unfinished.size;
  const currentId = selection?.type === "question" ? selection.id : undefined;

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Câu hỏi</h2>
          <span className="text-sm text-slate-600">
            {done}/{questions.length} câu xong
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[#15803D]"
            style={{ width: `${questions.length ? (done / questions.length) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-3 flex gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-[3px] bg-[#B8CFFB]" aria-hidden="true" />
            Đã xong
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-[3px] bg-amber-500" aria-hidden="true" />
            Còn thiếu
          </span>
        </div>
      </div>

      {parts.map(({ part, groups }) => {
        const kind = getPartKind(part);
        const addingHere =
          selection?.type === "group" && !selection.groupId && selection.partId === part.part_id;
        return (
          <section key={part.part_id} className="border-t border-border pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="min-w-0 font-semibold text-slate-900">{partLabel(part)}</h3>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Thao tác với ${partLabel(part)}`}
                  className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <EllipsisVertical className="h-5 w-5" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1.5">
                  <DropdownMenuItem
                    className="w-full gap-3 rounded-lg px-3 py-2.5 text-sm font-medium"
                    onClick={() => onRenamePart(part)}
                  >
                    <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
                    Đổi tên
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="w-full gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
                    onClick={() => onDeletePart(part)}
                  >
                    <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                    Xóa Part
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-2">
              {groups.map(({ group, questions: items }) => {
                const active =
                  (selection?.type === "group" && selection.groupId === group.group_id) ||
                  items.some((item) => item.question.question_id === currentId);
                const Icon = group.audio_url ? Headphones : Layers;
                return (
                  <div key={group.group_id} className={`rounded-xl p-3 ${active ? "bg-primary-light" : ""}`}>
                    <button
                      type="button"
                      title="Xem và sửa phần dùng chung"
                      onClick={() => onSelect({ type: "group", partId: part.part_id, groupId: group.group_id })}
                      className="focus-ring mb-2 flex w-full items-center gap-2 rounded text-left text-sm font-semibold text-slate-900 hover:text-primary-hover"
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{groupTitle(group, items)}</span>
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <QuestionNumbers
                        questions={items}
                        currentId={currentId}
                        unfinished={unfinished}
                        onSelect={(id) => onSelect({ type: "question", id })}
                      />
                      <button
                        type="button"
                        aria-label={`Thêm một câu vào ${group.title || "nhóm câu"}`}
                        title="Thêm một câu"
                        onClick={() => onAddQuestion(group.group_id)}
                        className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-slate-400 text-slate-600 hover:border-primary hover:text-primary-hover"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                aria-pressed={addingHere}
                onClick={() => onSelect({ type: "group", partId: part.part_id })}
                className={`ui-btn ui-btn-outline ui-btn-sm w-full ${addingHere ? "!border-primary !bg-primary-light" : ""}`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Thêm {kind.unit.toLowerCase()}
              </button>
            </div>
          </section>
        );
      })}

      <button type="button" onClick={onAddPart} className="ui-btn ui-btn-ghost ui-btn-sm w-full">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Thêm Part
      </button>
    </div>
  );
}
