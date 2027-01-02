"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AudioPlayer } from "./AudioPlayer";
import { RichText } from "./RichText";
import { proofColour, readQuotes, type Proof } from "@/lib/evidence";
import { PART_INSTRUCTIONS } from "@/lib/exam-room";
import { LOOKUP_CLICK } from "@/lib/picked-word";

export interface ContextGroup {
  title?: string | null;
  instructions?: string | null;
  audio_url?: string | null;
  image_url?: string | null;
  passage_title?: string | null;
  passage_text?: string | null;
  transcript?: string | null;
  transcript_vi?: string | null;
}

/** The proof of the answers the student may see. */
export interface Evidence {
  questions: { question_no?: number; explanation?: string | null }[];
  /** The one of `questions` to bring into view, -1 for none. */
  current: number;
  /** The student asked about that one, so its proof is worth opening the transcript for. */
  requested: boolean;
  /** Goes up each time the student asks about one: the transcript opens and the page moves there. */
  asked: number;
  /** Underline all of them at once. */
  all: boolean;
  /** Every question is answered, so the transcript may open by itself. */
  complete: boolean;
}

const hasQuotes = ({ quotes }: Proof) => quotes.sentences.length + quotes.keywords.length > 0;

/** "Questions 32-34 refer to the following conversation.", split so the numbers can be bold. */
const PRINTED_LINE = /^(Questions?\s+\d+(?:\s*[-–]\s*\d+)?)([\s\S]*)$/;

/**
 * What a group of questions is about: picture, passage, audio, transcript.
 * `study` is for practice and review; a mock exam plays its audio on its own.
 * Give it a `key` per group, so the transcript closes when the group changes.
 */
