"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { QuestionOption } from "@/types/assignment.type";

type OptionsPanelProps = {
  questionId: string;
  questionIndex: number;
  /** If true, the panel is expanded by default (e.g. newly created question) */
  defaultExpanded?: boolean;
};

const LABELS = ["A", "B", "C", "D"] as const;

type Row = {
  /** undefined = not yet created on backend */
  id: string | undefined;
  optionLabel: string;
  optionText: string;
  isCorrect: boolean;
};

function buildDefaultRows(): Row[] {
  return LABELS.map((label, i) => ({
    id: undefined,
    optionLabel: label,
    optionText: "",
    isCorrect: i === 0,
  }));
}

function optionsToRows(options: QuestionOption[]): Row[] {
  const sorted = [...options].sort((a, b) => a.order_index - b.order_index);
  // Build a base of 4 rows, fill from API data
  const base = buildDefaultRows();
  sorted.forEach((opt) => {
    const idx = LABELS.indexOf(opt.option_label as (typeof LABELS)[number]);
    const target = idx >= 0 ? idx : base.findIndex((r) => !r.id);
    if (target >= 0 && target < base.length) {
      base[target] = {
        id: opt.id,
        optionLabel: opt.option_label,
        optionText: opt.option_text,
        isCorrect: opt.is_correct,
      };
    }
  });
  return base;
}

