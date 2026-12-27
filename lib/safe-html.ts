import DOMPurify from "dompurify";

/**
 * Props that show HTML written by teachers without its scripts: a script in a
 * passage could read the access token of everyone who opens it.
 */
export function safeHtml(html: string | null | undefined) {
  // DOMPurify needs a browser. This content is only ever loaded there.
  const clean = typeof window === "undefined" ? "" : DOMPurify.sanitize(html ?? "", { USE_PROFILES: { html: true } });
  return { dangerouslySetInnerHTML: { __html: clean } };
}
