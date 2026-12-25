"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import StudySetCard from "@/components/teacher/flashcard/StudySetCard";
import DuplicateStudySetModal from "@/components/teacher/flashcard/DuplicateStudySetModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { StudySet } from "@/types/flashcard";

// Stat Icons
function CardsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

export default function StudySetsPage() {
  const confirm = useConfirm();
  const [studySets, setStudySets] = useState<StudySet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisibility, setFilterVisibility] = useState("all"); // 'all' | 'public' | 'private'
  const [sortBy, setSortBy] = useState("alphabet"); // 'newest' | 'oldest' | 'alphabet'
  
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
      console.error("Failed to fetch study sets", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách study set. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: "Xóa study set?",
      description: "Bạn có chắc chắn muốn xóa study set này? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa study set",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await flashcardService.deleteStudySet(id);
      setStudySets((prev) => prev.filter((s) => s.study_set_id !== id));
      notify.success("Đã xóa study set.");
    } catch (error) {
      console.error("Failed to delete study set", error);
      notify.error(
        getApiErrorMessage(error, "Không thể xóa study set. Vui lòng thử lại.")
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
        const original = await flashcardService.getStudySetDetails(studySetToDuplicate.id);
        const newSet = await flashcardService.createStudySet({
          title: newTitle,
          description: original.description,
          visibility: original.visibility ?? "public"
        });
        
        // Refetch or prepend
        setStudySets(prev => [
          {
            ...newSet,
            created_at: new Date().toISOString()
          } as StudySet, 
          ...prev
        ]);
        notify.success("Đã nhân bản study set.");
      } catch (error) {
        console.error("Failed to duplicate study set", error);
        notify.error(
          getApiErrorMessage(error, "Không thể nhân bản study set. Vui lòng thử lại.")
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
      // Mocking sort by date (newest/oldest) using ID for now
      if (sortBy === "newest") {
        return b.study_set_id.localeCompare(a.study_set_id);
      }
      if (sortBy === "oldest") {
        return a.study_set_id.localeCompare(b.study_set_id);
      }
      return 0;
    });

  // Calculate stats for dashboard
  const totalStudySets = studySets.length;
  const totalFlashcards = studySets.reduce((sum, set) => sum + set.total_terms, 0);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giáo viên"
      title="Study Sets"
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Study Sets</h1>
            <p className="text-slate-500 mt-1">Manage and create flashcards for your students</p>
          </div>
          <Link
            href="/dashboard/teacher/study-sets/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Study Set
          </Link>
        </div>

        {/* Dashboard Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Study Sets"
            value={totalStudySets.toString()}
            icon={<LayersIcon />}
            accent="blue"
          />
          <StatCard
            label="Total Flashcards"
            value={totalFlashcards.toString()}
            icon={<CardsIcon />}
            accent="emerald"
          />
          <StatCard
            label="Total Learns (Mock)"
            value="12,450"
            icon={<PlayIcon />}
            accent="violet"
            trend="+15%"
          />
          <StatCard
            label="Total Likes (Mock)"
            value="892"
            icon={<HeartIcon />}
            accent="rose"
            trend="+5%"
          />
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-96">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              type="text"
              placeholder="Search study sets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
            />
          </div>
          
          <div className="flex w-full sm:w-auto items-center gap-3">
            <select
              value={filterVisibility}
              onChange={(e) => setFilterVisibility(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All visibility</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alphabet">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Study Sets Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => fetchStudySets()}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : filteredAndSortedSets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200 border-dashed">
            <CardsIcon />
            <div className="mx-auto flex justify-center text-slate-400 mb-3 mt-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/></svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">No study sets found</h3>
            <p className="text-slate-500 max-w-sm mx-auto mb-6">
              {searchQuery ? "Try adjusting your search or filters." : "Get started by creating your first study set."}
            </p>
            {!searchQuery && (
              <Link
                href="/dashboard/teacher/study-sets/create"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Create Study Set
              </Link>
            )}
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
