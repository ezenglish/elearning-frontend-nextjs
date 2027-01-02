/**
 * Splits an explanation into lines by what each one does (quotes the proof, reasons,
 * rules an option out...), so every kind can have its own colour. Reads plain text with
 * the labels our explanations use; any other line keeps the plain colour.
 */

export type ExplanationKind =
  | "evidence"
  | "clue"
  | "keyword"
  | "reason"
  | "paraphrase"
  | "right"
  | "wrong"
  | "tip"
  | "meaning"
  | "plain";

export interface ExplanationLine {
  kind: ExplanationKind;
  /** "Dẫn chứng", "(A) Sai"... */
  label?: string;
  text: string;
}

/** A label is followed by ":" or stands alone as the heading of the lines below it. */
const LABELS: [RegExp, ExplanationKind][] = [
  [/^(?:Dẫn chứng|Script|Trích dẫn|Câu trước|Câu hiện tại|Câu sau|\([A-D]\)\s*Có trong bài)/i, "evidence"],
  [/^(?:Manh mối|Tranh|Dấu hiệu)/i, "clue"],
  [/^(?:Từ kh[óo][áa]|Keywords?)/i, "keyword"],
  [/^(?:Paraphrase|Bài đọc|Đáp án)/i, "paraphrase"],
  [/^(?:Suy luận|Liên kết|Đối chiếu|Xét |Phân tích)/i, "reason"],
  [/^(?:Loại|Bẫy|Vì sao không chọn)/i, "wrong"],
  [/^(?:Mẹo|Lưu ý|Phân biệt|Cấu trúc|Cụm)/i, "tip"],
  [/^Dịch nghĩa/i, "meaning"],
];
/** Longer than any label we write: what stands before the colon is a sentence. */
const LONGEST_LABEL = 40;
/** "Dẫn chứng 2 (cho đáp án B — free initial consultation)" */
const LONG_LABEL = /^Dẫn chứng(?:\s*\d+)?\s*\([^"“]+\)$/i;

const VERDICT = /^(\([A-D]\)\s*(Đúng|Sai))\s*[—–:-]\s*(.*)$/;
const STEP = /^([1-3])\.\s+(\S.*)$/;
const STEP_KIND: ExplanationKind[] = ["clue", "reason", "right"];
const CHOICE = /^(?:Chọn|(?:Dịch nghĩa|Dựa vào nghĩa|Dựa vào ngữ pháp),\s*chọn)(?=\s)/i;
const RULED_OUT = /(?:^|[\s,])(?:nên|đều|bị|→) loại\b/i;
/** "gradually" (dần dần) tả..., không hợp */
const REJECTED_WORD = /^["“][^"”]+["”]\s*\(.*(?:không|chưa|sai|thiếu|thừa)/i;
const ABOUT_QUESTION = /^(?:Câu hỏi|Câu nói|Câu)\s*["“(]/;

export function readExplanation(explanation: string): ExplanationLine[] {
  const lines: ExplanationLine[] = [];
  /** What a heading or a numbered step says about the unlabelled lines below it. */
  let section: ExplanationKind | null = null;

  for (const raw of explanation.split(/\r?\n/)) {
    const line = raw.replace(/^[\s•*-]+(?=\S)/, "").trim();
    if (!line) continue;

    const verdict = line.match(VERDICT);
    if (verdict) {
      lines.push({ kind: verdict[2] === "Đúng" ? "right" : "wrong", label: verdict[1], text: verdict[3] });
      continue;
    }

    const step = line.match(STEP);
    if (step) {
      section = STEP_KIND[Number(step[1]) - 1];
      lines.push({ kind: section, label: line, text: "" });
      continue;
    }

    const colon = line.indexOf(":");
    const head = (colon < 0 ? line : line.slice(0, colon)).trim();
    const label = (head.length <= LONGEST_LABEL || LONG_LABEL.test(head)) && !CHOICE.test(line) && LABELS.find(([pattern]) => pattern.test(head));
    if (label && (colon > 0 || head.length < 14)) {
      const text = colon < 0 ? "" : line.slice(colon + 1).trim();
      lines.push({ kind: label[1], label: head, text });
      if (!text) section = label[1];
      else if (!STEP_KIND.includes(section ?? "plain")) section = null;
      continue;
    }

    const previous = lines.at(-1);
    // The translation of a quotation on a line of its own.
    if (previous?.kind === "evidence" && /^\((?![A-D]\))/.test(line)) {
      previous.text += ` ${line}`;
      continue;
    }

    const option = line.match(/^(\([A-D]\)(?:\s*(?:,|và)\s*\([A-D]\))*)\s*(.*)$/);
    const kind: ExplanationKind = CHOICE.test(line)
      ? "right"
      : option && section
        ? section
        : RULED_OUT.test(line) || REJECTED_WORD.test(line)
          ? "wrong"
          : ABOUT_QUESTION.test(line)
            ? "clue"
            : (section ?? (lines.some((l) => l.kind !== "plain") ? "reason" : "plain"));
    lines.push(option && section ? { kind, label: option[1], text: option[2] } : { kind, text: line });
  }
  return lines;
}
