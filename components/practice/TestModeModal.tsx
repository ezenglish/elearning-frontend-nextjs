"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Check, FileText, Minus, Plus } from "lucide-react";
import { STUDENT_ROUTES } from "@/constants/routes";
import { partTone } from "@/constants/tones";
import { useStartAttempt } from "@/hooks/practice/useStartAttempt";
import { FULL_TEST_DURATION, LISTENING_DURATION, READING_DURATION, TOEIC_PARTS, partQuestionCount, partDuration } from "@/constants/exam-duration";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import type { ActiveAttempt } from "@/types/practice";

const ALL_PARTS: number[] = TOEIC_PARTS.map((p) => p.id);
const MOCK_PARTS = { full: ALL_PARTS, listening: [1, 2, 3, 4], reading: [5, 6, 7] };

interface TestModeModalProps {
  bookId: string;
  testId: string;
  testTitle: string;
  trigger?: React.ReactNode;
  defaultTab?: "exam" | "practice";
  /** Attempts that can be resumed. Each one belongs to the exact parts it was started with. */
  activeAttempts?: ActiveAttempt[];
}

export function TestModeModal({ bookId, testId, testTitle, trigger, defaultTab = "exam", activeAttempts = [] }: TestModeModalProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const [selectedMockParts, setSelectedMockParts] = useState<number[]>([]);
  // Open on the parts of the unfinished practice, so "Tiếp tục" is the first choice.
  const [selectedPracticeParts, setSelectedPracticeParts] = useState<number[]>(
    () => activeAttempts.find((a) => a.mode === "practice")?.selectedParts ?? ALL_PARTS
  );
  const findActive = (mode: "exam" | "practice", parts: number[]) =>
    activeAttempts.find(
      (a) =>
        a.mode === mode &&
        a.selectedParts.length === parts.length &&
        parts.every((part) => a.selectedParts.includes(part))
    );
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState(defaultTab);
  const closeModal = React.useCallback(() => setIsOpen(false), []);
  const { start, loading: starting } = useStartAttempt();

  const [customMockDuration, setCustomMockDuration] = useState<number>(25);
  const toggleMockPart = (id: number) => {
    setSelectedMockParts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Update default custom duration when selected parts change
  React.useEffect(() => {
    setCustomMockDuration(partDuration(selectedMockParts));
  }, [selectedMockParts]);

  const togglePracticePart = (id: number) => {
    setSelectedPracticeParts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleAllPracticeParts = () => {
    if (selectedPracticeParts.length === TOEIC_PARTS.length) {
      setSelectedPracticeParts([]);
    } else {
      setSelectedPracticeParts(TOEIC_PARTS.map((p) => p.id));
    }
  };

  const openAttempt = (mode: "exam" | "practice", attemptId: string) => {
    const url =
      mode === "exam"
        ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, attemptId)
        : STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attemptId);
    router.push(url);
  };

  const handleStartMock = async (mode: "full" | "listening" | "reading" | "parts") => {
    if (mode === "parts" && selectedMockParts.length === 0) return;
    const parts = mode === "parts" ? selectedMockParts : MOCK_PARTS[mode];

    // Determine duration: parts allows custom; others use default
    let duration: number | undefined;
    if (mode === "full") duration = FULL_TEST_DURATION;
    else if (mode === "listening") duration = LISTENING_DURATION;
    else if (mode === "reading") duration = READING_DURATION;
    else if (mode === "parts") duration = customMockDuration;

    try {
      // No restart id: the backend then resumes the matching attempt instead of abandoning it.
      const attempt = await start(bookId, testId, "exam", undefined, parts, duration);
      openAttempt("exam", attempt.id);
    } catch (err) {
      console.error("Failed to start mock test:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể bắt đầu bài thi. Vui lòng thử lại.")
      );
    }
  };

  const restart = async (mode: "exam" | "practice", parts: number[], duration?: number) => {
    const active = findActive(mode, parts);
    if (!active) return;
    const ok = await confirm({
      title: "Làm lại bài?",
      description:
        "Bạn đang có một bài chưa hoàn thành. Nếu làm lại, bài hiện tại sẽ được bỏ và bạn sẽ bắt đầu một bài mới.",
      confirmLabel: "Làm lại",
      cancelLabel: "Hủy",
      variant: "warning",
    });
    if (!ok) return;

    try {
      const attempt = await start(bookId, testId, mode, active.attemptId, parts, duration);
      openAttempt(mode, attempt.id);
    } catch (err) {
      console.error("Failed to restart attempt:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể làm lại bài. Vui lòng thử lại.")
      );
    }
  };

  const handleStartPractice = async () => {
    if (selectedPracticeParts.length === 0) return;

    try {
      // No restart id: the backend then resumes the matching attempt instead of abandoning it.
      const attempt = await start(bookId, testId, "practice", undefined, selectedPracticeParts);
      openAttempt("practice", attempt.id);
    } catch (err) {
      console.error("Failed to start practice:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể bắt đầu luyện tập. Vui lòng thử lại.")
      );
    }
  };

  const triggerElement = React.isValidElement(trigger)
    ? (trigger as React.ReactElement<{
        onClick?: (event: React.MouseEvent) => void;
      }>)
    : null;

  const triggerNode = triggerElement ? (
    React.cloneElement(triggerElement, {
      onClick: (event: React.MouseEvent) => {
        triggerElement.props.onClick?.(event);
        if (!event.defaultPrevented) setIsOpen(true);
      },
    })
  ) : trigger ? (
    <span onClick={() => setIsOpen(true)}>{trigger}</span>
  ) : (
    <Button onClick={() => setIsOpen(true)}>Thi thử</Button>
  );

  const mockRows = [
    { mode: "full", title: "Thi đủ 7 Part", note: "120 phút, 200 câu, làm như thi thật", duration: FULL_TEST_DURATION },
    { mode: "listening", title: "Thi Listening", note: "45 phút, 100 câu", duration: LISTENING_DURATION },
    { mode: "reading", title: "Thi Reading", note: "75 phút, 100 câu", duration: READING_DURATION },
  ] as const;
  const activeMockParts = selectedMockParts.length > 0 ? findActive("exam", selectedMockParts) : undefined;
  const activePractice = selectedPracticeParts.length > 0 ? findActive("practice", selectedPracticeParts) : undefined;

  return (
    <>
      {triggerNode}
      {isOpen ? (
        <Modal
          title={testTitle}
          description="Chọn cách làm bài."
          icon={FileText}
          width={600}
          onClose={closeModal}
          footer={
            tab === "practice" ? (
              <>
                <Button variant="outline" onClick={closeModal}>
                  Đóng
                </Button>
                {activePractice ? (
                  <Button variant="outline" onClick={() => restart("practice", selectedPracticeParts)} disabled={starting}>
                    Làm lại
                  </Button>
                ) : null}
                <Button disabled={selectedPracticeParts.length === 0 || starting} onClick={handleStartPractice}>
                  {starting
                    ? "Đang chuẩn bị..."
                    : activePractice
                      ? "Tiếp tục"
                      : `Luyện ${partQuestionCount(selectedPracticeParts)} câu`}
                </Button>
              </>
            ) : undefined
          }
        >
          <Tabs value={tab} onValueChange={(value) => setTab(value as "exam" | "practice")}>
            <TabsList className="grid w-full max-w-sm grid-cols-2">
              <TabsTrigger value="exam">Luyện thi</TabsTrigger>
              <TabsTrigger value="practice">Luyện tập</TabsTrigger>
            </TabsList>

            <TabsContent value="exam" className="mt-4">
              <ul className="divide-y divide-border">
                {mockRows.map((row) => {
                  const active = findActive("exam", MOCK_PARTS[row.mode]);
                  return (
                    <li key={row.mode} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-slate-900">{row.title}</h3>
                        <p className="text-sm text-slate-600">{row.note}</p>
                      </div>
                      <div className="flex gap-2">
                        {active ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={starting}
                            aria-label={`Làm lại, ${row.title}`}
                            onClick={() => restart("exam", MOCK_PARTS[row.mode], row.duration)}
                          >
                            Làm lại
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          disabled={starting}
                          aria-label={`${active ? "Tiếp tục" : "Bắt đầu"}, ${row.title}`}
                          onClick={() => handleStartMock(row.mode)}
                        >
                          {active ? "Tiếp tục" : "Bắt đầu"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <section className="border-t border-border pt-4">
                <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold text-slate-900">Thi theo Part</h3>
                  {selectedMockParts.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="ui-btn ui-btn-outline ui-btn-icon"
                        onClick={() => setCustomMockDuration((d) => Math.max(1, d - 5))}
                        aria-label="Bớt 5 phút"
                      >
                        <Minus className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <span className="min-w-20 text-center font-semibold tabular-nums text-slate-900" aria-live="polite">
                        {customMockDuration} phút
                      </span>
                      <button
                        type="button"
                        className="ui-btn ui-btn-outline ui-btn-icon"
                        onClick={() => setCustomMockDuration((d) => Math.min(120, d + 5))}
                        aria-label="Thêm 5 phút"
                      >
                        <Plus className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
                <PartPicker selected={selectedMockParts} onToggle={toggleMockPart} />
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant={selectedMockParts.length ? "default" : "outline"}
                    disabled={selectedMockParts.length === 0 || starting}
                    onClick={() => handleStartMock("parts")}
                  >
                    {activeMockParts
                      ? "Tiếp tục"
                      : selectedMockParts.length
                        ? `Thi ${selectedMockParts.length} Part đã chọn`
                        : "Chọn Part để thi"}
                  </Button>
                  {activeMockParts ? (
                    <Button
                      variant="outline"
                      disabled={starting}
                      onClick={() => restart("exam", selectedMockParts, customMockDuration)}
                    >
                      Làm lại
                    </Button>
                  ) : null}
                </div>
              </section>
            </TabsContent>

            <TabsContent value="practice" className="mt-4 space-y-4">
              <p className="rounded-xl bg-primary-light p-4 text-sm text-slate-900">
                Xem đáp án và lời giải ngay sau mỗi câu, không giới hạn thời gian.
              </p>
              <label className="flex min-h-10 cursor-pointer items-center gap-3 font-semibold text-slate-900">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-[var(--primary)]"
                  checked={selectedPracticeParts.length === TOEIC_PARTS.length}
                  onChange={toggleAllPracticeParts}
                />
                Chọn tất cả 7 Part
              </label>
              <PartPicker selected={selectedPracticeParts} onToggle={togglePracticePart} />
            </TabsContent>
          </Tabs>
        </Modal>
      ) : null}
    </>
  );
}

function PartPicker({ selected, onToggle }: { selected: number[]; onToggle: (id: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {TOEIC_PARTS.map((part) => {
        const on = selected.includes(part.id);
        return (
          <button
            key={part.id}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(part.id)}
            className={`focus-ring rounded-xl border px-3.5 py-3 text-left ${
              on ? "border-primary bg-primary-light" : "border-border bg-white hover:border-primary"
            }`}
          >
            <span className="flex items-center justify-between font-semibold text-slate-900">
              <span className="flex items-center gap-2">
                <span data-tone={partTone(part.id)} aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-tone-strong" />
                {part.label}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                  on ? "border-primary bg-primary text-white" : "border-slate-400"
                }`}
              >
                {on ? <Check className="h-3.5 w-3.5" /> : null}
              </span>
            </span>
            <span className="block text-sm text-slate-600">{part.count} câu</span>
          </button>
        );
      })}
    </div>
  );
}
