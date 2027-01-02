import { useMemo } from "react";
import { markQuotes, markTranslation, type Proof } from "@/lib/evidence";
import { safeHtml } from "@/lib/safe-html";

/** Teacher content: HTML from the editor, or plain text whose line breaks matter. */
export function RichText({
  html,
  className = "",
  paper = false,
  proofs,
  translationOf,
  separate = false,
}: {
  html: string;
  className?: string;
  /** Text printed in the exam itself, set like the paper. */
  paper?: boolean;
  /** Underline what these questions quote from the text. */
  proofs?: Proof[];
  /** The text `html` translates: what the questions quote is underlined in the translation. */
  translationOf?: string;
  /** A colour and a number for every question. */
  separate?: boolean;
}) {
  const isHtml = /<[a-z]/i.test(html);
  const shown = useMemo(() => {
    const clean = safeHtml(html).dangerouslySetInnerHTML.__html;
    if (!clean || !proofs?.length) return clean;
    if (translationOf === undefined) return markQuotes(clean, proofs, separate);
    return markTranslation(clean, safeHtml(translationOf).dangerouslySetInnerHTML.__html, proofs, separate);
  }, [html, proofs, translationOf, separate]);
  return (
    <div
      className={`max-w-none ${paper ? "exam-paper" : "exam-text leading-relaxed"} ${isHtml ? "" : "whitespace-pre-line"} ${className}`}
      dangerouslySetInnerHTML={{ __html: shown }}
    />
  );
}
