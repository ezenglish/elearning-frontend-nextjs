"use client";

import { FileText, GripVertical, Image as ImageIcon, Pencil, Trash2, Volume2 } from "lucide-react";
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
      className={`bg-white border rounded-xl shadow-sm overflow-hidden flex flex-col sm:flex-row ${
        isDragging ? "border-blue-500 shadow-sm ring-1 ring-blue-500" : "border-slate-200"
      }`}
    >
      {/* Drag Handle & Order */}
      <div 
        className="bg-slate-50 border-b sm:border-b-0 sm:border-r border-slate-200 px-4 py-3 flex items-center justify-between sm:justify-center sm:w-16 sm:flex-col gap-2 shrink-0 group/handle"
      >
        <span className="text-sm font-semibold text-slate-500 select-none">
          {flashcard.order_index}
        </span>
        <button
          className="text-slate-500 hover:text-slate-600 cursor-grab active:cursor-grabbing p-2"
          {...attributes}
          {...listeners}
          aria-label={`Kéo để đổi thứ tự từ ${flashcard.term}`}
        >
          <GripVertical className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-lg font-bold text-slate-900 break-words">
              {flashcard.term}
            </h4>
            {flashcard.part_of_speech && (
              <span className="text-xs font-medium text-primary-hover bg-blue-50 px-2 py-0.5 rounded">
                {flashcard.part_of_speech}
              </span>
            )}
          </div>
          {flashcard.pronunciation && (
            <p className="text-sm text-slate-500 mb-2">
              {flashcard.pronunciation}
            </p>
          )}
          {flashcard.example && (
            <div className="mt-3 text-sm text-slate-600 border-l-2 border-slate-200 pl-3 italic">
              &quot;{flashcard.example}&quot;
              {flashcard.example_translation && (
                <p className="text-slate-500 mt-0.5 non-italic">
                  {flashcard.example_translation}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="hidden sm:block w-px bg-slate-200 shrink-0" />

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <p className="text-slate-700 text-base">
            {flashcard.definition}
          </p>
          {flashcard.note && (
            <p className="text-xs text-amber-700 mt-2 flex items-start gap-1">
              <FileText className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2">{flashcard.note}</span>
            </p>
          )}
        </div>
        
        {/* Media indicators */}
        <div className="flex sm:flex-col gap-2 justify-center shrink-0 items-end sm:items-center">
           {flashcard.image_url && (
            <div className="w-12 h-12 rounded bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center relative group/img">
               {/* Note: using img tag for mock, in real app use next/image */}
               <img src={flashcard.image_url} alt={flashcard.term} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
               <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                 <ImageIcon className="h-4 w-4" aria-hidden="true" />
               </div>
            </div>
           )}
           {flashcard.audio_url && (
             <button 
               onClick={playAudio}
               title="Nghe phát âm" 
               className="w-8 h-8 rounded-full bg-blue-50 text-primary-hover flex items-center justify-center hover:bg-blue-100 transition-colors"
              aria-label={`Nghe phát âm ${flashcard.term}`}>
               <Volume2 className="h-4 w-4" aria-hidden="true" />
             </button>
           )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-slate-50 px-4 py-3 sm:py-0 border-t sm:border-t-0 sm:border-l border-slate-200 flex items-center justify-end sm:justify-center sm:w-16 shrink-0 gap-3 sm:gap-4 sm:flex-col">
        <button
          onClick={() => onEdit(flashcard)}
          className="text-slate-500 hover:text-blue-600 transition-colors p-2.5"
          aria-label={`Sửa từ ${flashcard.term}`}
        >
          <Pencil className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          onClick={() => onDelete(flashcard.term_id)}
          className="text-slate-500 hover:text-red-600 transition-colors p-2.5"
          aria-label={`Xóa từ ${flashcard.term}`}
        >
          <Trash2 className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
