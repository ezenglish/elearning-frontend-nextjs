"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { BookmarkCheck, BookmarkPlus, Languages, Sparkles, Volume2 } from "lucide-react";
import { LookupCard } from "@/components/exam-room/LookupCard";
import {
  NotebookPicker,
  readyNotebook,
  suggestNotebook,
  type NotebookChoice,
} from "@/components/exam-room/NotebookPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useLocalState } from "@/hooks/useLocalState";
import { getApiErrorMessage } from "@/lib/api-error";
import { translatePart } from "@/lib/evidence";
import { notify } from "@/lib/notify";
import { withMark } from "@/lib/part-of-speech";
import { selectedWord, wordAtPoint, type PickedWord } from "@/lib/picked-word";
import { safeHtml } from "@/lib/safe-html";
import { playWord } from "@/lib/speak";
import {
  vocabularyService,
  type SavedWord,
  type WordInSentence,
  type WordLookupResult,
  type WordMeaning,
  type WordNotebook,
} from "@/services/vocabulary.service";

const BUTTON = { width: 92, height: 40, gap: 6 };
/** More would push the save button out of sight. */
const FIRST_MEANINGS = 3;

/** Meanings under their part of speech, in the order of the dictionary. */
function byPartOfSpeech(meanings: WordMeaning[]) {
  const groups = new Map<string, WordMeaning[]>();
  for (const meaning of meanings) {
    groups.set(meaning.partOfSpeech, [...(groups.get(meaning.partOfSpeech) ?? []), meaning]);
  }
  return [...groups];
}

type Answer = { term: string; sentence?: string } & (
  { state: "loading" } | { state: "error"; message: string } | { state: "done"; result: WordLookupResult }
);

/** One example is enough on the small card. */
function Example({ meaning }: { meaning: WordMeaning }) {
  return (
    <div className="mt-2 text-sm">
      <p className="text-slate-900">
        <span className="font-semibold">Ví dụ:</span> <span lang="en">{meaning.example}</span>
      </p>
      {meaning.exampleVi && <p className="text-slate-600">{meaning.exampleVi}</p>}
    </div>
  );
}

/** What the AI says, above the dictionary: it reads the sentence, the dictionary does not. */
function AiMeaning({ meaning, title }: { meaning: WordInSentence | undefined; title: string }) {
  return (
    <section className="mt-3 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2.5">
      <h4 className="flex items-center gap-1.5 text-sm font-semibold text-violet-800">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {title}
      </h4>
      {meaning ? (
        <>
          <p className="mt-0.5 text-lg font-bold text-slate-900">
            {meaning.text}
            {meaning.partOfSpeech && (
              <span className="ml-2 whitespace-nowrap text-sm font-normal text-slate-600">
                {withMark(meaning.partOfSpeech)}
              </span>
            )}
          </p>
          {meaning.note && <p className="text-sm text-slate-700">{meaning.note}</p>}
          {meaning.example && <Example meaning={meaning} />}
          <p className="mt-1 text-xs text-slate-600">AI trả lời, có thể chưa đúng hẳn.</p>
        </>
      ) : (
        <div role="status" className="mt-1.5">
          <span className="sr-only">AI đang đọc câu...</span>
          <Skeleton className="h-6 w-2/3" />
        </div>
      )}
    </section>
  );
}

/** A selected sentence, in the words of the test's own translation. */
function PassageTranslation({ picked, onClose }: { picked: PickedWord; onClose: () => void }) {
  const translation = picked.passage?.translation;
  const clean = (html: string) => safeHtml(html).dangerouslySetInnerHTML.__html;
  const vi = translation?.allowed ? translatePart(clean(translation.html), clean(translation.vi), picked.term) : null;
  return (
    <LookupCard box={picked.box} title="Dịch câu" onClose={onClose}>
      {vi ? (
        <p className="whitespace-pre-line text-base text-slate-900">{vi}</p>
      ) : (
        <p className="text-sm text-slate-700">
          {translation && !translation.allowed
            ? "Bản dịch hiện ra sau khi bạn trả lời hết các câu của bài này. Bạn vẫn tra được từng từ."
            : "Chưa có bản dịch cho đoạn này. Bạn thử chọn trọn một câu, hoặc tra từng từ."}
        </p>
      )}
      <Button variant="outline" size="sm" className="mt-3" onClick={() => playWord({ term: picked.term })}>
        <Volume2 className="h-4 w-4" aria-hidden="true" />
        Nghe câu tiếng Anh
      </Button>
    </LookupCard>
  );
}

