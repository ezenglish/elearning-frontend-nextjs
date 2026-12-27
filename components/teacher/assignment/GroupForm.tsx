"use client";

import { ClipboardPaste, Trash2 } from "lucide-react";
import { AudioPlayer } from "@/components/exam-room/AudioPlayer";
import Field from "@/components/ui/field";
import type { ToeicPart } from "@/lib/homework";

export type GroupDraft = {
  title: string;
  audioUrl: string;
  imageUrl: string;
  instructions: string;
  /** New groups only: how many empty questions to add. */
  count: number;
};

export const isLink = (value: string) => {
  try {
    return /^https?:$/.test(new URL(value.trim()).protocol);
  } catch {
    return false;
  }
};

export const groupErrors = (draft: GroupDraft) => ({
  title: draft.title.trim() ? "" : "Nhập tên để dễ tìm lại.",
  audioUrl: !draft.audioUrl.trim() || isLink(draft.audioUrl) ? "" : "Dán liên kết đầy đủ, bắt đầu bằng https://",
  imageUrl: !draft.imageUrl.trim() || isLink(draft.imageUrl) ? "" : "Dán liên kết đầy đủ, bắt đầu bằng https://",
});

/** The recording, picture and text that a set of questions shares. */
export default function GroupForm({
  kind,
  heading,
  draft,
  isNew,
  showErrors,
  onChange,
  onDelete,
  onPaste,
}: {
  kind: ToeicPart;
  heading: string;
  draft: GroupDraft;
  isNew: boolean;
  showErrors: boolean;
  onChange: (draft: GroupDraft) => void;
  onDelete?: () => void;
  onPaste: () => void;
}) {
  const errors = groupErrors(draft);
  const unit = kind.unit.toLowerCase();
  return (
    <>
      <section className="soft-card space-y-5 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">{heading}</h2>
          {onDelete ? (
            <button type="button" onClick={onDelete} aria-label={`Xóa ${unit}`} title={`Xóa ${unit}`} className="ui-btn ui-btn-ghost ui-btn-icon">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <Field label={`Tên ${unit}`} required error={showErrors ? errors.title : ""}>
          <input
            className="ui-field h-12"
            maxLength={255}
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
          />
        </Field>
        {kind.listening || draft.audioUrl ? (
          <div className="space-y-3">
            <Field label="Liên kết file nghe" optional error={showErrors ? errors.audioUrl : ""}>
              <input
                type="url"
                className="ui-field h-12"
                value={draft.audioUrl}
                placeholder="https://..."
                onChange={(event) => onChange({ ...draft, audioUrl: event.target.value })}
              />
            </Field>
            {isLink(draft.audioUrl) ? <AudioPlayer key={draft.audioUrl} src={draft.audioUrl.trim()} /> : null}
          </div>
        ) : null}
        <div className="space-y-3">
          <Field label="Liên kết hình ảnh" optional error={showErrors ? errors.imageUrl : ""}>
            <input
              type="url"
              className="ui-field h-12"
              value={draft.imageUrl}
              placeholder="https://..."
              onChange={(event) => onChange({ ...draft, imageUrl: event.target.value })}
            />
          </Field>
          {isLink(draft.imageUrl) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={draft.imageUrl.trim()}
              alt="Hình ảnh không mở được, hãy kiểm tra liên kết"
              className="max-h-64 rounded-xl border border-border object-contain text-sm text-red-700"
            />
          ) : null}
        </div>
        <Field label="Hướng dẫn hoặc đoạn văn dùng chung" optional>
          <textarea
            className="ui-field min-h-32"
            value={draft.instructions}
            placeholder="Học viên thấy phần này phía trên các câu hỏi"
            onChange={(event) => onChange({ ...draft, instructions: event.target.value })}
          />
        </Field>
      </section>

      {isNew ? (
        <fieldset className="soft-card p-4 sm:p-6">
          <legend className="float-left text-lg font-bold text-slate-900">
            {kind.unit === "Đoạn" ? "Đoạn này" : "Nhóm này"} có mấy câu hỏi?
          </legend>
          <p className="clear-both mb-3 text-sm text-slate-600">
            {kind.no ? `Part ${kind.no} thường có ${kind.defaultCount} câu mỗi ${unit}. ` : ""}
            Các câu trống được tạo sẵn để bạn điền.
          </p>
          <div className="flex flex-wrap gap-2">
            {kind.counts.map((count) => (
              <label
                key={count}
                className={`flex h-11 min-w-12 cursor-pointer items-center justify-center rounded-lg border px-3 font-semibold focus-within:ring-2 focus-within:ring-primary/40 ${
                  draft.count === count
                    ? "border-primary bg-primary-light text-primary-hover"
                    : "border-border text-slate-600 hover:border-primary"
                }`}
              >
                <input
                  type="radio"
                  name="question-count"
                  className="sr-only"
                  checked={draft.count === count}
                  onChange={() => onChange({ ...draft, count })}
                />
                {count}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl bg-primary-light p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-semibold text-slate-900">Đã có câu hỏi trong Word hoặc Excel?</p>
          <p className="text-sm text-slate-600">Dán cả danh sách, hệ thống tự tách câu hỏi và đáp án.</p>
        </div>
        <button type="button" onClick={onPaste} className="ui-btn ui-btn-outline shrink-0">
          <ClipboardPaste className="h-5 w-5" aria-hidden="true" />
          Dán nhiều câu
        </button>
      </div>
    </>
  );
}