export function QuestionContext({
  group,
  partNo,
  study,
  showVi = false,
  viWaits = false,
  evidence,
  shortcuts,
}: {
  group: ContextGroup;
  partNo: number;
  study: boolean;
  /** Show the translation; only once no answer is open any more, because it gives answers away. */
  showVi?: boolean;
  /** The student wants the translation, but a question is still open. */
  viWaits?: boolean;
  /** Leave out while no answer may be seen. */
  evidence?: Evidence;
  /** The keyboard runs the audio. */
  shortcuts?: boolean;
}) {
  const asked = evidence?.asked ?? 0;
  const all = Boolean(evidence?.all);
  const complete = Boolean(evidence?.complete);
  // Text, so the marks are only worked out again when an explanation changes, not at every tick of the clock.
  const source = JSON.stringify(evidence?.questions.map((q) => [q.question_no, q.explanation]) ?? []);
  const allProofs = useMemo(
    () =>
      (JSON.parse(source) as [number | null, string | null][]).map(
        ([questionNo, explanation]): Proof => ({ questionNo: questionNo ?? undefined, quotes: readQuotes(explanation) })
      ),
    [source]
  );
  const current = evidence?.current ?? -1;
  const proofs = useMemo(
    () => (all ? allProofs : allProofs.filter((_, index) => index === current)).filter(hasQuotes),
    [all, allProofs, current]
  );
  // Where the current question stands among the marked ones.
  const currentProof = proofs.indexOf(allProofs[current]);

  // Part 1, 2 and 5 have no text to underline.
  const hasText = Boolean(group.passage_text) || (partNo > 2 && Boolean(group.transcript));
  // Asking for the proof opens the transcript; closing it lasts until the student asks again.
  // While a question is still open the transcript stays closed: it gives the answer away.
  const requested = Boolean(evidence?.requested);
  const request = `${asked} ${requested} ${all} ${complete}`;
  const [choice, setChoice] = useState<{ open: boolean; request: string | null }>({ open: false, request: null });
  const wantsProof = hasText && (requested || (all && complete));
  const showTranscript = choice.request === request ? choice.open : choice.open || wantsProof;
  const [viOpen, setViOpen] = useState(true);
  const passageVi = group.passage_text ? group.transcript_vi : null;
  const textRef = useRef<HTMLDivElement | null>(null);
  const shownFor = useRef(asked);

  // Bring the underlined sentence into view. On a phone the passage is above the
  // questions, so the page only moves there when the student asked for it.
  useEffect(() => {
    const askedNow = shownFor.current !== asked;
    shownFor.current = asked;
    const box = textRef.current;
    const pane = box?.closest<HTMLElement>("[data-context-pane]");
    const own = `[data-proof~="${currentProof}"]`;
    const mark =
      box?.querySelector<HTMLElement>(`mark.evidence${own}`) ?? box?.querySelector<HTMLElement>(`mark${own}`);
    if (!mark) return;
    const ownScroll = pane && pane.scrollHeight > pane.clientHeight && getComputedStyle(pane).overflowY !== "visible";
    if (!ownScroll) {
      if (askedNow) mark.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    const top = mark.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    if (top < 0 || top > pane.clientHeight - 80) {
      pane.scrollTo({ top: pane.scrollTop + top - pane.clientHeight / 3, behavior: "smooth" });
    }
  }, [proofs, currentProof, asked, showTranscript]);

  const legend =
    proofs.length === 0 ? null : all ? (
      <p className="mb-3 flex flex-wrap items-center gap-x-1 gap-y-1.5 text-sm text-slate-600">
        <span className="mr-1">Dẫn chứng các câu:</span>
        {proofs.map((proof, index) => (
          <span key={index} className={`proof-chip ${proofColour(index)}`}>
            {proof.questionNo}
          </span>
        ))}
      </p>
    ) : (
      <p className="mb-3 text-sm text-slate-600">
        Dẫn chứng{proofs[0].questionNo ? ` câu ${proofs[0].questionNo}` : ""}:{" "}
        <mark className="evidence">câu chứa đáp án</mark>, <mark className="evidence evidence-key">từ khóa</mark>
      </p>
    );
  const instruction = PART_INSTRUCTIONS[partNo];
  const printed = group.instructions?.trim().match(PRINTED_LINE);

  return (
    <div ref={textRef} className="space-y-5 text-slate-900">
      {instruction && (
        <p className="exam-paper">
          <strong>Directions:</strong> {instruction}
        </p>
      )}
      {printed ? (
        <h2 className="exam-paper">
          <strong>{printed[1]}</strong>
          {printed[2]}
        </h2>
      ) : (
        group.title && (
          <h2 className="exam-paper">
            <strong>{group.title}</strong>
          </h2>
        )
      )}

      {study && group.audio_url && <AudioPlayer key={group.audio_url} src={group.audio_url} shortcuts={shortcuts} />}

      {group.image_url && (
        // eslint-disable-next-line @next/next/no-img-element -- size unknown, served by the media host
        <img
          src={group.image_url}
          alt="Hình minh họa cho câu hỏi"
          className="max-h-[45dvh] max-w-full object-contain md:max-h-none"
        />
      )}

      {all && hasText && !complete && (
        <p className="text-sm text-slate-600">Dẫn chứng của mỗi câu hiện ra sau khi bạn trả lời câu đó.</p>
      )}

      {(group.passage_title || group.passage_text) && (
        <div className="border border-slate-900 bg-surface p-4 sm:p-6">
          {group.passage_title && (
            <h3 {...LOOKUP_CLICK} className="exam-paper mb-3">
              <strong>{group.passage_title}</strong>
            </h3>
          )}
          {group.passage_text && legend}
          {group.passage_text && (
            <RichText
              html={group.passage_text}
              paper
              proofs={proofs}
              separate={all}
              lookup
              translation={{ vi: passageVi, allowed: complete }}
            />
          )}
        </div>
      )}

      {study && passageVi && viWaits && (
        <p className="text-sm text-slate-600">Bản dịch của bài đọc hiện ra sau khi bạn trả lời hết các câu của bài.</p>
      )}

      {study && passageVi && group.passage_text && showVi && (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <button
            type="button"
            aria-expanded={viOpen}
            onClick={() => setViOpen(!viOpen)}
            className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-base font-semibold hover:bg-slate-50"
          >
            Bản dịch
            <span className="inline-flex items-center gap-1 text-sm text-primary-hover">
              {viOpen ? "Ẩn" : "Hiện"}
              <ChevronDown className={`h-4 w-4 transition-transform ${viOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            </span>
          </button>
          {viOpen && (
            <RichText
              html={passageVi}
              paper
              proofs={proofs}
              translationOf={group.passage_text}
              separate={all}
              className="overflow-x-auto border-t border-border p-4 sm:p-6"
            />
          )}
        </div>
      )}

      {study && group.transcript && (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <button
            type="button"
            aria-expanded={showTranscript}
            onClick={() => setChoice({ open: !showTranscript, request })}
            className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-base font-semibold hover:bg-slate-50"
          >
            Lời thoại
            <span className="inline-flex items-center gap-1 text-sm text-primary-hover">
              {showTranscript ? "Ẩn" : "Hiện"}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showTranscript ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </span>
          </button>
          {showTranscript && (
            <div className="space-y-4 border-t border-border p-4">
              {partNo > 2 && legend}
              <RichText
                html={group.transcript}
                paper
                proofs={partNo > 2 ? proofs : undefined}
                separate={all}
                lookup
                translation={{ vi: group.transcript_vi, allowed: complete }}
              />
              {showVi && group.transcript_vi && (
                <RichText
                  html={group.transcript_vi}
                  proofs={partNo > 2 ? proofs : undefined}
                  translationOf={group.transcript}
                  separate={all}
                  className="border-t border-border pt-4 text-slate-700"
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
