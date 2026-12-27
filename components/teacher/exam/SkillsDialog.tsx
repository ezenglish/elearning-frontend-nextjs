"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent aria-label="Danh sách dạng câu" className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Danh sách dạng câu</DialogTitle>
          <DialogDescription>Dùng chung cho mọi đề. Tên này cũng là giá trị của cột skill trong Excel.</DialogDescription>
        </DialogHeader>

        <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border px-4">
          {skills.map((skill) => (
            <li key={skill.skill_id} className="flex min-h-12 items-center justify-between gap-3 py-1.5">
              <span className="min-w-0">
                <span className="block font-medium text-slate-900">{skill.name}</span>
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

        <form onSubmit={add} className="space-y-3 border-t border-border pt-4">
          <div className="space-y-1.5">
            <Label htmlFor="skill-name">Thêm dạng câu</Label>
            <Input id="skill-name" maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-slate-900">Dùng cho Part</legend>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {TOEIC_PARTS.map(({ id }) => (
                <label key={id} className="flex min-h-9 items-center gap-1.5 text-sm text-slate-900">
                  <input
                    type="checkbox"
                    className="h-[18px] w-[18px] accent-primary"
                    checked={parts.includes(id)}
                    onChange={() =>
                      setParts(parts.includes(id) ? parts.filter((part) => part !== id) : [...parts, id])
                    }
                  />
                  {id}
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
            Thêm
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
