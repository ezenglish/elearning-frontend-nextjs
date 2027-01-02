/** A text and its translation from the test. */
export interface Translation {
  html: string;
  vi: string;
  /** False while an answer is still open, because the translation gives answers away. */
  allowed: boolean;
}

/** A word, a phrase or a longer piece the student pointed at. */
export interface PickedWord {
  term: string;
  /** Too long for the dictionary: to be translated, with what the test has for it. */
  passage?: { translation?: Translation };
  /** The sentence around it. */
  sentence?: string;
  /** The test it is in, from the nearest `data-test-name`. */
  testName?: string;
  /** Where it stands in the window. */
  box: { left: number; top: number; right: number; bottom: number };
}

/**
 * Marks English text whose words can be looked up. "click": a click on a word is enough.
 * "select": the word must be selected, because a click there does something else, or the
 * text is partly Vietnamese.
 */
export const LOOKUP_CLICK = { "data-lookup": "click" } as const;
export const LOOKUP_SELECT = { "data-lookup": "select" } as const;

const translations = new WeakMap<Element, Translation>();

/** A ref for marked text whose sentences can be translated. */
export const offersTranslation =
  (html: string | null | undefined, vi: string | null | undefined, allowed: boolean) =>
  (element: HTMLElement | null) => {
    if (!element) return;
    if (html && vi) translations.set(element, { html, vi, allowed });
    else translations.delete(element);
  };

const WORD = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
const MAX_WORDS = 6;
const MAX_PASSAGE = 1500;
const MAX_SENTENCE = 300;
const BLOCK = "p, td, th, li, h1, h2, h3, h4, [data-lookup]";

const lookupArea = (node: Node | null) => {
  const element = node instanceof Element ? node : node?.parentElement;
  return element?.closest<HTMLElement>("[data-lookup]") ?? null;
};

/** The sentence a range stands in, inside its paragraph. */
function sentenceAround(range: Range) {
  const start = range.startContainer;
  const block = (start instanceof Element ? start : start.parentElement)?.closest(BLOCK);
  if (!block) return undefined;
  const before = document.createRange();
  before.selectNodeContents(block);
  before.setEnd(range.startContainer, range.startOffset);
  const text = block.textContent ?? "";
  const at = before.toString().length;
  // "Mr. Lee" and "9 A.M. on" go on, so a sentence ends where a capital follows a longer word.
  const ends = [...text.matchAll(/(?<=[\w)"”’]{3}[.?!]["”’]?)\s+(?=["“‘]?[A-Z])/g)].map((m) => m.index + m[0].length);
  const from = ends.findLast((end) => end <= at) ?? 0;
  const to = ends.find((end) => end > at) ?? text.length;
  const sentence = text.slice(from, to).replace(/\s+/g, " ").trim();
  // A whole table or a Vietnamese explanation is no sentence to read the word in.
  return sentence.length > MAX_SENTENCE || /[à-ỹđ]/i.test(sentence) || !sentence.includes(" ")
    ? undefined
    : sentence;
}

function toPicked(range: Range, term: string): PickedWord | null {
  const { left, top, right, bottom } = range.getBoundingClientRect();
  if (right <= left) return null;
  const testName = lookupArea(range.startContainer)?.closest<HTMLElement>("[data-test-name]")?.dataset.testName;
  return { term, sentence: sentenceAround(range), testName, box: { left, top, right, bottom } };
}

function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  if (document.caretPositionFromPoint) {
    const caret = document.caretPositionFromPoint(x, y);
    return caret && { node: caret.offsetNode, offset: caret.offset };
  }
  const range = document.caretRangeFromPoint?.(x, y);
  return range ? { node: range.startContainer, offset: range.startOffset } : null;
}

/** The English word under the pointer, if a click there may look it up. */
export function wordAtPoint(x: number, y: number): PickedWord | null {
  const caret = caretAt(x, y);
  if (caret?.node.nodeType !== Node.TEXT_NODE || lookupArea(caret.node)?.dataset.lookup !== "click") return null;
  for (const match of (caret.node as Text).data.matchAll(WORD)) {
    if (caret.offset < match.index || caret.offset > match.index + match[0].length) continue;
    const range = document.createRange();
    range.setStart(caret.node, match.index);
    range.setEnd(caret.node, match.index + match[0].length);
    // The caret also jumps to a word from the empty space beside it.
    const inside = [...range.getClientRects()].some(
      (r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2,
    );
    return inside ? toPicked(range, match[0]) : null;
  }
  return null;
}

/** Half a word at either end is the whole word. */
function wholeWords(selected: Range) {
  const range = selected.cloneRange();
  const { startContainer: first, endContainer: last } = range;
  if (first instanceof Text && /[A-Za-z]/.test(first.data[range.startOffset] ?? "")) {
    range.setStart(first, first.data.slice(0, range.startOffset).search(/[A-Za-z]*$/));
  }
  if (last instanceof Text && /[A-Za-z]/.test(last.data[range.endOffset - 1] ?? "")) {
    range.setEnd(last, range.endOffset + /^[A-Za-z]*/.exec(last.data.slice(range.endOffset))![0].length);
  }
  return range;
}

/** The selected word, phrase or piece of text, if it is English that can be looked up or translated. */
export function selectedWord(): PickedWord | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = wholeWords(selection.getRangeAt(0));
  const area = lookupArea(range.startContainer);
  if (!area || !area.contains(range.commonAncestorContainer)) return null;
  const text = range.toString().replace(/\s+/g, " ").trim();
  const term = text.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
  if (/^[A-Za-z][A-Za-z'’ -]*$/.test(term) && term.split(" ").length <= MAX_WORDS) return toPicked(range, term);
  // Explanations mix both languages; they say what they quote in Vietnamese themselves.
  if (text.length > MAX_PASSAGE || text.split(" ").length < 3 || /[à-ỹđ]/i.test(text)) return null;
  const picked = toPicked(range, text);
  return picked && { ...picked, passage: { translation: translations.get(area) } };
}
