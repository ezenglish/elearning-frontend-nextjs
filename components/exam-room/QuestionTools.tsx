"use client";

import { useId, useState } from "react";
import { Bookmark, NotebookPen } from "lucide-react";
import { getApiErrorMessage } from "@/lib/api-error";

const MAX_NOTE = 2000;

const toolButton =
  "inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold hover:bg-slate-100";

/** A text box that saves itself when the student leaves it. */
export function NoteBox({
  label,
  value,
  onSave,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onSave: (content: string) => Promise<void>;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(value);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  const save = async () => {
    if (text.trim() === value.trim() && !error) return;
    setState("saving");
    setError("");
    try {
      await onSave(text);
      setState("saved");
    } catch (err) {
      setState("idle");
      setError(getApiErrorMessage(err, "Chưa lưu được ghi chú."));
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <textarea
        id={id}
        className="ui-field min-h-20"
        maxLength={MAX_NOTE}
        value={text}
        autoFocus={autoFocus}
        aria-describedby={`${id}-status`}
        onChange={(event) => {
          setText(event.target.value);
          setState("idle");
        }}
        onBlur={save}
      />
      <p id={`${id}-status`} role="status" className="mt-1 text-sm text-slate-600">
        {error ? (
          <span className="text-red-700">
            {error}{" "}
            <button type="button" className="font-semibold underline" onClick={save}>
              Lưu lại
            </button>
          </span>
        ) : state === "saving" ? (
          "Đang lưu..."
        ) : state === "saved" ? (
          "Đã lưu ghi chú."
        ) : (
          "Ghi chú tự lưu khi bạn rời ô này."
        )}
      </p>
    </div>
  );
}

/** Save a question and write a note on it. */
export function QuestionTools({
  bookmarked,
  note,
  onBookmark,
  onSaveNote,
}: {
  bookmarked: boolean;
  note: string;
  onBookmark: (saved: boolean) => void;
  onSaveNote: (content: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const open = editing || Boolean(note);

  return (
    <div className="border-t border-border pt-2">
      <div className="-ml-2.5 flex flex-wrap gap-1">
        <button
          type="button"
          aria-pressed={bookmarked}
          onClick={() => onBookmark(!bookmarked)}
          className={`${toolButton} ${bookmarked ? "text-primary-hover" : "text-slate-700"}`}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} aria-hidden="true" />
          {bookmarked ? "Đã lưu câu" : "Lưu câu"}
        </button>
        {!open && (
          <button type="button" onClick={() => setEditing(true)} className={`${toolButton} text-slate-700`}>
            <NotebookPen className="h-4 w-4" aria-hidden="true" />
            Ghi chú
          </button>
        )}
      </div>
      {open && (
        <div className="mt-2">
          <NoteBox label="Ghi chú của bạn" value={note} onSave={onSaveNote} autoFocus={editing && !note} />
        </div>
      )}
    </div>
  );
}
