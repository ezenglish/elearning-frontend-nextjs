import type { PartResponse, QuestionGroupResponse, QuestionResponse } from "@/types/exam-test";
import type { PracticeResult } from "@/types/practice";

export type RoomGroup = QuestionGroupResponse & { part_no: number };

const pad = (value: number) => String(value).padStart(2, "0");

/** 75 -> "01:15", 3675 -> "01:01:15" */
export function formatClock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export const isListening = (partNo: number) => partNo <= 4;

/** Part 1 and 2 print no text in a real exam: the student only hears it. */
export const isTextHidden = (partNo: number) => partNo <= 2;

export const PART_INSTRUCTIONS: Record<number, string> = {
  1: "Select the one statement that best describes what you see in the picture.",
  2: "Select the best response to the question.",
  3: "Select the best response to each question.",
  4: "Select the best response to each question.",
  5: "Select the best answer to complete the sentence.",
};

export const optionLabel = (label: string | null | undefined, index: number) =>
  label || String.fromCharCode(65 + index);

/** Part 2 has three choices; some imports carry an empty fourth one. */
export const visibleOptions = <T,>(partNo: number, options: T[]) =>
  partNo === 2 ? options.slice(0, 3) : options;

/** The groups of a test, keeping only the chosen parts and questions. */
export function pickGroups(
  parts: PartResponse[],
  { selectedParts, keep }: { selectedParts?: number[]; keep?: (question: QuestionResponse) => boolean } = {}
): RoomGroup[] {
  return parts
    .filter((part) => !selectedParts || selectedParts.includes(part.part_no))
    .flatMap((part) =>
      part.groups.map((group) => ({
        ...group,
        part_no: part.part_no,
        questions: keep ? group.questions.filter(keep) : group.questions,
      }))
    )
    .filter((group) => group.questions.length > 0);
}

/** "12" for one question, "32-34" for a group. */
export function questionRange(questions: QuestionResponse[]) {
  const first = questions[0]?.question_no;
  const last = questions[questions.length - 1]?.question_no;
  if (first === undefined) return "";
  return first === last ? `${first}` : `${first}-${last}`;
}

export const correctOptionId = (question: QuestionResponse) =>
  question.options.find((option) => option.is_correct)?.option_id;

export type AnswerStatus = "correct" | "wrong" | "skipped";

export function answerStatus(question: QuestionResponse, answers: Record<string, string>): AnswerStatus {
  const chosen = answers[question.question_id];
  if (!chosen) return "skipped";
  return chosen === correctOptionId(question) ? "correct" : "wrong";
}

export const groupHasTranslation = (group: QuestionGroupResponse) =>
  Boolean(group.transcript_vi) ||
  group.questions.some(
    (question) =>
      question.question_text_vi ||
      question.explanation_vi ||
      question.options.some((option) => option.option_text_vi)
  );

/** Parts whose text can hold the sentence that proves an answer. */
export const groupCanProve = (group: RoomGroup) =>
  [3, 4, 6, 7].includes(group.part_no) && Boolean(group.transcript || group.passage_text);

/**
 * The recorded directions of the Listening test: 0 opens the test, 1 to 4 open their part.
 * The files are public/audio/directions/D0.mp3 to D4.mp3.
 */
export const DIRECTIONS: Record<number, { title: string; text: string }> = {
  0: {
    title: "Listening Test",
    text: "Bài nghe gồm 4 phần và kéo dài khoảng 45 phút. Mỗi đoạn ghi âm chỉ phát một lần.",
  },
  1: {
    title: "Part 1",
    text: "Nhìn tranh, nghe bốn câu và chọn câu tả đúng tranh nhất. Các câu này không in trong đề.",
  },
  2: {
    title: "Part 2",
    text: "Nghe một câu hỏi hoặc câu nói và ba câu đáp, rồi chọn câu đáp hợp nhất. Các câu này không in trong đề.",
  },
  3: {
    title: "Part 3",
    text: "Nghe hội thoại giữa hai hoặc ba người. Mỗi hội thoại có ba câu hỏi, chọn đáp án đúng nhất cho từng câu.",
  },
  4: {
    title: "Part 4",
    text: "Nghe bài nói của một người. Mỗi bài có ba câu hỏi, chọn đáp án đúng nhất cho từng câu.",
  },
};

/** The directions to play before the group at `index` in an exam, or null. `heard` lists those already played. */
export function directionBefore(groups: RoomGroup[], index: number, heard: number[]): number | null {
  const part = groups[index]?.part_no;
  if (!part || !isListening(part) || groups[index - 1]?.part_no === part) return null;
  // Without recordings the student reads at their own pace.
  if (!groups.some((group) => group.part_no === part && group.audio_url)) return null;
  const wholeTest = [1, 2, 3, 4].every((no) => groups.some((group) => group.part_no === no));
  const due = part === 1 && wholeTest ? [0, 1] : [part];
  return due.find((no) => !heard.includes(no)) ?? null;
}

/** The part with the lowest accuracy, if any part has a mistake or a blank. */
export function weakestPart(parts: PracticeResult["parts"]) {
  const open = parts.filter((part) => part.total > 0 && part.accuracy < 100);
  if (open.length === 0) return null;
  return open.reduce((worst, part) => (part.accuracy < worst.accuracy ? part : worst));
}
