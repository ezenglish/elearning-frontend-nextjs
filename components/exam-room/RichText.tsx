import { safeHtml } from "@/lib/safe-html";

/** Teacher content: HTML from the editor, or plain text whose line breaks matter. */
export function RichText({ html, className = "" }: { html: string; className?: string }) {
  const isHtml = /<[a-z]/i.test(html);
  return (
    <div
      className={`max-w-none leading-relaxed ${isHtml ? "" : "whitespace-pre-line"} ${className}`}
      {...safeHtml(html)}
    />
  );
}
