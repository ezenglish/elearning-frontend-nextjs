import type { FullAssignment, FullPart, FullQuestion, FullQuestionGroup } from "@/types/assignment.type";

/** What each TOEIC part needs in the homework editor. */
export type ToeicPart = {
  no: number;
  name: string;
  /** Options shown for a new question. */
  options: number;
  /** Texts are only heard in the test, so they may stay empty. */
  audioOnly?: boolean;
  listening?: boolean;
  /** "Đoạn" when the questions share a recording or text, otherwise "Nhóm câu". */
  unit: "Đoạn" | "Nhóm câu";
  counts: number[];
  defaultCount: number;
};

export const TOEIC_PARTS: ToeicPart[] = [
  { no: 1, name: "Mô tả tranh", options: 4, audioOnly: true, listening: true, unit: "Nhóm câu", counts: [1, 2, 3, 6], defaultCount: 1 },
  { no: 2, name: "Hỏi và đáp", options: 3, audioOnly: true, listening: true, unit: "Nhóm câu", counts: [1, 5, 10, 25], defaultCount: 5 },
  { no: 3, name: "Hội thoại ngắn", options: 4, listening: true, unit: "Đoạn", counts: [1, 2, 3, 4, 5], defaultCount: 3 },
  { no: 4, name: "Bài nói ngắn", options: 4, listening: true, unit: "Đoạn", counts: [1, 2, 3, 4, 5], defaultCount: 3 },
  { no: 5, name: "Hoàn thành câu", options: 4, unit: "Nhóm câu", counts: [5, 10, 15, 20, 30], defaultCount: 10 },
  { no: 6, name: "Hoàn thành đoạn văn", options: 4, unit: "Đoạn", counts: [1, 2, 3, 4, 5], defaultCount: 4 },
  { no: 7, name: "Đọc hiểu", options: 4, unit: "Đoạn", counts: [1, 2, 3, 4, 5], defaultCount: 3 },
];

const OTHER_PART: ToeicPart = {
  no: 0,
  name: "",
  options: 4,
  listening: true,
  unit: "Nhóm câu",
  counts: [1, 5, 10, 15, 20],
  defaultCount: 5,
};

type PartName = Pick<FullPart, "part_no" | "title">;

/** Part titles are free text; only "Part 3..." titles follow the TOEIC layout. */
export function getPartKind(part: PartName): ToeicPart {
  const no = /^part\s*(\d)\b/i.exec(part.title?.trim() ?? "")?.[1];
  return TOEIC_PARTS.find((item) => item.no === Number(no)) ?? OTHER_PART;
}

export function partLabel(part: { part_no?: number; title?: string | null }): string {
  const title = part.title?.trim() ?? "";
  if (!title) return part.part_no == null ? "" : `Part ${part.part_no}`;
  if (/^part\s*\d/i.test(title) || part.part_no == null || part.part_no > 7) return title;
  return `Part ${part.part_no}: ${title}`;
}

const byOrder = <T extends { order_index: number }>(items: T[] | undefined) =>
  [...(items ?? [])].sort((a, b) => a.order_index - b.order_index);

export type QuestionEntry = {
  no: number;
  question: FullQuestion;
  group: FullQuestionGroup;
  part: FullPart;
};

export type GroupEntry = { group: FullQuestionGroup; part: FullPart; questions: QuestionEntry[] };
export type PartEntry = { part: FullPart; groups: GroupEntry[] };

/** The assignment in display order, with questions numbered from 1 throughout. */
export function outline(assignment: Pick<FullAssignment, "assignment_parts">): PartEntry[] {
  let no = 0;
  return byOrder(assignment.assignment_parts).map((part) => ({
    part,
    groups: byOrder(part.question_groups).map((group) => ({
      group,
      part,
      questions: byOrder(group.assignment_questions).map((question) => ({
        no: ++no,
        question,
        group,
        part,
      })),
    })),
  }));
}

export const flatQuestions = (parts: PartEntry[]): QuestionEntry[] =>
  parts.flatMap((part) => part.groups.flatMap((group) => group.questions));

export const sortedOptions = (question: FullQuestion) => byOrder(question.question_options);

export type QuestionDraft = {
  text: string;
  explanation: string;
  score: string;
  options: { label: string; text: string }[];
  correct: string | null;
};

export const optionLabels = (count: number) =>
  Array.from({ length: count }, (_, index) => String.fromCharCode(65 + index));

export function toDraft(question: FullQuestion, kind: ToeicPart): QuestionDraft {
  const saved = sortedOptions(question);
  return {
    text: question.question_text,
    explanation: question.explanation ?? "",
    score: String(Number(question.score ?? 1)),
    options: saved.length
      ? saved.map((option, index) => ({
          label: option.option_label?.trim() || String.fromCharCode(65 + index),
          text: option.option_text,
        }))
      : optionLabels(kind.options).map((label) => ({ label, text: "" })),
    correct: saved.find((option) => option.is_correct)?.option_label?.trim() ?? null,
  };
}

