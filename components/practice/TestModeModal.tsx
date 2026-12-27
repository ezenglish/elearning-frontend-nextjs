"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import FullscreenModal from "@/components/ui/FullscreenModal";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { FileText, Headphones, BookOpen, Target, Play, Circle, CheckCircle2, Loader2 } from "lucide-react";
import { STUDENT_ROUTES } from "@/constants/routes";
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
  const closeModal = React.useCallback(() => setIsOpen(false), []);
  useFullscreenModal({ open: isOpen, onRequestClose: closeModal });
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
    // Replace the modal's own history entry. Closing it here would call history.back() and cancel this navigation.
    router.replace(url);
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

  return (
    <>
      {triggerNode}
      {isOpen ? (
        <FullscreenModal
          title="Chọn chế độ"
          subtitle={testTitle}
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
          onClose={closeModal}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-gray-50/50">
            <Tabs
              defaultValue={defaultTab}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="shrink-0 border-b border-gray-200 bg-white px-4 pt-4 sm:px-6 lg:px-8">
                <div className="mx-auto w-full max-w-5xl">
                  <TabsList className="grid h-12 w-full max-w-md grid-cols-2 rounded-lg bg-gray-100/80 p-1">
                    <TabsTrigger value="exam" className="rounded-md text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <FileText className="mr-2 h-4 w-4" />
                      Luyện thi
                    </TabsTrigger>
                    <TabsTrigger value="practice" className="rounded-md text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Target className="mr-2 h-4 w-4" />
                      Luyện tập
                    </TabsTrigger>
                  </TabsList>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
                  <TabsContent value="exam" className="m-0 space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Full Test */}
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-primary transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-primary-hover rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Thi đủ 7 part</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Làm như thi thật</p>
                <Button disabled={starting} className="mb-2 w-full" onClick={() => handleStartMock("full")}>
                  {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {findActive("exam", MOCK_PARTS.full) ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                {findActive("exam", MOCK_PARTS.full) && (
                  <Button variant="outline" className="w-full mb-4" onClick={() => restart("exam", MOCK_PARTS.full, FULL_TEST_DURATION)} disabled={starting}>Làm lại</Button>
                )}
                <div className="flex gap-2 text-xs text-gray-500 justify-center font-medium">
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">120 phút</span>
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">200 câu</span>
                </div>
              </div>

              {/* Listening */}
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-primary transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-primary-hover rounded-lg">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Thi Listening</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Thi riêng phần nghe</p>
                <Button disabled={starting} className="mb-4 w-full" onClick={() => handleStartMock("listening")}>
                  {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {findActive("exam", MOCK_PARTS.listening) ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                {findActive("exam", MOCK_PARTS.listening) && (
                  <Button variant="outline" className="mb-4 w-full" onClick={() => restart("exam", MOCK_PARTS.listening, LISTENING_DURATION)} disabled={starting}>Làm lại</Button>
                )}
                <div className="flex gap-2 text-xs text-gray-500 justify-center font-medium">
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">45 phút</span>
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">100 câu</span>
                </div>
              </div>

              {/* Reading */}
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-primary transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-primary-light text-primary-hover rounded-lg">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Thi Reading</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Thi riêng phần đọc</p>
                <Button disabled={starting} className="mb-4 w-full" onClick={() => handleStartMock("reading")}>
                  {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {findActive("exam", MOCK_PARTS.reading) ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                {findActive("exam", MOCK_PARTS.reading) && (
                  <Button variant="outline" className="mb-4 w-full" onClick={() => restart("exam", MOCK_PARTS.reading, READING_DURATION)} disabled={starting}>Làm lại</Button>
                )}
                <div className="flex gap-2 text-xs text-gray-500 justify-center font-medium">
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">75 phút</span>
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">100 câu</span>
                </div>
              </div>
            </div>

            {/* Part selection */}
            <div className="border rounded-xl p-5 bg-white shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light text-primary-hover rounded-lg">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Thi theo Part</h3>
                    <p className="text-sm text-gray-500">Chọn Part cụ thể để thi thử</p>
                  </div>
                </div>
                <div className="flex gap-2">
                <Button 
                  disabled={selectedMockParts.length === 0 || starting}
                  className="min-w-[120px]"
                  onClick={() => handleStartMock("parts")}
                >
                  {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {findActive("exam", selectedMockParts) ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                {findActive("exam", selectedMockParts) && (
                  <Button variant="outline" onClick={() => restart("exam", selectedMockParts, customMockDuration)} disabled={starting}>Làm lại</Button>
                )}
                </div>
              </div>

              {/* Summary + Custom duration */}
              {selectedMockParts.length > 0 && (
                <div className="mt-4 p-4 bg-blue-50/30 border border-primary/30 rounded-lg">
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700 mb-3">
                    <span><strong>Part:</strong> {selectedMockParts.sort((a,b)=>a-b).join(", ")}</span>
                    <span><strong>Tổng câu:</strong> {partQuestionCount(selectedMockParts)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Thời gian làm bài:</span>
                    <Button type="button" variant="outline" size="sm" onClick={() => setCustomMockDuration(d => Math.max(1, d - 5))} aria-label="Bớt 5 phút">−</Button>
                    <span className="font-semibold tabular-nums min-w-[80px] text-center">{customMockDuration} phút</span>
                    <Button type="button" variant="outline" size="sm" onClick={() => setCustomMockDuration(d => Math.min(120, d + 5))} aria-label="Thêm 5 phút">+</Button>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <div className="mb-3 text-sm font-semibold text-slate-700">Listening</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "LISTENING").map(part => (
                      <button
                        type="button"
                        aria-pressed={selectedMockParts.includes(part.id)} 
                        key={part.id} 
                        className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${selectedMockParts.includes(part.id) ? 'border-primary bg-blue-50/30' : 'hover:border-primary'}`}
                        onClick={() => toggleMockPart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedMockParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-3 text-sm font-semibold text-slate-700">Reading</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "READING").map(part => (
                      <button
                        type="button"
                        aria-pressed={selectedMockParts.includes(part.id)} 
                        key={part.id} 
                        className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${selectedMockParts.includes(part.id) ? 'border-primary bg-blue-50/30' : 'hover:border-primary'}`}
                        onClick={() => toggleMockPart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedMockParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
                  </TabsContent>

                  <TabsContent value="practice" className="m-0 space-y-6">
            <div className="bg-blue-50 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-2 border border-blue-100">
              <span className="font-semibold text-blue-700 text-sm whitespace-nowrap">Chế độ Luyện tập:</span>
              <span className="text-blue-600 text-sm">Xem đáp án và giải thích ngay sau mỗi câu/nhóm câu hỏi.</span>
            </div>

            <div className="border rounded-xl p-5 bg-white shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light text-primary-hover rounded-lg">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Chọn Part để luyện tập</h3>
                </div>
                <div className="flex gap-2">
                  <Button 
                    disabled={selectedPracticeParts.length === 0 || starting}
                    className="min-w-[120px]"
                    onClick={handleStartPractice}
                  >
                    {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {findActive("practice", selectedPracticeParts) ? "Tiếp tục" : "Bắt đầu"}
                  </Button>
                  {findActive("practice", selectedPracticeParts) && (
                    <Button variant="outline" onClick={() => restart("practice", selectedPracticeParts)} disabled={starting}>Làm lại</Button>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <button
                  type="button"
                  aria-pressed={selectedPracticeParts.length === TOEIC_PARTS.length} 
                  className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${selectedPracticeParts.length === TOEIC_PARTS.length ? 'border-primary bg-blue-50/30' : 'hover:border-primary'}`}
                  onClick={toggleAllPracticeParts}
                >
                  <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                    {selectedPracticeParts.length === TOEIC_PARTS.length ? (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                    Chọn tất cả 7 Part
                  </div>
                  <span className="text-sm text-gray-500">200 câu</span>
                </button>

                <div>
                  <div className="mb-3 text-sm font-semibold text-slate-700">Listening</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "LISTENING").map(part => (
                      <button
                        type="button"
                        aria-pressed={selectedPracticeParts.includes(part.id)} 
                        key={part.id} 
                        className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${selectedPracticeParts.includes(part.id) ? 'border-primary bg-blue-50/30' : 'hover:border-primary'}`}
                        onClick={() => togglePracticePart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedPracticeParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-3 text-sm font-semibold text-slate-700">Reading</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "READING").map(part => (
                      <button
                        type="button"
                        aria-pressed={selectedPracticeParts.includes(part.id)} 
                        key={part.id} 
                        className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${selectedPracticeParts.includes(part.id) ? 'border-primary bg-blue-50/30' : 'hover:border-primary'}`}
                        onClick={() => togglePracticePart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedPracticeParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
                  </TabsContent>
                </div>
              </div>
            </Tabs>
          </div>
        </FullscreenModal>
      ) : null}
    </>
  );
}