"use client";

import { Suspense } from "react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { CollapsibleBookCard } from "@/components/practice/CollapsibleBookCard";
import { ExamHistory } from "@/components/practice/ExamHistory";
import { PracticeByPart } from "@/components/practice/PracticeByPart";
import { PracticeBySkill } from "@/components/practice/PracticeBySkill";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { cycleTone } from "@/constants/tones";
import { useExamBooksWithTests } from "@/hooks/practice/useExamBooksWithTests";
import { useApiData } from "@/hooks/useApiData";
import { useTabParam } from "@/hooks/useTabParam";
import { reviewService } from "@/services/review.service";

const TABS = ["tests", "parts", "skills", "history"] as const;

export default function PracticeTestsPage() {
  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Luyện đề TOEIC"
      subtitle="Thi thử cả đề, luyện từng Part hoặc xem lại bài đã làm."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <Suspense>
        <PracticeTabs />
      </Suspense>
    </DashboardLayout>
  );
}

function PracticeTabs() {
  const [tab, setTab] = useTabParam(TABS);
  const { books, loading, error, refetch } = useExamBooksWithTests();
  const skills = useApiData(reviewService.getSkills);

  const bookState = loading ? (
    <div role="status" className="space-y-4">
      <span className="sr-only">Đang tải bộ đề...</span>
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-20 rounded-2xl" />
      ))}
    </div>
  ) : error ? (
    <ErrorState message={error} onRetry={refetch} />
  ) : books.length === 0 ? (
    <div className="soft-card">
      <DataState
        loading={false}
        error=""
        empty="Chưa có bộ đề nào."
        hint="Giáo viên chưa phát hành đề. Trong lúc chờ, bạn có thể học từ vựng."
        action={{ label: "Mở Flashcards", href: "/dashboard/student/flashcards" }}
      />
    </div>
  ) : null;

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label="Cách luyện đề">
        <TabsTrigger value="tests">Theo đề</TabsTrigger>
        <TabsTrigger value="parts">Theo Part</TabsTrigger>
        {/* No tab until a teacher has labelled questions. */}
        {(tab === "skills" || (skills.data?.length ?? 0) > 0) && (
          <TabsTrigger value="skills">Dạng câu</TabsTrigger>
        )}
        <TabsTrigger value="history">Bài đã làm</TabsTrigger>
      </TabsList>
      <TabsContent value="tests">
        {bookState ?? (
          <div className="space-y-4">
            {books.map((book, index) => (
              <CollapsibleBookCard key={book.id} book={book} defaultExpanded={index === 0} tone={cycleTone(index)} />
            ))}
          </div>
        )}
      </TabsContent>
      <TabsContent value="parts">{bookState ?? <PracticeByPart books={books} />}</TabsContent>
      <TabsContent value="skills">
        <PracticeBySkill skills={skills.data} error={skills.error} />
      </TabsContent>
      <TabsContent value="history">
        <ExamHistory />
      </TabsContent>
    </Tabs>
  );
}