function WordCard({ picked, onClose }: { picked: PickedWord; onClose: () => void }) {
  const inputId = useId();
  const [text, setText] = useState(picked.term);
  const [answer, setAnswer] = useState<Answer>({ term: picked.term, sentence: picked.sentence, state: "loading" });
  const [saving, setSaving] = useState(false);

  const { testName } = picked;
  const [notebooks, setNotebooks] = useState<WordNotebook[]>();
  const [chosen, setChosen] = useState<NotebookChoice>();
  const [testNotebookId, setTestNotebookId] = useLocalState<string | null>(`word-notebook:${testName ?? ""}`, null);
  useEffect(() => {
    let stale = false;
    const show = (found: WordNotebook[]) => !stale && setNotebooks(found);
    // Without the list a word can still go into the notebook named after the test.
    vocabularyService.getNotebooks().then(show, () => show([]));
    return () => {
      stale = true;
    };
  }, []);
  const notebook = chosen ?? suggestNotebook(notebooks ?? [], testName, testName ? testNotebookId : null);
  const target = readyNotebook(notebooks ?? [], notebook);

  const { term, sentence } = answer;
  const loading = answer.state === "loading";
  useEffect(() => {
    if (!loading) return;
    let stale = false;
    vocabularyService.lookup(term).then(
      (result) => !stale && setAnswer({ term, sentence, state: "done", result }),
      (error) =>
        !stale &&
        setAnswer({
          term,
          sentence,
          state: "error",
          message: getApiErrorMessage(error, "Chưa tra được từ này. Kiểm tra mạng rồi thử lại."),
        }),
    );
    return () => {
      stale = true;
    };
  }, [loading, term, sentence]);

  // Free AI requests are few: only for a word in a sentence, or one the dictionary does not have.
  const askAi = answer.state === "done" && answer.result.ai && Boolean(sentence || !answer.result.entry);
  const question = `${term}\n${sentence ?? ""}`;
  const [aiAnswer, setAiAnswer] = useState<{ question: string; meaning: WordInSentence | null }>();
  useEffect(() => {
    if (!askAi) return;
    let stale = false;
    const done = (meaning: WordInSentence | null) => !stale && setAiAnswer({ question, meaning });
    // The dictionary is on the screen already, so a failure here needs no message.
    vocabularyService.explain(term, sentence).then(done, () => done(null));
    return () => {
      stale = true;
    };
  }, [askAi, question, term, sentence]);
  const aiDone = !askAi || aiAnswer?.question === question;
  const aiMeaning = askAi && aiAnswer?.question === question ? (aiAnswer.meaning ?? undefined) : undefined;
  const showAi = askAi && (!aiDone || Boolean(aiMeaning));

  const search = (next: string) => {
    const wanted = next.trim();
    if (!wanted) return;
    setText(wanted);
    // The sentence belongs to the word of the test, not to another one typed here.
    const inTest = Boolean(picked.sentence?.toLowerCase().includes(wanted.toLowerCase()));
    setAnswer({ term: wanted, sentence: inTest ? picked.sentence : undefined, state: "loading" });
  };

  const saved = answer.state === "done" ? answer.result.saved : null;
  const toggleSaved = async () => {
    if (answer.state !== "done" || saving || !(saved || target)) return;
    setSaving(true);
    try {
      let next: SavedWord | null = null;
      if (saved) {
        await vocabularyService.remove(saved.termId);
      } else if (target) {
        next = await vocabularyService.save(term, sentence, target);
        setChosen({ id: next.notebook.study_set_id, title: next.notebook.title });
        if (testName) setTestNotebookId(next.notebook.study_set_id);
      }
      setAnswer((now) => (now === answer ? { ...answer, result: { ...answer.result, saved: next } } : now));
      setNotebooks(await vocabularyService.getNotebooks().catch(() => notebooks));
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Chưa lưu được. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  const entry = answer.state === "done" ? answer.result.entry : null;
  const words = term.split(/[\s-]+/).filter(Boolean);
  const [allMeaningsOf, setAllMeaningsOf] = useState<string>();
  const meanings = entry?.meanings ?? [];
  const shown = allMeaningsOf === term ? meanings : meanings.slice(0, FIRST_MEANINGS);

  // The AI brings its own example, or none beside a blank, where one could give the answer away.
  const example = showAi ? undefined : meanings.find((meaning) => meaning.example);

  const footer =
    (entry || aiMeaning) &&
    notebooks &&
    (saved ? (
      <div className="flex items-center gap-2 text-sm">
        <BookmarkCheck className="h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-slate-700">
          Đã lưu vào{" "}
          <Link
            href={`${STUDENT_ROUTES.FLASHCARDS}/${saved.notebook.study_set_id}`}
            target="_blank"
            className="font-semibold text-primary-hover underline"
          >
            {saved.notebook.title}
          </Link>
        </p>
        <Button variant="outline" size="sm" className="h-9! shrink-0" disabled={saving} onClick={toggleSaved}>
          Bỏ lưu
        </Button>
      </div>
    ) : (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void toggleSaved();
        }}
      >
        <NotebookPicker notebooks={notebooks} testName={testName} choice={notebook} onChoose={setChosen}>
          <Button type="submit" size="sm" className="h-9! shrink-0" disabled={saving || !target}>
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Lưu từ
          </Button>
        </NotebookPicker>
      </form>
    ));

  return (
    <LookupCard box={picked.box} title="Tra từ vựng nhanh" footer={footer} onClose={onClose}>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          search(text);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Từ cần tra
        </label>
        <Input
          id={inputId}
          lang="en"
          value={text}
          maxLength={80}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(event) => setText(event.target.value)}
          className="h-9! min-w-0 flex-1 py-1! sm:text-sm!"
        />
        <Button type="submit" size="sm" className="h-9! shrink-0" disabled={!text.trim()}>
          Tra từ
        </Button>
      </form>

      <div aria-live="polite" className="mt-3">
        {answer.state === "loading" && (
          <div role="status" className="space-y-3">
            <span className="sr-only">Đang tra từ...</span>
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        )}

        {answer.state === "error" && (
          <div className="space-y-3">
            <p className="text-red-700">{answer.message}</p>
            <Button variant="outline" onClick={() => search(term)}>
              Thử lại
            </Button>
          </div>
        )}

        {answer.state === "done" && !entry && showAi && (
          <>
            <h3 lang="en" className="break-words text-2xl font-bold text-slate-900">
              {term}
            </h3>
            <AiMeaning meaning={aiMeaning} title={sentence ? "Nghĩa trong câu này" : "Nghĩa theo AI"} />
          </>
        )}

        {answer.state === "done" && !entry && !showAi && (
          <div className="space-y-3">
            <p className="text-slate-700">
              Từ điển chưa có {words.length > 1 ? "cụm" : "từ"} “{term}”.
              {words.length > 1 && " Bạn có thể tra từng từ:"}
            </p>
            {words.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {[...new Set(words)].map((word) => (
                  <Button key={word} variant="outline" size="sm" onClick={() => search(word)}>
                    {word}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {entry && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 lang="en" className="break-words text-2xl font-bold text-slate-900">
                  {entry.term}
                </h3>
                <p className="text-sm text-slate-600">
                  {entry.pronunciation}
                  {entry.term.toLowerCase() !== term.toLowerCase() && (
                    <>
                      {entry.pronunciation && ", "}từ gốc của “{term}”
                    </>
                  )}
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                aria-label={`Nghe phát âm ${entry.term}`}
                onClick={() => playWord({ term: entry.term })}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>

            {showAi && <AiMeaning meaning={aiMeaning} title="Nghĩa trong câu này" />}

            <div className="mt-3 space-y-3">
              {showAi && <h4 className="text-sm font-semibold text-slate-900">Các nghĩa trong từ điển</h4>}
              {byPartOfSpeech(shown).map(([partOfSpeech, meanings], group) => (
                <section key={partOfSpeech}>
                  {partOfSpeech && <h4 className="text-sm font-semibold text-slate-600">{withMark(partOfSpeech)}</h4>}
                  <ul className="mt-0.5 space-y-1.5">
                    {meanings.map((meaning, index) => (
                      <li key={index}>
                        <p
                          className={
                            group === 0 && index === 0 && !showAi
                              ? "text-lg font-bold text-primary-hover"
                              : "text-base text-slate-900"
                          }
                        >
                          {meaning.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {shown.length < meanings.length && (
                <button
                  type="button"
                  onClick={() => setAllMeaningsOf(term)}
                  className="min-h-9 text-sm font-semibold text-primary-hover hover:underline"
                >
                  Xem thêm {meanings.length - shown.length} nghĩa
                </button>
              )}
            </div>
          </>
        )}

        {example && <Example meaning={example} />}
      </div>
    </LookupCard>
  );
}

/**
 * Put once on a screen: a click on a word, or a selected phrase, in the text marked with
 * LOOKUP_CLICK or LOOKUP_SELECT shows a "Dịch" button beside it; the button shows the meaning.
 */
export function WordLookup() {
  const [picked, setPicked] = useState<PickedWord | null>(null);
  const [asked, setAsked] = useState<PickedWord | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setAsked(null), []);

  useEffect(() => {
    let timer = 0;
    const onButton = (event: Event) => buttonRef.current?.contains(event.target as Node);
    const handleClick = (event: MouseEvent) => {
      if (onButton(event)) return;
      const control = (event.target as Element).closest?.("a, button, label, input, textarea, select");
      const readOnlyOption = control instanceof HTMLLabelElement && control.querySelector("input:disabled");
      if (control && !readOnlyOption) return;
      if (window.getSelection()?.isCollapsed === false) return; // the selection decides
      setPicked(wordAtPoint(event.clientX, event.clientY));
    };
    // Selecting goes on while the finger or the mouse moves, and the keyboard can do it too.
    const handleSelection = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const word = selectedWord();
        if (word) setPicked(word);
      }, 200);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!onButton(event)) setPicked(null);
    };
    const hide = () => setPicked(null);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("selectionchange", handleSelection);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("selectionchange", handleSelection);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, []);

  if (asked) {
    const Card = asked.passage ? PassageTranslation : WordCard;
    return <Card picked={asked} onClose={close} />;
  }
  if (!picked) return null;

  const { box } = picked;
  // Below the word: a phone puts its own copy menu above it.
  const below = box.bottom + BUTTON.gap + BUTTON.height <= window.innerHeight - 8;
  const left = Math.min(Math.max((box.left + box.right - BUTTON.width) / 2, 8), window.innerWidth - BUTTON.width - 8);
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none fixed z-[90] rounded-sm bg-primary/20"
        style={{ left: box.left - 1, top: box.top, width: box.right - box.left + 2, height: box.bottom - box.top }}
      />
      <button
        ref={buttonRef}
        type="button"
        aria-label={picked.passage ? "Dịch đoạn đã chọn" : `Dịch “${picked.term}”`}
        // Keeps the selection, and the focus where it was.
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => {
          setAsked(picked);
          setPicked(null);
          window.getSelection()?.removeAllRanges();
        }}
        className="fixed z-[90] inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary text-sm font-semibold text-white shadow-lg hover:bg-primary-hover"
        style={{
          left,
          // A long selection can fill the screen: then the button stands over its end.
          top: below ? box.bottom + BUTTON.gap : Math.max(box.top - BUTTON.gap - BUTTON.height, 8),
          width: BUTTON.width,
          height: BUTTON.height,
        }}
      >
        <Languages className="h-4 w-4" aria-hidden="true" />
        Dịch
      </button>
    </>
  );
}
