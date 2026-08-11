"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { FileText, Headphones, BookOpen, Target, Play, Circle, CheckCircle2, Loader2 } from "lucide-react";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useStartAttempt } from "@/hooks/practice/useStartAttempt";

const TOEIC_PARTS = [
  { id: 1, label: "Part 1", count: 6, section: "LISTENING" },
  { id: 2, label: "Part 2", count: 25, section: "LISTENING" },
  { id: 3, label: "Part 3", count: 39, section: "LISTENING" },
  { id: 4, label: "Part 4", count: 30, section: "LISTENING" },
  { id: 5, label: "Part 5", count: 30, section: "READING" },
  { id: 6, label: "Part 6", count: 16, section: "READING" },
  { id: 7, label: "Part 7", count: 54, section: "READING" },
];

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
  const [selectedMockParts, setSelectedMockParts] = useState<number[]>([]);
  const [selectedPracticeParts, setSelectedPracticeParts] = useState<number[]>(TOEIC_PARTS.map((p) => p.id));
  const [isOpen, setIsOpen] = useState(false);
  const { start, loading: starting } = useStartAttempt();

  const toggleMockPart = (id: number) => {
    setSelectedMockParts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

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
    
    try {
      // Only resume if the existing attempt is actually in_progress.
      // Completed/auto_submitted attempts are terminal - do NOT reuse them.
      const active = activeExamAttempt?.status === "in_progress" ? activeExamAttempt : null;
      if (active) {
        let url = STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, active.attemptId);
        if (mode === "listening") url += "?type=listening";
        else if (mode === "reading") url += "?type=reading";
        else if (mode === "parts") url += `?parts=${selectedMockParts.join(",")}`;
        router.push(url);
        setIsOpen(false);
        return;
      }

      const attempt = await start(bookId, testId, "exam");
      if (attempt && attempt.id) {
        let url = STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, attempt.id);
        if (mode === "listening") url += "?type=listening";
        else if (mode === "reading") url += "?type=reading";
        else if (mode === "parts") url += `?parts=${selectedMockParts.join(",")}`;
        
        router.push(url);
        setIsOpen(false);
      }
    } catch (err) {
      console.error("Failed to start mock test:", err);
    }
  };

  const restart = async (mode: "exam" | "practice") => {
    const active = mode === "exam" ? activeExamAttempt : activePracticeAttempt;
    if (!active || active.status !== "in_progress") return;
    const ok = window.confirm("Bạn đang có một bài chưa hoàn thành.\nNếu làm lại, bài hiện tại sẽ được bỏ và bạn sẽ bắt đầu một bài mới.");
    if (!ok) return;

    const attempt = await start(bookId, testId, mode, active.attemptId);
    if (!attempt?.id) return;
    const url = mode === "exam"
      ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, attempt.id)
      : `${STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attempt.id)}?part=1&parts=${TOEIC_PARTS.map((p) => p.id).join(",")}`;
    router.push(url);
    setIsOpen(false);
  };

  const handleStartPractice = async () => {
    if (selectedPracticeParts.length === 0) return;
    
    try {
      const active = activePracticeAttempt?.status === "in_progress" ? activePracticeAttempt : null;
      if (active) {
        const firstPart = Math.min(...selectedPracticeParts);
        let url = STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, active.attemptId);
        url += `?part=${firstPart}&parts=${selectedPracticeParts.join(",")}`;
        router.push(url);
        setIsOpen(false);
        return;
      }

      const attempt = await start(bookId, testId, "practice");
      if (attempt && attempt.id) {
        // Lấy part đầu tiên được chọn để hiển thị trước
        const firstPart = Math.min(...selectedPracticeParts);
        let url = STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attempt.id);
        url += `?part=${firstPart}&parts=${selectedPracticeParts.join(",")}`;
        
        router.push(url);
        setIsOpen(false);
      }
    } catch (err) {
      console.error("Failed to start practice:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Thi thử</Button>}
      </DialogTrigger>
      <DialogContent className="!max-w-[627px] !w-[627px] !h-[521px] !flex flex-col !p-0 !gap-0 overflow-hidden bg-gray-50/50 sm:rounded-2xl border-none">
        <div className="p-6 bg-white border-b shrink-0">
          <DialogTitle className="text-xl font-bold">Chọn chế độ</DialogTitle>
          <p className="text-sm text-gray-500 mt-1">{testTitle}</p>
        </div>

        <Tabs defaultValue={defaultTab} className="w-full flex-1 flex flex-col min-h-0">
          <div className="px-6 pt-4 bg-white shrink-0">
            <TabsList className="grid w-full grid-cols-2 h-12 bg-gray-100/80 rounded-lg p-1">
              <TabsTrigger value="exam" className="text-base rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <FileText className="w-4 h-4 mr-2" />
                Luyện thi
              </TabsTrigger>
              <TabsTrigger value="practice" className="text-base rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Target className="w-4 h-4 mr-2" />
                Luyện tập
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="exam" className="p-6 m-0 space-y-6 flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

          <TabsContent value="practice" className="p-6 m-0 space-y-6 flex-1 overflow-y-auto">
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
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}