/** What still has to be filled in before students can answer the question. */
export function missingInDraft(draft: QuestionDraft, kind: ToeicPart): string[] {
  const missing: string[] = [];
  if (!kind.audioOnly) {
    if (!draft.text.trim()) missing.push("Chưa có nội dung câu hỏi");
    const empty = draft.options.filter((option) => !option.text.trim()).map((option) => option.label);
    if (empty.length) missing.push(`Còn thiếu đáp án ${empty.join(", ")}`);
  }
  if (!draft.correct) missing.push("Chưa chọn đáp án đúng");
  return missing;
}

export const missingInQuestion = (entry: QuestionEntry) => {
  const kind = getPartKind(entry.part);
  return missingInDraft(toDraft(entry.question, kind), kind);
};

export type PastedQuestion = {
  text: string;
  options: { label: string; text: string }[];
  correct: string | null;
  explanation: string;
};

const QUESTION = /^(?:câu\s*)?\d{1,3}\s*[.):]\s*(.*)$/i;
const OPTION = /^(\*?)\s*\(?([A-H])\s*[.):]\s*(.*)$/;
const ANSWER = /^(?:đáp án|đ\/a|answer|key)(?:\s+đúng)?\s*[:.\-]?\s*\(?([A-H])\b/i;
const EXPLANATION = /^(?:lời giải|giải thích|explanation)\s*[:.\-]\s*(.*)$/i;

/**
 * Reads questions pasted from Word ("1. ... / A. ... / Đáp án: B") or from
 * Excel (one row per question: text, options, correct letter).
 */
export function parsePastedQuestions(input: string): PastedQuestion[] {
  const result: PastedQuestion[] = [];
  let current: PastedQuestion | null = null;
  let field: "text" | "option" | "answer" | "explanation" = "text";
  let afterBlank = false;

  const start = (text: string) => {
    current = { text, options: [], correct: null, explanation: "" };
    result.push(current);
    field = "text";
    return current;
  };
  const append = (before: string, line: string) => (before ? `${before}\n${line}` : line);

  for (const raw of input.normalize("NFC").replace(/\r\n?/g, "\n").split("\n")) {
    const cells = raw.split("\t").map((cell) => cell.trim());
    if (cells.filter(Boolean).length >= 4) {
      const last = [...cells].reverse().find(Boolean) ?? "";
      const correct = /^[A-H]$/i.test(last) ? last.toUpperCase() : null;
      const values = cells.filter(Boolean);
      if (correct) values.pop();
      // A leading column of row numbers is not the question.
      if (/^(?:câu\s*)?\d{1,3}\.?$/i.test(values[0])) values.shift();
      const [text, ...options] = values;
      result.push({
        text,
        options: options.slice(0, 8).map((value, index) => {
          const label = String.fromCharCode(65 + index);
          const match = OPTION.exec(value);
          return { label, text: match && match[2] === label ? match[3] : value };
        }),
        correct,
        explanation: "",
      });
      current = null;
      continue;
    }

    const line = raw.trim();
    if (!line) {
      afterBlank = true;
      continue;
    }
    const wasBlank: boolean = afterBlank;
    afterBlank = false;
    const open = current as PastedQuestion | null;

    const answer = ANSWER.exec(line);
    if (answer && open) {
      open.correct = answer[1].toUpperCase();
      field = "answer";
      continue;
    }
    const explanation = EXPLANATION.exec(line);
    if (explanation && open) {
      open.explanation = explanation[1];
      field = "explanation";
      continue;
    }
    if (OPTION.test(line) && open) {
      // "A. ... B. ... C. ..." on one line is split at each next letter.
      let rest = line;
      while (rest) {
        const match = OPTION.exec(rest);
        if (!match) break;
        const [, star, label, body] = match;
        const next = String.fromCharCode(label.charCodeAt(0) + 1);
        const cut = body.search(new RegExp(`\\s\\*?\\(?${next}\\s*[.)]\\s`));
        open.options.push({ label, text: (cut < 0 ? body : body.slice(0, cut)).trim() });
        if (star) open.correct = label;
        rest = cut < 0 ? "" : body.slice(cut).trim();
      }
      field = "option";
      continue;
    }
    const question = QUESTION.exec(line);
    if (question) {
      start(question[1]);
      continue;
    }
    if (!open || (wasBlank && field !== "text")) {
      start(line);
    } else if (field === "option") {
      const last = open.options[open.options.length - 1];
      last.text = append(last.text, line);
    } else if (field === "explanation" || field === "answer") {
      open.explanation = append(open.explanation, line);
      field = "explanation";
    } else {
      open.text = append(open.text, line);
    }
  }

  return result
    .filter((item) => item.text.trim() || item.options.length)
    .map((item) => {
      // Two options with the same letter cannot be stored; number them again.
      const options = item.options
        .slice(0, 8)
        .map((option, index) => ({ label: String.fromCharCode(65 + index), text: option.text }));
      return {
        ...item,
        options,
        correct: options.some((option) => option.label === item.correct) ? item.correct : null,
      };
    });
}
