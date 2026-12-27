"use client";

import { GripVertical, Pencil, Trash2, Volume2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { notify } from "@/lib/notify";
import { Flashcard } from "@/types/flashcard";

type Props = {
  flashcard: Flashcard;
  onEdit: (flashcard: Flashcard) => void;
  onDelete: (id: string) => void;
};

export default function SortableFlashcardItem({ flashcard, onEdit, onDelete }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: flashcard.term_id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.5 : 1,
  };

  const playAudio = () => {
    if (flashcard.audio_url) {
      const audio = new Audio(flashcard.audio_url);
      audio.play().catch(error => {
        console.error('Error playing audio:', error);
        notify.error("Không thể phát âm thanh. Vui lòng thử lại.");
      });
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col gap-3 bg-white px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6 ${
        isDragging ? "relative rounded-xl ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center">
        <button
          type="button"
          className="focus-ring -ml-2 shrink-0 cursor-grab touch-none rounded-lg p-2 text-slate-500 active:cursor-grabbing"
          {...attributes}
          {...listeners}
          aria-label={`Đổi vị trí từ ${flashcard.term}`}
        >
          <GripVertical className="h-5 w-5" aria-hidden="true" />
        </button>
        {flashcard.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- the picture can be on any host
          <img
            src={flashcard.image_url}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
            onError={(event) => (event.currentTarget.style.display = "none")}
          />
        ) : null}
        <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 md:grid-cols-[16rem_1fr] md:items-center">
          <div className="min-w-0">
            <p className="break-words font-bold text-slate-900">{flashcard.term}</p>
            <p className="text-sm text-slate-600">
              {[flashcard.pronunciation, flashcard.part_of_speech].filter(Boolean).join(" ")}
            </p>
          </div>
          <div className="min-w-0">
            <p className="break-words text-slate-900">{flashcard.definition}</p>
            {flashcard.example ? (
              <p className="mt-0.5 break-words text-sm text-slate-600">{flashcard.example}</p>
            ) : null}
            {flashcard.note ? (
              <p className="mt-0.5 break-words text-sm text-slate-600">Ghi chú: {flashcard.note}</p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 justify-end gap-1">
        {flashcard.audio_url ? (
          <button type="button" onClick={playAudio} className="ui-btn ui-btn-ghost ui-btn-icon" aria-label={`Nghe từ ${flashcard.term}`}>
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
        <button type="button" onClick={() => onEdit(flashcard)} className="ui-btn ui-btn-ghost ui-btn-icon" aria-label={`Sửa từ ${flashcard.term}`}>
          <Pencil className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(flashcard.term_id)}
          className="ui-btn ui-btn-ghost ui-btn-icon hover:!bg-red-50 hover:!text-red-700"
          aria-label={`Xóa từ ${flashcard.term}`}
        >
          <Trash2 className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
