"use client";

import { useState } from "react";
import { Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TOEIC_PARTS } from "@/constants/exam-duration";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { examContentService } from "@/services/exam-content.service";
import type { QuestionSkill } from "@/types/exam-content";

/** The kinds of question every teacher picks from. A kind in use cannot be deleted. */
export function SkillsDialog({
  open,
  onClose,
  skills,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  skills: QuestionSkill[];
  onChanged: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [parts, setParts] = useState<number[]>([5, 6]);
  const [isGrammar, setIsGrammar] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>, done: string, failed: string) => {
    setBusy(true);
    try {
      await action();
      await onChanged();
      notify.success(done);
      return true;
    } catch (err) {
      notify.error(getApiErrorMessage(err, failed));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    const saved = await run(
      () => examContentService.createSkill({ name: name.trim(), parts, is_grammar: isGrammar }),
      `Đã thêm dạng câu "${name.trim()}".`,
      "Chưa thêm được dạng câu. Vui lòng thử lại."
    );
    if (saved) setName("");
  };

  if (!open) return null;

  return (
    <Modal
      title="Danh sách dạng câu"
      description="Dùng chung cho mọi đề. Tên này cũng là giá trị của cột skill trong Excel."
      icon={Tags}
      width={560}
      onClose={onClose}
      footer={
        <Button variant="outline" onClick={onClose}>
          Đóng
        </Button>
      }
    >

        <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border px-4">
          {skills.map((skill) => (
            <li key={skill.skill_id} className="flex min-h-12 items-center justify-between gap-3 py-1.5">
              <span className="min-w-0">
                <span className="block font-semibold text-slate-900">{skill.name}</span>
                <span className="block text-sm text-slate-600">
                  Part {skill.parts.join(", ")}, {skill.question_count} câu
                </span>
              </span>
              {skill.question_count === 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  aria-label={`Xóa dạng câu ${skill.name}`}
                  className="text-red-700"
                  onClick={() =>
                    run(
                      () => examContentService.deleteSkill(skill.skill_id),
                      `Đã xóa dạng câu "${skill.name}".`,
                      "Chưa xóa được dạng câu. Vui lòng thử lại."
                    )
                  }
                >
                  Xóa
                </Button>
              )}
            </li>
          ))}
        </ul>

        <form onSubmit={add} className="mt-5 space-y-4 border-t border-border pt-5">
          <div className="space-y-1.5">
            <Label htmlFor="skill-name">Tên dạng câu mới</Label>
            <Input id="skill-name" maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">Dùng cho Part</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TOEIC_PARTS.map(({ id }) => (
                <label
                  key={id}
                  className={`focus-within:ring-2 focus-within:ring-primary flex min-h-10 cursor-pointer items-center rounded-lg border px-3 text-sm font-semibold ${
                    parts.includes(id) ? "border-primary bg-primary-light text-primary-hover" : "border-border text-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={parts.includes(id)}
                    onChange={() =>
                      setParts(parts.includes(id) ? parts.filter((part) => part !== id) : [...parts, id])
                    }
                  />
                  Part {id}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-9 items-center gap-2 text-sm text-slate-900">
            <input
              type="checkbox"
              className="h-[18px] w-[18px] accent-primary"
              checked={isGrammar}
              onChange={(event) => setIsGrammar(event.target.checked)}
            />
            Là chủ điểm ngữ pháp
          </label>
          <Button type="submit" disabled={busy || !name.trim() || parts.length === 0}>
            Thêm dạng câu
          </Button>
        </form>
    </Modal>
  );
}
