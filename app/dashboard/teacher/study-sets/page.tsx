"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import SearchField from "@/components/dashboard/SearchField";
import { Select } from "@/components/ui/select";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import StudySetCard from "@/components/teacher/flashcard/StudySetCard";
import DuplicateStudySetModal from "@/components/teacher/flashcard/DuplicateStudySetModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { StudySet } from "@/types/flashcard";

export default function StudySetsPage() {
  const confirm = useConfirm();
  const [studySets, setStudySets] = useState<StudySet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisibility, setFilterVisibility] = useState("all"); // 'all' | 'public' | 'private'
  const [sortBy, setSortBy] = useState("newest"); // 'newest' | 'oldest' | 'alphabet'
  
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [studySetToDuplicate, setStudySetToDuplicate] = useState<{id: string, title: string} | null>(null);

  useEffect(() => {
    fetchStudySets();
  }, []);

  const fetchStudySets = async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const data = await flashcardService.getMyStudySets();
      setStudySets(data);
    } catch (error) {
      console.error("Failed to fetch bộ thẻs", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách bộ thẻ. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: "Xóa bộ thẻ?",
      description: "Mọi từ trong bộ và tiến độ học của học viên sẽ mất. Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa bộ thẻ",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await flashcardService.deleteStudySet(id);
      setStudySets((prev) => prev.filter((s) => s.study_set_id !== id));
      notify.success("Đã xóa bộ thẻ.");
    } catch (error) {
      console.error("Failed to delete bộ thẻ", error);
      notify.error(
        getApiErrorMessage(error, "Không thể xóa bộ thẻ. Vui lòng thử lại.")
      );
    }
  };

  const openDuplicateModal = (id: string, currentTitle: string) => {
    setStudySetToDuplicate({ id, title: currentTitle });
    setDuplicateModalOpen(true);
  };

  const handleDuplicate = async (newTitle: string) => {
    if (studySetToDuplicate) {
      try {
        const newSet = await flashcardService.duplicateStudySet(studySetToDuplicate.id, newTitle);
        setStudySets((prev) => [newSet, ...prev]);
        notify.success("Đã nhân bản bộ thẻ.");
      } catch (error) {
        console.error("Failed to duplicate bộ thẻ", error);
        notify.error(
          getApiErrorMessage(error, "Không thể nhân bản bộ thẻ. Vui lòng thử lại.")
        );
      } finally {
        setDuplicateModalOpen(false);
        setStudySetToDuplicate(null);
      }
    }
  };

  const filteredAndSortedSets = studySets
    .filter(set => {
      const matchesSearch = set.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (set.description ?? "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVisibility = filterVisibility === "all" || set.visibility === filterVisibility;
      return matchesSearch && matchesVisibility;
    })
    .sort((a, b) => {
      if (sortBy === "alphabet") {
        return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' });
      }
      const order = (a.created_at ?? "").localeCompare(b.created_at ?? "");
      return sortBy === "newest" ? -order : order;
    });

  // Calculate stats for dashboard
  const totalStudySets = studySets.length;
  const totalFlashcards = studySets.reduce((sum, set) => sum + set.total_terms, 0);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Bộ thẻ từ vựng"
      subtitle="Tạo và quản lý flashcard cho học viên."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      actions={
        <Link href="/dashboard/teacher/study-sets/create" className="ui-btn ui-btn-primary">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo bộ thẻ
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_200px_180px]">
          <SearchField label="Tìm bộ thẻ" value={searchQuery} onChange={setSearchQuery} className="sm:col-span-2 lg:col-span-1" />
          <Select aria-label="Lọc theo quyền xem" value={filterVisibility} onValueChange={setFilterVisibility}>
            <option value="all">Mọi quyền xem</option>
            <option value="public">Công khai</option>
            <option value="private">Riêng tư</option>
          </Select>
          <Select aria-label="Sắp xếp bộ thẻ" value={sortBy} onValueChange={setSortBy}>
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="alphabet">Tên A-Z</option>
          </Select>
        </div>

        {isLoading || loadError ? null : (
          <p className="text-sm text-slate-600">
            {totalStudySets} bộ thẻ, tổng cộng {totalFlashcards} từ
          </p>
        )}

        {/* Study Sets Grid */}
        {isLoading ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">Đang tải...</span>
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => fetchStudySets()} />
        ) : filteredAndSortedSets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {filteredAndSortedSets.map(set => (
              <StudySetCard
                key={set.study_set_id}
                studySet={set}
                onDuplicate={openDuplicateModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="soft-card px-6 py-14 text-center">
            <p className="font-bold text-slate-900">Không có bộ thẻ nào</p>
            <p className="mt-1 text-slate-600">
              {searchQuery ? "Hãy thử từ khóa khác hoặc đổi bộ lọc." : "Bấm Tạo bộ thẻ để thêm bộ đầu tiên."}
            </p>
          </div>
        )}
      </div>

      <DuplicateStudySetModal
        isOpen={duplicateModalOpen}
        onClose={() => setDuplicateModalOpen(false)}
        onConfirm={handleDuplicate}
        originalTitle={studySetToDuplicate?.title || ""}
      />
    </DashboardLayout>
  );
}
