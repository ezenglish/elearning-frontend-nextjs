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

interface TestModeModalProps {
  bookId: string;
  testId: string;
  testTitle: string;
  trigger?: React.ReactNode;
  defaultTab?: "exam" | "practice";
  activeExamAttempt?: {
    attemptId: string;
    mode: string;
    status: string;
    startedAt: string | Date;
  } | null;
  activePracticeAttempt?: {
    attemptId: string;
    mode: string;
    status: string;
    startedAt: string | Date;
  } | null;
}

export function TestModeModal({ bookId, testId, testTitle, trigger, defaultTab = "exam", activeExamAttempt, activePracticeAttempt }: TestModeModalProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const [selectedMockParts, setSelectedMockParts] = useState<number[]>([]);
  const [selectedPracticeParts, setSelectedPracticeParts] = useState<number[]>(TOEIC_PARTS.map((p) => p.id));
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

  const [customPracticeDuration, setCustomPracticeDuration] = useState<number>(75);

  // Update default custom duration when selected parts change
  React.useEffect(() => {
    setCustomMockDuration(partDuration(selectedMockParts));
  }, [selectedMockParts]);

  React.useEffect(() => {
    setCustomPracticeDuration(partDuration(selectedPracticeParts));
  }, [selectedPracticeParts]);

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

  const handleStartMock = async (mode: "full" | "listening" | "reading" | "parts") => {
    if (mode === "parts" && selectedMockParts.length === 0) return;
    const parts = mode === "listening" ? [1, 2, 3, 4]
      : mode === "reading" ? [5, 6, 7]
      : mode === "parts" ? selectedMockParts
      : TOEIC_PARTS.map((p) => p.id);

    // Determine duration: parts allows custom; others use default
    let duration: number | undefined;
    if (mode === "full") duration = FULL_TEST_DURATION;
    else if (mode === "listening") duration = LISTENING_DURATION;
    else if (mode === "reading") duration = READING_DURATION;
    else if (mode === "parts") duration = customMockDuration;

    try {
      const active = activeExamAttempt?.status === "in_progress" ? activeExamAttempt : null;
      const attempt = await start(bookId, testId, "exam", active?.attemptId, parts, duration);
      if (attempt && attempt.id) {
        let url = STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, attempt.id);
        const params = new URLSearchParams();
        if (mode === "listening") params.set("type", "listening");
        else if (mode === "reading") params.set("type", "reading");
        else if (mode === "parts") params.set("parts", selectedMockParts.join(","));
        if (duration !== undefined) params.set("duration", String(duration));
        const queryString = params.toString();
        if (queryString) url += `?${queryString}`;
        router.push(url);
        setIsOpen(false);
      }
    } catch (err) {
      console.error("Failed to start mock test:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể bắt đầu bài thi. Vui lòng thử lại.")
      );
    }
  };

  const restart = async (mode: "exam" | "practice") => {
    const active = mode === "exam" ? activeExamAttempt : activePracticeAttempt;
    if (!active || active.status !== "in_progress") return;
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
      const attempt = await start(bookId, testId, mode, active.attemptId);
      if (!attempt?.id) return;
      const url = mode === "exam"
        ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, attempt.id)
        : `${STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attempt.id)}?part=1&parts=${TOEIC_PARTS.map((p) => p.id).join(",")}`;
      router.push(url);
      setIsOpen(false);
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
      const active = activePracticeAttempt?.status === "in_progress" ? activePracticeAttempt : null;
      const attempt = await start(bookId, testId, "practice", active?.attemptId, selectedPracticeParts, customPracticeDuration);
      if (attempt && attempt.id) {
        const firstPart = Math.min(...selectedPracticeParts);
        let url = STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attempt.id);
        const params = new URLSearchParams();
        params.set("part", String(firstPart));
        params.set("parts", selectedPracticeParts.join(","));
        if (customPracticeDuration !== undefined) params.set("duration", String(customPracticeDuration));
        url += `?${params.toString()}`;

        router.push(url);
        setIsOpen(false);
      }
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
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-[#00a8f3] transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Full Test</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Làm như thi thật</p>
                <Button disabled={starting} className="w-full mb-2 bg-[#00a8f3] hover:bg-[#0096da] text-white" onClick={() => handleStartMock("full")}>
                  {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />} {activeExamAttempt?.status === "in_progress" ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                {activeExamAttempt?.status === "in_progress" && (
                  <Button variant="outline" className="w-full mb-4" onClick={() => restart("exam")} disabled={starting}>Làm lại</Button>
                )}
                <div className="flex gap-2 text-xs text-gray-500 justify-center font-medium">
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">120 phút</span>
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">200 câu</span>
                </div>
              </div>

              {/* Listening */}
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-[#00a8f3] transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Thi Listening</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Thi riêng phần nghe</p>
                <Button disabled={starting} className="w-full mb-4 bg-[#00a8f3] hover:bg-[#0096da] text-white" onClick={() => handleStartMock("listening")}>
                  {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />} {activeExamAttempt?.status === "in_progress" ? "Tiếp tục" : "Bắt đầu"}
                </Button>
                <div className="flex gap-2 text-xs text-gray-500 justify-center font-medium">
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">45 phút</span>
                  <span className="bg-blue-50/50 text-blue-700 px-2 py-1 rounded-full">100 câu</span>
                </div>
              </div>

              {/* Reading */}
              <div className="border rounded-xl p-5 bg-white shadow-sm flex flex-col hover:border-[#00a8f3] transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Thi Reading</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6 flex-1">Thi riêng phần đọc</p>
                <Button disabled={starting} className="w-full mb-4 bg-[#00a8f3] hover:bg-[#0096da] text-white" onClick={() => handleStartMock("reading")}>
                  {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />} {activeExamAttempt?.status === "in_progress" ? "Tiếp tục" : "Bắt đầu"}
                </Button>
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
                  <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Thi theo Part</h3>
                    <p className="text-sm text-gray-500">Chọn Part cụ thể để thi thử</p>
                  </div>
                </div>
                <Button 
                  disabled={selectedMockParts.length === 0 || starting}
                  className="bg-[#89d5ff] hover:bg-[#5bc1ff] text-white font-semibold min-w-[120px]"
                  onClick={() => handleStartMock("parts")}
                >
                  {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2 fill-current" />} {activeExamAttempt?.status === "in_progress" ? "Tiếp tục" : "Bắt đầu"}
                </Button>
              </div>

              {/* Summary + Custom duration */}
              {selectedMockParts.length > 0 && (
                <div className="mt-4 p-4 bg-blue-50/30 border border-[#00a8f3]/30 rounded-lg">
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700 mb-3">
                    <span><strong>Part:</strong> {selectedMockParts.sort((a,b)=>a-b).join(", ")}</span>
                    <span><strong>Tổng câu:</strong> {partQuestionCount(selectedMockParts)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Thời gian làm bài:</span>
                    <Button type="button" variant="outline" size="sm" onClick={() => setCustomMockDuration(d => Math.max(1, d - 5))}>-</Button>
                    <span className="font-mono font-semibold min-w-[80px] text-center">{customMockDuration} phút</span>
                    <Button type="button" variant="outline" size="sm" onClick={() => setCustomMockDuration(d => Math.min(120, d + 5))}>+</Button>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">LISTENING</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "LISTENING").map(part => (
                      <div 
                        key={part.id} 
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedMockParts.includes(part.id) ? 'border-[#00a8f3] bg-blue-50/30' : 'hover:border-gray-300'}`}
                        onClick={() => toggleMockPart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedMockParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-[#00a8f3]" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">READING</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "READING").map(part => (
                      <div 
                        key={part.id} 
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedMockParts.includes(part.id) ? 'border-[#00a8f3] bg-blue-50/30' : 'hover:border-gray-300'}`}
                        onClick={() => toggleMockPart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedMockParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-[#00a8f3]" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
                  </TabsContent>

                  <TabsContent value="practice" className="m-0 space-y-6">
            <div className="bg-[#f0f7ff] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-2 border border-blue-100">
              <span className="font-semibold text-blue-700 text-sm whitespace-nowrap">Chế độ Luyện tập:</span>
              <span className="text-blue-600 text-sm">Xem đáp án và giải thích ngay sau mỗi câu/nhóm câu hỏi.</span>
            </div>

            <div className="border rounded-xl p-5 bg-white shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Chọn Part để luyện tập</h3>
                </div>
                <div className="flex gap-2">
                  <Button 
                    disabled={selectedPracticeParts.length === 0 || starting}
                    className="bg-[#89d5ff] hover:bg-[#5bc1ff] text-white font-semibold min-w-[120px]"
                    onClick={handleStartPractice}
                  >
                    {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2 fill-current" />} {activePracticeAttempt?.status === "in_progress" ? "Tiếp tục" : "Bắt đầu"}
                  </Button>
                  {activePracticeAttempt?.status === "in_progress" && (
                    <Button variant="outline" onClick={() => restart("practice")} disabled={starting}>Làm lại</Button>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div 
                  className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedPracticeParts.length === TOEIC_PARTS.length ? 'border-[#00a8f3] bg-blue-50/30' : 'hover:border-gray-300'}`}
                  onClick={toggleAllPracticeParts}
                >
                  <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                    {selectedPracticeParts.length === TOEIC_PARTS.length ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00a8f3]" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                    Chọn tất cả 7 Part
                  </div>
                  <span className="text-sm text-gray-500">200 câu</span>
                </div>

                <div>
                  <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">LISTENING</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "LISTENING").map(part => (
                      <div 
                        key={part.id} 
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedPracticeParts.includes(part.id) ? 'border-[#00a8f3] bg-blue-50/30' : 'hover:border-gray-300'}`}
                        onClick={() => togglePracticePart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedPracticeParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-[#00a8f3]" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">READING</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TOEIC_PARTS.filter(p => p.section === "READING").map(part => (
                      <div 
                        key={part.id} 
                        className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedPracticeParts.includes(part.id) ? 'border-[#00a8f3] bg-blue-50/30' : 'hover:border-gray-300'}`}
                        onClick={() => togglePracticePart(part.id)}
                      >
                        <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
                          {selectedPracticeParts.includes(part.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-[#00a8f3]" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300" />
                          )}
                          {part.label}
                        </div>
                        <span className="text-sm text-gray-500">{part.count} câu</span>
                      </div>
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