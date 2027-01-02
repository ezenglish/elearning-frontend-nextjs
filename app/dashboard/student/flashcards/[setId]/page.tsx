"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { ChartColumn, ClipboardCheck, Layers, Lightbulb, PencilLine, Shuffle, Trash2, Volume2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import NotebookNameDialog from "@/components/flashcards/NotebookNameDialog";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TONES } from "@/constants/tones";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { vocabularyService } from "@/services/vocabulary.service";
import { Flashcard, StudySet } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

const modes = [
  { title: "Học theo câu hỏi", description: "Chọn nghĩa đúng cho từng từ.", icon: Lightbulb, tone: "blue", href: "learn" },
  { title: "Viết", description: "Gõ lại từ theo nghĩa cho sẵn.", icon: PencilLine, tone: "orange", href: "write" },
  { title: "Ghép cặp", description: "Ghép từ với nghĩa, có tính giờ.", icon: Shuffle, tone: "pink", href: "match" },
  { title: "Kiểm tra", description: "Làm bài kiểm tra cả bộ thẻ.", icon: ClipboardCheck, tone: "green", href: "test" },
  { title: "Tiến độ", description: "Xem kết quả và lịch sử học.", icon: ChartColumn, tone: "cyan", href: "progress" },
];

function getMeta(set?: StudySet) {
  const extended = set as (StudySet & { author?: string; teacher_name?: string; created_by?: string; last_studied?: string; progress?: number; mastered_terms?: number }) | undefined;
  const progress = typeof extended?.progress === "number"
    ? extended.progress
    : set?.total_terms
      ? Math.round(((extended?.mastered_terms ?? 0) / set.total_terms) * 100)
      : 0;

  return {
    author: extended?.author ?? extended?.teacher_name ?? extended?.created_by ?? "Elearning",
    lastStudied: extended?.last_studied
      ? new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(extended.last_studied))
      : "Chưa học",
    progress,
  };
}

