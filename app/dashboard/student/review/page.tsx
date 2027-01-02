"use client";

import { Suspense } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { WordLookup } from "@/components/exam-room/WordLookup";
import { DueWords } from "@/components/review/DueWords";
import { SavedQuestions } from "@/components/review/SavedQuestions";
import { WrongQuestions } from "@/components/review/WrongQuestions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useTabParam } from "@/hooks/useTabParam";

const TABS = ["wrong", "saved", "words"] as const;

export default function ReviewPage() {
  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Ôn tập"
      subtitle="Câu làm sai, câu đã lưu và từ vựng tới hạn ôn."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <Suspense>
        <ReviewTabs />
        <WordLookup />
      </Suspense>
    </DashboardLayout>
  );
}

function ReviewTabs() {
  const [tab, setTab] = useTabParam(TABS);
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label="Nội dung ôn tập">
        <TabsTrigger value="wrong">Câu sai</TabsTrigger>
        <TabsTrigger value="saved">Câu đã lưu</TabsTrigger>
        <TabsTrigger value="words">Từ đến hạn</TabsTrigger>
      </TabsList>
      <TabsContent value="wrong">
        <WrongQuestions />
      </TabsContent>
      <TabsContent value="saved">
        <SavedQuestions />
      </TabsContent>
      <TabsContent value="words">
        <DueWords />
      </TabsContent>
    </Tabs>
  );
}
