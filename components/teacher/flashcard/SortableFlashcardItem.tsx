"use client";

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
        isDragging ? "border-blue-500 shadow-md ring-1 ring-blue-500" : "border-slate-200"
      }`}
    >
      {/* Drag Handle & Order */}
      <div 
        className="bg-slate-50 border-b sm:border-b-0 sm:border-r border-slate-200 px-4 py-3 flex items-center justify-between sm:justify-center sm:w-16 sm:flex-col gap-2 shrink-0 group/handle"
      >
        <span className="text-sm font-semibold text-slate-400 select-none">
          {flashcard.order_index}
        </span>
        <button
          className="text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing p-1"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-lg font-medium text-slate-900 truncate">
              {flashcard.term}
            </h4>
            {flashcard.part_of_speech && (
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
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
            <p className="text-xs text-amber-600 mt-2 flex items-start gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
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
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
               </div>
            </div>
           )}
           {flashcard.audio_url && (
             <button 
               onClick={playAudio}
               title="Play audio" 
               className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
             </button>
           )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-slate-50 px-4 py-3 sm:py-0 border-t sm:border-t-0 sm:border-l border-slate-200 flex items-center justify-end sm:justify-center sm:w-16 shrink-0 gap-3 sm:gap-4 sm:flex-col">
        <button
          onClick={() => onEdit(flashcard)}
          className="text-slate-400 hover:text-blue-600 transition-colors p-1"
          aria-label="Edit flashcard"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
        </button>
        <button
          onClick={() => onDelete(flashcard.term_id)}
          className="text-slate-400 hover:text-red-600 transition-colors p-1"
          aria-label="Delete flashcard"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
        </button>
      </div>
    </div>
  );
}
