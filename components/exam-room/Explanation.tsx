import { useMemo } from "react";
import { RichText } from "./RichText";
import { LOOKUP_SELECT } from "@/lib/picked-word";
import { readExplanation, type ExplanationKind } from "@/lib/explanation";

/** One colour for each kind of line. */
const TONES: Record<ExplanationKind, { label: string; text: string }> = {
  evidence: { label: "bg-blue-100 text-blue-800", text: "text-blue-800" },
  clue: { label: "bg-cyan-100 text-cyan-900", text: "text-cyan-900" },
  keyword: { label: "bg-amber-100 text-amber-900", text: "text-amber-900" },
  reason: { label: "bg-violet-100 text-violet-800", text: "text-violet-800" },
  paraphrase: { label: "bg-pink-100 text-pink-800", text: "text-pink-800" },
  right: { label: "bg-green-100 text-green-800", text: "text-green-800" },
  wrong: { label: "bg-red-100 text-red-800", text: "text-red-800" },
  tip: { label: "bg-orange-100 text-orange-900", text: "text-orange-900" },
  meaning: { label: "bg-slate-200 text-slate-800", text: "text-slate-700" },
  plain: { label: "", text: "text-slate-900" },
};

/** A quotation with a thin underline, its translation on the next line. */
function Quoted({ text }: { text: string }) {
  const pieces = text
    .split(/(["“][^"“”]+["”]|\((?:[^()]|\([^()]*\))+\)|→.*$)/)
    .filter((piece) => !/^[\s.]*$/.test(piece));
  return pieces.map((piece, index) => {
    if (/^["“]/.test(piece)) {
      return (
        <span key={index} className="underline decoration-blue-300 decoration-1 underline-offset-4">
          {piece}
        </span>
      );
    }
    if (piece.startsWith("→") || (piece.startsWith("(") && /^["“]/.test(pieces[index - 1] ?? ""))) {
      return (
        <span key={index} className="mt-0.5 block text-slate-600">
          {piece.replace(/^→\s*|^\((?:Dịch:\s*)?|\)$/g, "")}
        </span>
      );
    }
    return piece;
  });
}

/** An explanation with a colour for the proof, the reasoning, the wrong options and so on. */
export function Explanation({ text }: { text: string }) {
  const isHtml = /<[a-z]/i.test(text);
  const lines = useMemo(() => (isHtml ? [] : readExplanation(text)), [isHtml, text]);
  if (isHtml) return <RichText html={text} />;
  return (
    <div {...LOOKUP_SELECT} className="exam-text space-y-1.5 leading-relaxed">
      {lines.map(({ kind, label, text: content }, index) => (
        <p key={index} className={TONES[kind].text}>
          {label && (
            <strong className={`mr-1.5 rounded box-decoration-clone px-1.5 py-0.5 font-semibold ${TONES[kind].label}`}>
              {label}
            </strong>
          )}
          {kind === "evidence" || kind === "meaning" ? <Quoted text={content} /> : content}
        </p>
      ))}
    </div>
  );
}
