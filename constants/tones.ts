/**
 * Accent colours. Blue is the brand and the colour of every action; the others
 * tell kinds of content apart: one per menu area, and orange for Listening
 * against blue for Reading inside a test.
 * Use: `data-tone={TONES.words}` on an element, then `bg-tone-soft`, `text-tone`
 * and `bg-tone-strong` inside it. The values are in `app/globals.css`.
 */
export type Tone = "blue" | "cyan" | "violet" | "pink" | "orange" | "green";

export const TONES = {
  exam: "blue",
  class: "cyan",
  words: "violet",
  review: "pink",
  homework: "orange",
  people: "green",
} as const satisfies Record<string, Tone>;

export const LISTENING_TONE: Tone = "orange";
export const READING_TONE: Tone = "blue";

/** Parts 1 to 4 are Listening, the rest Reading. */
export const partTone = (partNo: number): Tone => (partNo <= 4 ? LISTENING_TONE : READING_TONE);

const CYCLE: Tone[] = ["blue", "orange", "violet", "cyan", "pink", "green"];
/** A different colour for each neighbour in a list, for covers. */
export const cycleTone = (index: number): Tone => CYCLE[index % CYCLE.length];
