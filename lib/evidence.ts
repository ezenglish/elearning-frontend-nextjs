/**
 * Finds the sentences an explanation quotes inside the passage or the transcript,
 * so the exam room can underline them. The explanation stays the only source:
 * nothing extra is stored.
 */

export interface Quotes {
  /** Sentences that prove the answer. */
  sentences: string[];
  /** The words that decide, usually inside one of the sentences. */
  keywords: string[];
  /** Words the reasoning repeats; marked only where they stand in one of the sentences. */
  hints: string[];
}

/** A run of words of the text, first and last included. */
export interface WordRange {
  from: number;
  to: number;
  kind: "sentence" | "keyword";
}

/** Labels our explanations use; a teacher can write them too. */
const SENTENCE_LINE =
  /^[\s•*-]*(?:\([A-D]\)\s*Có trong bài|Dẫn chứng|Script|Trích dẫn)/i;
/** The whole sentence up to its translation, which may hold quotation marks of its own. */
const WHOLE_SENTENCE = /^[\s•*-]*(?:Câu trước|Câu hiện tại|Câu sau|Dịch nghĩa)\s*:\s*["“]?(.+?)["”]?\s*(?:\(Dịch|→|$)/i;
const HINT_LINE = /^[\s•*-]*(?:Suy luận|Liên kết|Manh mối)/i;
const KEYWORD_LINE = /^[\s•*-]*(?:Từ khóa|Từ khoá|Keywords?|Bài đọc|Paraphrase)/i;
/** What follows an inserted quotation mark when it closes the quotation. */
const QUOTED = /["“](.+?)["”](?=\s*(?:[([]|→|[-–—…/+,;.]|$))/g;

const BLANK = /^-{3,}/;
const WORD = /-{3,}\s*\(\d+\)|[\p{L}\p{N}$%£€]+/gu;
/** A blank can hide a whole sentence. */
const LONGEST_ANSWER = 40;

export function splitWords(text: string) {
  return [...text.matchAll(WORD)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
}

/** Capital I and small l look alike in the printed tests, so they count as the same letter. */
const sameWord = (word: string) => word.toLowerCase().replace(/l/g, "i");

export function readQuotes(explanation: string | null | undefined): Quotes {
  const sentences: string[] = [];
  const keywords: string[] = [];
  const hints: string[] = [];
  const text = (explanation ?? "")
    .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
  for (const line of text.split("\n")) {
    const whole = line.match(WHOLE_SENTENCE);
    if (whole) {
      sentences.push(whole[1]);
      continue;
    }
    if (HINT_LINE.test(line)) hints.push(...[...line.matchAll(/["“]([^"“”]+)["”]/g)].map((m) => m[1]));
    const target = SENTENCE_LINE.test(line) ? sentences : KEYWORD_LINE.test(line) ? keywords : null;
    if (!target) continue;
    const quoted = [...line.matchAll(QUOTED)].map((m) => m[1]);
    // "Paraphrase: words of the talk (bản dịch) = answer (bản dịch)" has no quotation marks.
    const plain = quoted.length === 0 && line.match(/Paraphrase:\s*(.+?)\s*[(=]/i);
    target.push(...quoted, ...(plain ? [plain[1]] : []));
  }
  return { sentences, keywords, hints };
}

/**
 * Where `wanted` ends in `words` from `start`. A blank stands for any answer. `slips`
 * is how many words may be missing, added or spelled another way.
 */
function matchAt(words: string[], start: number, wanted: string[], slips: number): number | null {
  const tried = new Set<string>();
  const walk = (at: number, next: number, same: number, left: number): number | null => {
    if (next === wanted.length) return same * 2 >= wanted.length ? at - 1 : null;
    const key = `${at} ${next} ${left}`;
    if (at >= words.length || tried.has(key)) return null;
    tried.add(key);
    if (BLANK.test(words[at])) {
      for (let used = 0; used <= LONGEST_ANSWER && next + used <= wanted.length; used++) {
        const end = walk(at + 1, next + used, same, left);
        if (end !== null) return end;
      }
      return null;
    }
    if (words[at] === wanted[next]) return walk(at + 1, next + 1, same + 1, left);
    if (left === 0) return null;
    return (
      walk(at + 1, next + 1, same, left - 1) ?? walk(at + 1, next, same, left - 1) ?? walk(at, next + 1, same, left - 1)
    );
  };
  return walk(start, 0, 0, slips);
}

function findAll(words: string[], wanted: string[], slips = 0): [number, number][] {
  const found: [number, number][] = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i] !== wanted[0] && !BLANK.test(words[i])) continue;
    const end = matchAt(words, i, wanted, slips);
    if (end !== null) found.push([i, end]);
  }
  return found;
}

/** Distance between two runs of words, 0 when one holds the other. */
const gap = (a: [number, number], b: [number, number]) => Math.max(0, a[0] - b[1], b[0] - a[1]);

/** The quotations as runs of `words`, the words of the passage or the transcript in order. */
export function findQuotes(words: string[], { sentences, keywords, hints }: Quotes): WordRange[] {
  const text = words.map((word) => (BLANK.test(word) ? word : sameWord(word)));
  const wordsOf = (quote: string) => splitWords(quote).map((w) => sameWord(w.text));
  const ranges: WordRange[] = [];

  for (const sentence of sentences) {
    // "first part … second part": each part on its own, close to the one before.
    let last: [number, number] | null = null;
    for (const part of sentence.split(/…|\.\.\.|-{3,}\s*(?:\(\d+\))?| \/ | \| /)) {
      const wanted = wordsOf(part);
      if (wanted.length < (last ? 2 : 3) && wanted.length < wordsOf(sentence).length) continue;
      if (wanted.length === 0) continue;
      let places = findAll(text, wanted);
      // A long quotation may differ from the text in a word or two.
      if (places.length === 0 && wanted.length > 6) {
        places = findAll(text, wanted, Math.min(5, Math.ceil(wanted.length / 6)));
      }
      if (places.length === 0) continue;
      const before: [number, number] | null = last;
      const best: [number, number] = before ? places.reduce((a, b) => (gap(b, before) < gap(a, before) ? b : a)) : places[0];
      ranges.push({ from: best[0], to: best[1], kind: "sentence" });
      last = best;
    }
  }

  const proof = ranges.map((r): [number, number] => [r.from, r.to]);
  for (const keyword of keywords) {
    for (const part of keyword.split(/…|\.\.\./)) {
      const wanted = wordsOf(part);
      if (wanted.length === 0) continue;
      const places = findAll(text, wanted);
      if (places.length === 0) continue;
      const away = (place: [number, number]) => Math.min(...proof.map((p) => gap(place, p)));
      const best = proof.length > 0 ? places.reduce((a, b) => (away(b) < away(a) ? b : a)) : places[0];
      ranges.push({ from: best[0], to: best[1], kind: "keyword" });
    }
  }
  for (const hint of hints) {
    const wanted = wordsOf(hint);
    const place = wanted.length > 0 && findAll(text, wanted).find(([from, to]) => proof.some((p) => from >= p[0] && to <= p[1]));
    // A hint that repeats a whole sentence says nothing more than the underline.
    if (place && !proof.some((p) => p[0] === place[0] && p[1] === place[1])) {
      ranges.push({ from: place[0], to: place[1], kind: "keyword" });
    }
  }
  return ranges;
}

/** What one question quotes. */
export interface Proof {
  questionNo?: number;
  quotes: Quotes;
}

/** As many colours as a text has questions, see `.proof-1` in globals.css. */
const COLOURS = 5;
export const proofColour = (index: number) => `proof-${(index % COLOURS) + 1}`;

/**
 * Clean HTML (or plain text already made safe) with the quotations wrapped in
 * <mark class="evidence"> and <mark class="evidence-key">; `data-proof` holds the places
 * in `proofs` they belong to. With `separate`, every question gets its own colour and
 * its number. Needs a browser.
 */
export function markQuotes(cleanHtml: string, proofs: Proof[], separate: boolean): string {
  const box = document.createElement("template");
  box.innerHTML = cleanHtml;
  const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  const words = nodes.flatMap((node, index) => splitWords(node.data).map((word) => ({ ...word, node: index })));
  const texts = words.map((word) => word.text);
  // For every word, the proofs that quote it.
  const sentence = words.map(() => new Set<number>());
  const keyword = words.map(() => new Set<number>());
  const labels = words.map(() => new Set<number>());
  proofs.forEach((proof, p) => {
    const ranges = findQuotes(texts, proof.quotes);
    for (const range of ranges) {
      for (let i = range.from; i <= range.to; i++) (range.kind === "sentence" ? sentence : keyword)[i].add(p);
    }
    if (!separate || !proof.questionNo) return;
    for (const range of ranges) {
      // The number goes where a marked run begins, not at a keyword inside it.
      const i = range.from;
      if (i === 0 || !(sentence[i - 1].has(p) || keyword[i - 1].has(p))) labels[i].add(proof.questionNo);
    }
  });

  // Cut every text node where the marking changes. The gap between two marked words is marked too.
  nodes.forEach((node, index) => {
    const pieces: { start: number; end: number; key: string; word: number }[] = [];
    words.forEach((word, i) => {
      if (word.node !== index || sentence[i].size + keyword[i].size === 0) return;
      const key = `${[...sentence[i]]}|${[...keyword[i]]}`;
      const previous = pieces.at(-1);
      const follows = i > 0 && words[i - 1].node === index && previous?.end === words[i - 1].end;
      if (previous && follows && previous.key === key && labels[i].size === 0) {
        previous.end = word.end;
        return;
      }
      let start = word.start;
      if (previous && follows && [...sentence[i]].some((p) => sentence[i - 1].has(p))) {
        // Inside one sentence the underline goes on under the space before a keyword.
        if (keyword[i].size > 0 || labels[i].size > 0) previous.end = word.start;
        else start = previous.end;
      }
      pieces.push({ start, end: word.end, key, word: i });
    });
    if (pieces.length === 0) return;
    const parts = document.createDocumentFragment();
    let at = 0;
    for (const piece of pieces) {
      const inSentence = [...sentence[piece.word]];
      const asKeyword = [...keyword[piece.word]];
      const mark = document.createElement("mark");
      if (inSentence.length > 0) mark.classList.add("evidence");
      if (asKeyword.length > 0) mark.classList.add("evidence-key");
      if (separate) mark.classList.add(proofColour(asKeyword[0] ?? inSentence[0]));
      mark.dataset.proof = [...new Set([...inSentence, ...asKeyword])].join(" ");
      if (labels[piece.word].size > 0) mark.dataset.label = [...labels[piece.word]].join(", ");
      mark.textContent = node.data.slice(piece.start, piece.end);
      parts.append(node.data.slice(at, piece.start), mark);
      at = piece.end;
    }
    parts.append(node.data.slice(at));
    node.replaceWith(parts);
  });
  return box.innerHTML;
}
