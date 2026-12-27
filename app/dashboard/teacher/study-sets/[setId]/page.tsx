"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Upload } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { useEffect, useState, use } from "react";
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

const BACK = { label: "Tất cả bộ thẻ", href: "/dashboard/teacher/study-sets" };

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
        getApiErrorMessage(error, "Không thể tải bộ thẻ. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Shown at once, then saved.
  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = flashcards.findIndex((item) => item.term_id === active.id);
    const to = flashcards.findIndex((item) => item.term_id === over.id);
    const next = arrayMove(flashcards, from, to).map((item, index) => ({ ...item, order_index: index + 1 }));
    setFlashcards(next);
    try {
      await flashcardService.reorderFlashcards(setId, next.map((item) => item.term_id));
    } catch (error) {
      setFlashcards(flashcards);
      notify.error(getApiErrorMessage(error, "Chưa lưu được thứ tự. Vui lòng thử lại."));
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
        notify.success("Đã lưu từ.");
      } else {
        // Create
        const newCardData = await flashcardService.addFlashcard(setId, data as Omit<Flashcard, "term_id" | "order_index">);
        setFlashcards(prev => [...prev, newCardData]);
        notify.success("Đã thêm từ.");
      }
      setIsModalOpen(false);
      setEditingCard(null);
    } catch (error) {
      console.error("Failed to save flashcard", error);
      notify.error(
        getApiErrorMessage(error, "Không thể lưu từ. Vui lòng thử lại.")
      );
    }
  };

  const handleDeleteFlashcard = async (termId: string) => {
    const confirmed = await confirm({
      title: "Xóa từ này?",
      description: "Tiến độ học từ này của học viên cũng mất. Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa từ",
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
      notify.success("Đã xóa từ.");
    } catch (error) {
      console.error("Failed to delete flashcard", error);
      notify.error(
        getApiErrorMessage(error, "Không thể xóa từ. Vui lòng thử lại.")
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
        roleLabel="Giảng viên"
        title="Bộ thẻ"
        back={BACK}
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div role="status" className="space-y-4">
            <span className="sr-only">Đang tải...</span>
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={studySet?.title ?? "Bộ thẻ"}
      subtitle={loadError ? undefined : `${flashcards.length} từ trong bộ thẻ`}
      back={BACK}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      actions={loadError ? null : (
        <>
          <button type="button" onClick={() => setIsImportModalOpen(true)} className="ui-btn ui-btn-outline">
            <Upload className="h-5 w-5" aria-hidden="true" />
            Nhập từ Excel
          </button>
          <button type="button" onClick={openCreateModal} className="ui-btn ui-btn-primary">
            <Plus className="h-5 w-5" aria-hidden="true" />
            Thêm từ
          </button>
        </>
      )}
    >
      <div className="space-y-6">
        {loadError ? (
          <ErrorState message={loadError} onRetry={() => fetchData()} />
        ) : null}
        {studySet?.description ? <p className="max-w-3xl text-slate-600">{studySet.description}</p> : null}

        {loadError ? null : flashcards.length === 0 ? (
          <div className="soft-card px-6 py-14 text-center">
            <p className="font-bold text-slate-900">Bộ thẻ chưa có từ nào</p>
            <p className="mt-1 text-slate-600">Thêm từng từ hoặc nhập cả danh sách từ file Excel.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900">Danh sách từ</h2>
              <span className="text-sm text-slate-600">Kéo để đổi thứ tự</span>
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
                <div className="soft-card divide-y divide-border overflow-hidden">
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
            
            <button type="button" onClick={openCreateModal} className="ui-btn ui-btn-outline">
              <Plus className="h-5 w-5" aria-hidden="true" />
              Thêm từ khác
            </button>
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
