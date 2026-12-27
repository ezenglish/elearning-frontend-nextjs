import { TOEIC_PARTS, partQuestionCount } from "@/constants/exam-duration";

const ALL_PARTS: number[] = TOEIC_PARTS.map((part) => part.id);

/** 5400 -> "1 giờ 30 phút" */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} giây`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [hours && `${hours} giờ`, minutes && `${minutes} phút`].filter(Boolean).join(" ");
}

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

export const isExamMode = (mode: string) => mode === "exam" || mode === "mock";

const partsOf = (parts?: number[] | null) =>
  parts && parts.length > 0 ? [...parts].sort((a, b) => a - b) : ALL_PARTS;

export const questionsInParts = (parts?: number[] | null) => partQuestionCount(partsOf(parts));

/** "Thi thử đủ 7 part", "Luyện tập Part 5", "Làm lại câu sai" */
export function getAttemptLabel(mode: string, selectedParts?: number[] | null, skillName?: string | null): string {
  if (mode === "retry_wrong") return "Làm lại câu sai";
  if (skillName) return `Luyện dạng câu: ${skillName}`;
  const name = isExamMode(mode) ? "Thi thử" : "Luyện tập";
  const key = partsOf(selectedParts).join(",");
  if (key === ALL_PARTS.join(",")) return `${name} đủ 7 part`;
  if (key === "1,2,3,4") return `${name} Listening`;
  if (key === "5,6,7") return `${name} Reading`;
  return `${name} Part ${key.replaceAll(",", ", ")}`;
}
