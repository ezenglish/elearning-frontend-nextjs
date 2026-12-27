"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Plus, Upload } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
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
        roleLabel="Giảng viên"
        title="Bộ thẻ"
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
      subtitle={studySet?.description || undefined}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="max-w-5xl space-y-6">
        {loadError ? (
          <ErrorState message={loadError} onRetry={() => fetchData()} />
        ) : null}
        <div>
          <Link
            href="/dashboard/teacher/study-sets"
            className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Tất cả bộ thẻ
          </Link>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-slate-900">{flashcards.length} từ trong bộ thẻ</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setIsImportModalOpen(true)} className="ui-btn ui-btn-outline">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Nhập từ Excel
              </button>
              <button type="button" onClick={openCreateModal} className="ui-btn ui-btn-primary">
                <Plus className="h-5 w-5" aria-hidden="true" />
                Thêm từ
              </button>
            </div>
          </div>
        </div>

        {flashcards.length === 0 ? (
          <div className="soft-card px-6 py-14 text-center">
            <p className="font-bold text-slate-900">Bộ thẻ chưa có từ nào</p>
            <p className="mt-1 text-slate-600">Thêm từng từ hoặc nhập cả danh sách từ file Excel.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h2 className="text-lg font-semibold text-slate-800">Danh sách từ</h2>
              <span className="text-sm text-slate-500">Kéo để đổi thứ tự</span>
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
                className="ui-btn ui-btn-outline w-full max-w-sm"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                Thêm từ khác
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
