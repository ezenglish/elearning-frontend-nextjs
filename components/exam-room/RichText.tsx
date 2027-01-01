import { useMemo } from "react";
import { markQuotes, type Proof } from "@/lib/evidence";
import { safeHtml } from "@/lib/safe-html";

/** Teacher content: HTML from the editor, or plain text whose line breaks matter. */
export function RichText({
  html,
  className = "",
  paper = false,
  proofs,
  separate = false,
}: {
  html: string;
  className?: string;
  /** Text printed in the exam itself, set like the paper. */
  paper?: boolean;
  /** Underline what these questions quote from the text. */
  proofs?: Proof[];
  /** A colour and a number for every question. */
  separate?: boolean;
}) {
  const isHtml = /<[a-z]/i.test(html);
  const shown = useMemo(() => {
    const clean = safeHtml(html).dangerouslySetInnerHTML.__html;
    return clean && proofs?.length ? markQuotes(clean, proofs, separate) : clean;
  }, [html, proofs, separate]);
  return (
    <div
      className={`max-w-none ${paper ? "exam-paper" : "leading-relaxed"} ${isHtml ? "" : "whitespace-pre-line"} ${className}`}
      dangerouslySetInnerHTML={{ __html: shown }}
    />
  );
}
