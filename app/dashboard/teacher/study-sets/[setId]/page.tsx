"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import SortableFlashcardItem from "@/components/teacher/flashcard/SortableFlashcardItem";
import FlashcardFormModal from "@/components/teacher/flashcard/FlashcardFormModal";
import ImportExcelModal from "@/components/teacher/flashcard/ImportExcelModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { Flashcard, StudySet } from "@/types/flashcard";
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { flashcardService } from "@/services/flashcard";

export default function ManageFlashcardsPage({ params }: { params: Promise<{ setId: string }> }) {
  // Use React.use to unwrap params
  const { setId } = use(params);
  const confirm = useConfirm();
  
  const [studySet, setStudySet] = useState<StudySet | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchData();
  }, [setId]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const setData = await flashcardService.getStudySetDetails(setId);
      const cardsData = await flashcardService.getFlashcards(setId);
      
      setStudySet(setData);
      setFlashcards(cardsData.sort((a, b) => (a.order_index || 0) - (b.order_index || 0)));
    } catch (error) {
      console.error("Failed to fetch data", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải study set. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setFlashcards((items) => {
        const oldIndex = items.findIndex(item => item.term_id === active.id);
        const newIndex = items.findIndex(item => item.term_id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update order_index
        return newItems.map((item, index) => ({
          ...item,
          order_index: index + 1
        }));
      });
      // In real app, make API call to save new order
    }
  };

  const handleSaveFlashcard = async (data: Partial<Flashcard>) => {
    try {
      if (editingCard) {
        // Update
        await flashcardService.updateFlashcard(editingCard.term_id, data);
        setFlashcards(prev => prev.map(c => 
          c.term_id === editingCard.term_id ? { ...c, ...data } as Flashcard : c
        ));
        notify.success("Đã cập nhật flashcard.");
      } else {
        // Create
        const newCardData = await flashcardService.addFlashcard(setId, data as Omit<Flashcard, "term_id" | "order_index">);
        setFlashcards(prev => [...prev, newCardData]);
        notify.success("Đã thêm flashcard.");
      }
      setIsModalOpen(false);
      setEditingCard(null);
    } catch (error) {
      console.error("Failed to save flashcard", error);
      notify.error(
        getApiErrorMessage(error, "Không thể lưu flashcard. Vui lòng thử lại.")
      );
    }
  };

  const handleDeleteFlashcard = async (termId: string) => {
    const confirmed = await confirm({
      title: "Xóa flashcard?",
      description: "Bạn có chắc chắn muốn xóa flashcard này? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa flashcard",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await flashcardService.deleteFlashcard(termId);
      setFlashcards(prev => prev.filter(c => c.term_id !== termId).map((c, i) => ({
        ...c,
        order_index: i + 1
      })));
      notify.success("Đã xóa flashcard.");
    } catch (error) {
      console.error("Failed to delete flashcard", error);
      notify.error(
        getApiErrorMessage(error, "Không thể xóa flashcard. Vui lòng thử lại.")
      );
    }
  };

  const openCreateModal = () => {
    setEditingCard(null);
    setIsModalOpen(true);
  };

  const openEditModal = (card: Flashcard) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <DashboardLayout
        requiredRole="teacher"
        roleLabel="Giáo viên"
        title="Manage Flashcards"
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giáo viên"
      title="Manage Flashcards"
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="space-y-8 max-w-5xl mx-auto">
        {loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => fetchData()}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : null}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Link
                  href="/dashboard/teacher/study-sets"
                  className="text-slate-400 hover:text-slate-600 transition-colors p-1 -ml-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                </Link>
                <h1 className="text-2xl font-bold text-slate-900">{studySet?.title}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                  {flashcards.length} terms
                </span>
              </div>
              <p className="text-slate-600 text-sm">{studySet?.description}</p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                className="flex-1 sm:flex-none px-4 py-2 bg-white text-slate-700 font-medium rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors"
              >
                Study Preview
              </button>
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Import Excel
              </button>
              <button
                onClick={openCreateModal}
                className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add Card
              </button>
            </div>
          </div>
        </div>

        {flashcards.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 border-dashed py-16 text-center">
            <div className="mx-auto flex justify-center text-slate-300 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">No flashcards yet</h3>
            <p className="text-slate-500 mb-6">Start building this study set by adding some terms.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Import Excel
              </button>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add First Card
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h2 className="text-lg font-semibold text-slate-800">Terms in this set</h2>
              <span className="text-sm text-slate-500">Drag to reorder</span>
            </div>
            
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={flashcards.map(f => f.term_id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {flashcards.map(card => (
                    <SortableFlashcardItem
                      key={card.term_id}
                      flashcard={card}
                      onEdit={openEditModal}
                      onDelete={handleDeleteFlashcard}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            
            <div className="pt-6 pb-20 flex justify-center border-t border-slate-200 mt-8">
              <button
                onClick={openCreateModal}
                className="inline-flex justify-center items-center gap-2 px-6 py-3 bg-white text-blue-600 border border-blue-200 font-medium rounded-xl hover:bg-blue-50 transition-colors shadow-sm w-full max-w-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add another card
              </button>
            </div>
          </div>
        )}
      </div>

      <FlashcardFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveFlashcard}
        initialData={editingCard}
      />

      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        studySetId={setId}
        onImported={fetchData}
      />
    </DashboardLayout>
  );
}
