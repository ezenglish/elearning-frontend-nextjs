/**
 * Finds the sentences an explanation quotes inside the passage or the transcript,
 * so the exam room can underline them. The explanation stays the only source:
 * nothing extra is stored.
 */

export interface Quote {
  text: string;
  /** Its translation, as the explanation gives it in brackets. */
  vi?: string;
}

export interface Quotes {
  /** Sentences that prove the answer. */
  sentences: Quote[];
  /** The words that decide, usually inside one of the sentences. */
  keywords: Quote[];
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

/** The brackets right after a quotation; one more pair may stand inside. */
const TRANSLATION = /^["”]?\s*\(((?:[^()]|\([^()]*\))+)\)/;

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
  const sentences: Quote[] = [];
  const keywords: Quote[] = [];
  const hints: string[] = [];
  const text = (explanation ?? "")
    .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
  const lines = text.split("\n");
  for (const [index, line] of lines.entries()) {
    const whole = line.match(WHOLE_SENTENCE);
    if (whole) {
      sentences.push({ text: whole[1] });
      continue;
    }
    if (HINT_LINE.test(line)) hints.push(...[...line.matchAll(/["“]([^"“”]+)["”]/g)].map((m) => m[1]));
    const target = SENTENCE_LINE.test(line) ? sentences : KEYWORD_LINE.test(line) ? keywords : null;
    if (!target) continue;
    // Starting at a closing mark gives " (bản dịch...", which quotes nothing.
    const found = [...line.matchAll(QUOTED)].filter((m) => !/^\s*\(/.test(m[1]));
    const quoted = found.map((m): Quote => {
      const vi = line.slice(m.index + m[0].length).match(TRANSLATION)?.[1];
      return vi ? { text: m[1], vi } : { text: m[1] };
    });
    // The translation may stand on a line of its own.
    const last = quoted.at(-1);
    const below = lines[index + 1]?.match(/^\s*\((?![A-D]\))(.+)\)\s*$/)?.[1];
    if (last && !last.vi && below) last.vi = below;
    // "Paraphrase: words of the talk (bản dịch) = answer (bản dịch)" has no quotation marks.
    const plain = quoted.length === 0 && line.match(/Paraphrase:\s*(.+?)\s*(?:\(([^()]+)\)|[(=])/i);
    target.push(...quoted, ...(plain ? [{ text: plain[1], vi: plain[2] }] : []));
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

  for (const { text: sentence } of sentences) {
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
  for (const { text: keyword } of keywords) {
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

/** A text as its words, with the line and the sentence each one stands in. */
interface Words {
  texts: string[];
  line: number[];
  sentence: number[];
}

/** Where every sentence begins and ends, by its number. */
function sentenceRanges({ sentence }: Words): Map<number, { from: number; to: number }> {
  const ranges = new Map<number, { from: number; to: number }>();
  sentence.forEach((number, i) => {
    const range = ranges.get(number);
    if (range) range.to = i;
    else ranges.set(number, { from: i, to: i });
  });
  return ranges;
}

/**
 * Where the translation of a text says what `quotes` quote from the text itself. Our texts
 * and their translations have the same lines and nearly always the same sentences, so a
 * sentence the explanation translates in other words is still found by its place.
 */
export function findTranslation(source: Words, target: Words, quotes: Quotes): WordRange[] {
  const words = target.texts.map(sameWord);
  const wordsOf = (text: string) => splitWords(text).map((w) => sameWord(w.text));
  const aligned = source.line.at(-1) === target.line.at(-1);
  const sourceRanges = sentenceRanges(source);
  const targetRanges = sentenceRanges(target);
  const onLine = (ranges: Map<number, { from: number; to: number }>, lines: number[], line: number) =>
    [...ranges.values()].filter((range) => lines[range.from] === line);
  const sentences: WordRange[] = [];

  for (const quote of quotes.sentences) {
    const before = sentences.length;
    for (const part of quote.vi?.split(/…|\.\.\./) ?? []) {
      const wanted = wordsOf(part);
      if (wanted.length < 2) continue;
      const places = findAll(words, wanted);
      const place = places[0] ?? (wanted.length > 6 ? findAll(words, wanted, Math.min(4, Math.ceil(wanted.length / 8)))[0] : undefined);
      if (place) sentences.push({ from: place[0], to: place[1], kind: "sentence" });
    }
    if (sentences.length > before || !aligned) continue;

    const said = new Set(wordsOf(quote.vi ?? ""));
    const share = (range: { from: number; to: number }) => {
      let same = 0;
      for (let i = range.from; i <= range.to; i++) if (said.has(words[i])) same += 1;
      return same / (range.to - range.from + 1);
    };
    const found = new Set<{ from: number; to: number }>();
    for (const range of findQuotes(source.texts, { sentences: [quote], keywords: [], hints: [] })) {
      for (let number = source.sentence[range.from]; number <= source.sentence[range.to]; number++) {
        const own = sourceRanges.get(number);
        if (!own) continue;
        const line = source.line[own.from];
        const from = onLine(sourceRanges, source.line, line);
        const to = onLine(targetRanges, target.line, line);
        const index = from.indexOf(own);
        if (to.length === 0) continue;
        if (from.length === to.length) {
          found.add(to[index]);
          continue;
        }
        // The translation cuts the line in other sentences: the one that says the same, or else the one at the same height.
        const best = to.reduce((a, b) => (share(b) > share(a) ? b : a));
        const height = (own.from + own.to) / 2 - from[0].from;
        const scale = (to[to.length - 1].to - to[0].from + 1) / (from[from.length - 1].to - from[0].from + 1);
        const at = to[0].from + height * scale;
        found.add(share(best) >= 0.5 ? best : (to.find((r) => at <= r.to + 0.5) ?? to[to.length - 1]));
      }
    }
    for (const range of found) sentences.push({ from: range.from, to: range.to, kind: "sentence" });
  }

  const keywords: WordRange[] = [];
  for (const { vi } of quotes.keywords) {
    for (const part of vi?.split(/…|\.\.\./) ?? []) {
      const wanted = wordsOf(part);
      if (wanted.length === 0) continue;
      const inProof = ([from, to]: [number, number]) => sentences.some((s) => from >= s.from && to <= s.to);
      const place =
        findAll(words, wanted).find(inProof) ??
        (wanted.length > 3 ? findAll(words, wanted, Math.floor(wanted.length / 4)).find(inProof) : undefined);
      if (place) keywords.push({ from: place[0], to: place[1], kind: "keyword" });
    }
  }
  return [...sentences, ...keywords];
}

interface ReadText extends Words {
  box: HTMLTemplateElement;
  nodes: Text[];
  words: { text: string; start: number; end: number; node: number }[];
}

const BLOCK = "p, div, td, th, li, h1, h2, h3, h4, h5, h6, blockquote, pre";

/** Needs a browser. */
function readText(cleanHtml: string): ReadText {
  const box = document.createElement("template");
  box.innerHTML = cleanHtml;
  const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const nodes: Text[] = [];
  /** What stands between a node and the one before: a line break, or nothing when a word is only bold. */
  const breaks: string[] = [];
  let pending = "";
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType !== Node.TEXT_NODE) {
      if ((node as Element).matches("br, hr")) pending = "\n";
      continue;
    }
    const previous = nodes.at(-1);
    const sameBlock = previous?.parentElement?.closest(BLOCK) === node.parentElement?.closest(BLOCK);
    breaks.push(previous && !sameBlock ? "\n" : pending);
    pending = "";
    nodes.push(node as Text);
  }
  const words = nodes.flatMap((node, index) => splitWords(node.data).map((word) => ({ ...word, node: index })));
  const texts = words.map((word) => word.text);
  const places = placeWords(
    words.map((word, i) => {
      const previous = words[i - 1];
      if (!previous) return "";
      if (previous.node === word.node) return nodes[word.node].data.slice(previous.end, word.start);
      let between = nodes[previous.node].data.slice(previous.end);
      for (let n = previous.node + 1; n <= word.node; n++) {
        between += breaks[n] + (n === word.node ? nodes[n].data.slice(0, word.start) : nodes[n].data);
      }
      return between;
    }),
    texts
  );
  return { box, nodes, words, texts, ...places };
}

/** Words whose full stop does not end a sentence. */
const SHORT_FORM = /^(?:Mr|Ms|Mrs|Dr|Prof|St|Ave|Inc|Ltd|Co|Corp|No|Jr|Sr|vs|etc|Dept|ext|[A-Z]|[ap]m?)$/;

/** Line and sentence numbers, from what stands before every word. */
export function placeWords(gaps: string[], texts: string[]): { line: number[]; sentence: number[] } {
  let line = 0;
  let sentence = 0;
  let lineStart = 0;
  const places = gaps.map((before, i) => {
    const newLine = before.includes("\n");
    // "Nam 1:" at the start of a line is not part of what he says.
    const afterSpeaker = before.includes(":") && i - lineStart <= 2;
    if (newLine) {
      line += 1;
      lineStart = i;
    }
    // "8 A.M. on May 3", "Mr. Lee" and "Inc. said" go on; "8 A.M. We realize" does not.
    const clock = /^[AP]$/.test(texts[i - 2] ?? "") && texts[i - 1] === "M";
    const ends =
      /[.!?…]["”'’)]*\s/.test(before) &&
      !/^\p{Ll}/u.test(texts[i]) &&
      (clock || /[!?…]/.test(before) || !SHORT_FORM.test(texts[i - 1] ?? ""));
    if (newLine || afterSpeaker || ends) sentence += 1;
    return { line, sentence };
  });
  return { line: places.map((p) => p.line), sentence: places.map((p) => p.sentence) };
}

/**
 * Clean HTML (or plain text already made safe) with the quotations wrapped in
 * <mark class="evidence"> and <mark class="evidence-key">; `data-proof` holds the places
 * in `proofs` they belong to. With `separate`, every question gets its own colour and
 * its number. Needs a browser.
 */
export function markQuotes(cleanHtml: string, proofs: Proof[], separate: boolean): string {
  const text = readText(cleanHtml);
  return paint(text, proofs, proofs.map((proof) => findQuotes(text.texts, proof.quotes)), separate);
}

/** The same marks in the translation of `cleanSource`. */
export function markTranslation(cleanHtml: string, cleanSource: string, proofs: Proof[], separate: boolean): string {
  const text = readText(cleanHtml);
  const source = readText(cleanSource);
  return paint(text, proofs, proofs.map((proof) => findTranslation(source, text, proof.quotes)), separate);
}

/**
 * What the translation of `cleanSource` says for a part of it: the whole sentences the part
 * touches. Null when the two texts cannot be matched there. Needs a browser.
 */
export function translatePart(cleanSource: string, cleanTranslation: string, part: string): string | null {
  const target = readText(cleanTranslation);
  const quote = { text: part.replace(/…|\.\.\.|[/|]/g, " ") };
  const ranges = findTranslation(readText(cleanSource), target, { sentences: [quote], keywords: [], hints: [] });
  const { words, nodes, line } = target;
  const chosen = [...new Set(ranges.flatMap(({ from, to }) => words.slice(from, to + 1).map((_, i) => from + i)))].sort(
    (a, b) => a - b
  );
  let text = "";
  chosen.forEach((index, i) => {
    const word = words[index];
    const data = nodes[word.node].data;
    const before = words[chosen[i - 1]];
    const goesOn = before && chosen[i - 1] === index - 1;
    if (!goesOn || line[index] !== line[index - 1]) {
      // The sentence before keeps its full stop, this one its opening quotation mark.
      if (before) text += `${/^[^\s\p{L}\p{N}]*/u.exec(nodes[before.node].data.slice(before.end))![0]}${goesOn || line[index] !== line[chosen[i - 1]] ? "\n" : " "}`;
      text += /[“"‘(]*$/.exec(data.slice(0, word.start))![0];
    } else if (before.node === word.node) text += data.slice(before.end, word.start);
    else text += nodes[before.node].data.slice(before.end) + data.slice(0, word.start);
    text += word.text;
  });
  const last = words[chosen[chosen.length - 1]];
  if (!last) return null;
  return text + /^[^\s\p{L}\p{N}]*/u.exec(nodes[last.node].data.slice(last.end))![0];
}

function paint({ box, nodes, words }: ReadText, proofs: Proof[], found: WordRange[][], separate: boolean): string {
  // For every word, the proofs that quote it.
  const sentence = words.map(() => new Set<number>());
  const keyword = words.map(() => new Set<number>());
  const labels = words.map(() => new Set<number>());
  proofs.forEach((proof, p) => {
    const ranges = found[p];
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