export default function StudySetDetailPage({ params }: PageProps) {
  const { setId } = use(params);
  const [studySet, setStudySet] = useState<StudySet>();
  const [terms, setTerms] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  /** This set is a notebook of the student, who can change it. */
  const [isNotebook, setIsNotebook] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const confirm = useConfirm();
  const router = useRouter();

  const loadDetail = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const [set, flashcards] = await Promise.all([
        flashcardService.getPublicStudySetDetails(setId),
        flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId)),
      ]);
      setStudySet(set);
      setTerms(flashcards);
    } catch (error) {
      console.error("Failed to load study set detail", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin bộ thẻ. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [setId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    vocabularyService
      .getNotebooks()
      .then((notebooks) => setIsNotebook(notebooks.some((notebook) => notebook.study_set_id === setId)))
      .catch((error) => console.error("Failed to load the word notebooks", error));
  }, [setId]);

  const removeWord = async (term: Flashcard) => {
    const ok = await confirm({
      title: `Xóa “${term.term}” khỏi sổ này?`,
      description: "Kết quả học của từ này cũng bị xóa. Bạn có thể lưu lại từ này sau.",
      confirmLabel: "Xóa từ",
      cancelLabel: "Giữ lại",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await vocabularyService.remove(term.term_id);
      setTerms((now) => now.filter((item) => item.term_id !== term.term_id));
      setStudySet((now) => now && { ...now, total_terms: now.total_terms - 1 });
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Chưa xóa được từ này. Vui lòng thử lại."));
    }
  };

  const removeNotebook = async () => {
    const ok = await confirm({
      title: `Xóa sổ “${studySet?.title}”?`,
      description: `${terms.length} từ trong sổ và kết quả học của các từ đó cũng bị xóa, không lấy lại được.`,
      confirmLabel: "Xóa sổ",
      cancelLabel: "Giữ lại",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await vocabularyService.removeNotebook(setId);
      router.replace("/dashboard/student/flashcards");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Chưa xóa được sổ này. Vui lòng thử lại."));
    }
  };

  const meta = useMemo(() => getMeta(studySet), [studySet]);

  const playPronunciation = (term: Flashcard) => {
    if (term.audio_url) {
      new Audio(term.audio_url).play();
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(term.term);
      // Set to British English (Cambridge-like)
      utterance.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={studySet?.title ?? "Bộ thẻ"}
      subtitle={studySet?.description || undefined}
      back={{ label: "Tất cả bộ thẻ", href: "/dashboard/student/flashcards" }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      actions={
        isNotebook && studySet ? (
          <div className="flex gap-2">
            <button type="button" className="ui-btn ui-btn-outline" onClick={() => setRenaming(true)}>
              <PencilLine className="h-5 w-5" aria-hidden="true" />
              Đổi tên
            </button>
            <button type="button" className="ui-btn ui-btn-outline" onClick={removeNotebook}>
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Xóa sổ
            </button>
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải bộ thẻ...</span>
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={loadDetail} />
      ) : !studySet ? (
        <ErrorState message="Không tìm thấy bộ thẻ." />
      ) : (
        <div className="space-y-6">
          <section className="soft-card flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <dl className="flex flex-wrap gap-x-10 gap-y-4">
                {[
                  ["Số từ", studySet.total_terms || terms.length],
                  ["Người tạo", meta.author],
                  ["Học lần cuối", meta.lastStudied],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-600">{label}</dt>
                    <dd className="text-[1.25rem] font-bold leading-7 text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex max-w-xl items-center gap-3">
                <Progress data-tone={TONES.words} value={meta.progress} aria-label="Tiến độ học bộ thẻ" />
                <span className="text-sm font-semibold tabular-nums text-slate-900">{meta.progress}%</span>
              </div>
            </div>
            <Link href={`/dashboard/student/flashcards/${setId}/study`} className="ui-btn ui-btn-primary w-full lg:w-auto">
              <Layers className="h-5 w-5" aria-hidden="true" />
              Học bằng flashcard
            </Link>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">Cách học khác</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {modes.map((mode) => (
                <li key={mode.href}>
                  <Link
                    href={`/dashboard/student/flashcards/${setId}/${mode.href}`}
                    className="soft-card flex h-full items-start gap-3 p-4 transition-colors hover:border-primary xl:flex-col"
                  >
                    <span
                      data-tone={mode.tone}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"
                    >
                      <mode.icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-bold text-slate-900">{mode.title}</span>
                      <span className="mt-0.5 block text-sm text-slate-600">{mode.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="soft-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Danh sách từ vựng</h2>
            {terms.length ? (
              <ul className="mt-2 divide-y divide-border">
                {terms.map((term) => (
                  <li key={term.term_id} className="grid gap-x-6 gap-y-1 py-3 md:grid-cols-[minmax(0,18rem)_1fr] md:items-center">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => playPronunciation(term)}
                        className="ui-btn ui-btn-outline ui-btn-icon shrink-0"
                        aria-label={`Nghe phát âm ${term.term}`}
                      >
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <div className="min-w-0">
                        <p className="break-words font-bold text-slate-900">{term.term}</p>
                        {term.pronunciation || term.part_of_speech ? (
                          <p className="text-sm text-slate-600">
                            {term.pronunciation ? `/${term.pronunciation.replace(/^\/|\/$/g, "")}/ ` : ""}
                            {term.part_of_speech}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-3 pl-14 md:pl-0">
                      <div className="min-w-0">
                        <p className="text-slate-900">{term.definition}</p>
                        {isNotebook && term.example && (
                          <p lang="en" className="mt-0.5 text-sm text-slate-600">
                            {term.example}
                          </p>
                        )}
                      </div>
                      {isNotebook && (
                        <button
                          type="button"
                          onClick={() => removeWord(term)}
                          className="ui-btn ui-btn-ghost ui-btn-icon shrink-0"
                          aria-label={`Xóa ${term.term} khỏi sổ này`}
                        >
                          <Trash2 className="h-5 w-5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-slate-600">Bộ thẻ này chưa có từ nào.</p>
            )}
          </section>
        </div>
      )}
      {renaming && studySet && (
        <NotebookNameDialog
          title="Đổi tên sổ"
          submitLabel="Lưu tên"
          initialName={studySet.title}
          onClose={() => setRenaming(false)}
          onSubmit={async (name) => {
            const { title } = await vocabularyService.renameNotebook(setId, name);
            setStudySet((now) => now && { ...now, title });
          }}
        />
      )}
    </DashboardLayout>
  );
}