export default function OptionsPanel({
  questionId,
  questionIndex,
  defaultExpanded = false,
}: OptionsPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState<Row[]>(buildDefaultRows);
  const [dirty, setDirty] = useState(false);
  const [saveAttempted, setSaveAttempted] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const loadOptions = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await assignmentService.listOptions(questionId);
      setRows(optionsToRows(data));
      setLoaded(true);
      setDirty(false);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(error, "Không thể tải đáp án. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [questionId]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) {
      loadOptions();
    }
    if (next) {
      // Focus first empty input after paint
      setTimeout(() => firstInputRef.current?.focus(), 80);
    }
  };

  // When question is new and defaultExpanded, load immediately
  useEffect(() => {
    if (defaultExpanded && !loaded) {
      loadOptions();
    }
  }, [defaultExpanded, loaded, loadOptions]);

  const hasCorrect = rows.some((r) => r.isCorrect);
  const allEmpty = rows.every((r) => !r.optionText.trim());
  const noCorrectError = saveAttempted && !hasCorrect;
  const emptyAnswerError = saveAttempted && allEmpty;

  const updateRow = (index: number, patch: Partial<Row>) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    setDirty(true);
  };

  const selectCorrect = (index: number) => {
    setRows((prev) => prev.map((r, i) => ({ ...r, isCorrect: i === index })));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaveAttempted(true);
    // Validate: at least one correct answer selected
    if (!hasCorrect) {
      document.getElementById(`correct-${questionId}-0`)?.focus();
      return;
    }

    // Validate: at least one answer has text
    if (allEmpty) {
      firstInputRef.current?.focus();
      return;
    }

    setSaving(true);

    try {
      // Process each row: create if no id, update if has id, skip if text empty & no id
      await Promise.all(
        rows.map(async (row, index) => {
          if (!row.optionText.trim() && !row.id) return; // skip blank unsaved rows

          if (row.id) {
            // Update existing
            await assignmentService.updateOption(row.id, {
              optionText: row.optionText,
              isCorrect: row.isCorrect,
              optionLabel: row.optionLabel,
              orderIndex: index,
            });
          } else {
            // Create new
            const created = await assignmentService.createOption(questionId, {
              optionLabel: row.optionLabel,
              optionText: row.optionText,
              isCorrect: row.isCorrect,
              orderIndex: index,
            });
            // Update local id so future saves call update
            setRows((prev) =>
              prev.map((r, i) => (i === index ? { ...r, id: created.id } : r))
            );
          }
        })
      );

      notify.success(`Đã lưu đáp án câu ${questionIndex}.`);
      setDirty(false);
      setSaveAttempted(false);
    } catch (err) {
      notify.error(
        getApiErrorMessage(err, "Không thể lưu đáp án. Vui lòng thử lại.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number) => {
    // Tab / Enter moves to next row's input
    if (e.key === "Enter") {
      e.preventDefault();
      const inputs = document.querySelectorAll<HTMLInputElement>(
        `[data-options-panel="${questionId}"] input[type="text"]`
      );
      const currentIdx = Array.from(inputs).indexOf(e.target as HTMLInputElement);
      if (currentIdx < inputs.length - 1) {
        inputs[currentIdx + 1]?.focus();
      } else if (rowIndex === rows.length - 1) {
        // Last row Enter → save
        handleSave();
      }
    }
  };

  return (
    <div
      className="mt-1 overflow-hidden rounded-xl border border-amber-100 bg-amber-50/30"
      data-options-panel={questionId}
    >
      {/* Header */}
      <button
        type="button"
        onClick={handleToggle}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-amber-50/60"
        aria-expanded={expanded}
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-amber-600 transition-transform ${
            expanded ? "rotate-90" : ""
          }`}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </span>
        <span className="flex-1 text-xs font-semibold text-amber-800">
          Đáp án — Câu {questionIndex}
        </span>
        {!expanded && (
          <span className="text-xs text-amber-600">
            {loaded
              ? rows.filter((r) => r.id).length > 0
                ? `${rows.filter((r) => r.id && r.optionText).length}/4 đáp án`
                : "Chưa có đáp án"
              : "…"}
          </span>
        )}
        {dirty && expanded && (
          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
            Chưa lưu
          </span>
        )}
      </button>

      {/* Inline Table Body */}
      {expanded && (
        <div className="border-t border-amber-100 px-3 pb-3 pt-2">
          {loading ? (
            <div className="space-y-1.5 py-1">
              {LABELS.map((l) => (
                <div key={l} className="h-9 animate-pulse rounded-lg bg-amber-100/60" />
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={loadOptions}
                className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1 font-semibold text-red-700 transition hover:bg-red-100"
              >
                Thử lại
              </button>
            </div>
          ) : (
            <>
              {/* Table */}
              <div
                className={`overflow-hidden rounded-lg border bg-white shadow-sm ${
                  noCorrectError ? "border-red-300" : "border-amber-200/60"
                }`}
              >
                {/* Column headers */}
                <div className="grid grid-cols-[2rem_1fr_4.5rem] border-b border-amber-100 bg-amber-50/50 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                  <span>Nhãn</span>
                  <span>Nội dung đáp án</span>
                  <span className="text-center">Đúng</span>
                </div>

                {/* Rows */}
                {rows.map((row, index) => {
                  const rowEmptyError = emptyAnswerError && !row.optionText.trim();
                  return (
                    <div
                      key={row.optionLabel}
                      className={`grid grid-cols-[2rem_1fr_4.5rem] items-start gap-1 px-2 py-1.5 transition ${
                        index < rows.length - 1 ? "border-b border-slate-100" : ""
                      } ${
                        row.isCorrect
                          ? "bg-emerald-50/60"
                          : "hover:bg-slate-50/60"
                      }`}
                    >
                      {/* Label badge */}
                      <span
                        className={`mt-1 flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                          row.isCorrect
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {row.optionLabel}
                      </span>

                      {/* Text input */}
                      <div>
                        <input
                          ref={index === 0 ? firstInputRef : undefined}
                          type="text"
                          value={row.optionText}
                          onChange={(e) => updateRow(index, { optionText: e.target.value })}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          aria-invalid={rowEmptyError || undefined}
                          placeholder={`Nhập đáp án ${row.optionLabel}…`}
                          className={`w-full rounded-lg border bg-transparent px-2 py-1 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 ${
                            rowEmptyError
                              ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400/20"
                              : "border-transparent focus:border-blue-300 focus:ring-blue-400/20"
                          }`}
                        />
                        {rowEmptyError ? (
                          <p className="mt-0.5 text-[11px] text-red-600">
                            Vui lòng nhập nội dung cho ít nhất một đáp án.
                          </p>
                        ) : null}
                      </div>

                      {/* Correct radio */}
                      <div className="mt-1 flex items-center justify-center">
                        <label className="flex cursor-pointer items-center gap-1">
                          <input
                            id={`correct-${questionId}-${index}`}
                            type="radio"
                            name={`correct-${questionId}`}
                            checked={row.isCorrect}
                            onChange={() => selectCorrect(index)}
                            className="h-4 w-4 cursor-pointer accent-emerald-600"
                          />
                          {row.isCorrect && (
                            <span className="hidden rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700 sm:inline">
                              Đúng
                            </span>
                          )}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>

              {noCorrectError ? (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  Vui lòng chọn đáp án đúng.
                </p>
              ) : null}

              {/* Footer actions */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <p className="text-[11px] text-slate-400">
                  Nhấn <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 text-[10px] font-mono">Enter</kbd> để chuyển dòng • Chọn radio để đánh dấu đáp án đúng
                </p>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !dirty}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    dirty
                      ? "bg-emerald-600 text-white shadow-sm shadow-emerald-500/30 hover:bg-emerald-700"
                      : "bg-slate-100 text-slate-400 cursor-default"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {saving ? (
                    <span className="flex items-center gap-1.5">
                      <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Đang lưu…
                    </span>
                  ) : dirty ? (
                    "✓ Lưu đáp án"
                  ) : (
                    "Đã lưu"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
