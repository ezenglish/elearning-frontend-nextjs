"use client";

import { BookOpen, FileDown, Plus, Trash2 } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import Person from "@/components/dashboard/Person";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { classService } from "@/services/class";
import { ClassDetails, StudentInClass } from "@/types/class";
import AddStudentModal from "@/components/teacher/AddStudentModal";
import ClassHomework from "@/components/teacher/ClassHomework";
import ClassSessionsView from "@/components/teacher/ClassSessionsView";
import { TEACHER_ROUTES } from "@/constants/routes";
import { classReportService } from "@/services/class-report.service";
import { sessionService } from "@/services/session.service";
import type { StudentSummary } from "@/types/class-report";
import type { CourseSession } from "@/types/session.type";

const BACK = { label: "Danh sách lớp", href: "/dashboard/teacher/classes" };

const TABS = [
  ["students", "Học viên"],
  ["sessions", "Buổi học"],
  ["homework", "Bài tập"],
  ["content", "Nội dung"],
] as const;

export default function ClassDetailsPage() {
  const params = useParams();
  const classId = params.classId as string;
  const confirm = useConfirm();
  
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const activeTab = TABS.some(([tab]) => tab === tabParam) ? tabParam! : "students";
  const [lessons, setLessons] = useState<CourseSession[]>([]);
  const [summaries, setSummaries] = useState<Map<string, StudentSummary>>(new Map());
  const [exporting, setExporting] = useState(false);
  const [classData, setClassData] = useState<ClassDetails | null>(null);
  const [students, setStudents] = useState<StudentInClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoadError("");
      const [cls, stus, report] = await Promise.all([
        classService.getClassDetails(classId),
        classService.getClassStudents(classId),
        classReportService.getReport(classId),
      ]);
      setClassData(cls);
      setStudents(stus);
      setSummaries(new Map(report.students.map((item) => [item.studentId, item])));
      if (cls.courseId) setLessons(await sessionService.listByCourse(cls.courseId));
    } catch (error) {
      console.error("Failed to fetch class details", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin lớp học. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    if (classId) {
      fetchData();
    }
  }, [classId, fetchData]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await classReportService.downloadReport(classId, classData?.className ?? "lớp học");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Chưa xuất được báo cáo. Vui lòng thử lại."));
    } finally {
      setExporting(false);
    }
  };

  const handleRemoveStudent = async (studentId: string, fullName: string) => {
    const confirmed = await confirm({
      title: "Xóa học viên khỏi lớp?",
      description:
        `${fullName} sẽ không còn thấy lịch học và bài tập của lớp này. Bạn có thể thêm lại sau.`,
      confirmLabel: "Xóa học viên",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await classService.removeStudent(classId, studentId);
      setStudents(students.filter(s => s.userId !== studentId));
      notify.success("Đã xóa học viên khỏi lớp.");
      // Reload students to be safe
      const updatedStudents = await classService.getClassStudents(classId);
      setStudents(updatedStudents);
    } catch (error) {
      console.error("Failed to remove student", error);
      notify.error(
        getApiErrorMessage(error, "Xóa học viên thất bại. Vui lòng thử lại.")
      );
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        requiredRole="teacher"
        roleLabel="Giảng viên"
        title="Lớp học"
        back={BACK}
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải thông tin lớp...</span>
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!classData) {
    return (
      <DashboardLayout
        requiredRole="teacher"
        roleLabel="Giảng viên"
        title="Lớp học"
        back={BACK}
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div className="mx-auto max-w-xl">
          {loadError ? (
            <ErrorState message={loadError} onRetry={() => {
                  setLoading(true);
                  fetchData();
                }} />
          ) : (
            <p className="text-center text-slate-500">Không tìm thấy thông tin lớp học.</p>
          )}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={classData.className}
      subtitle={[classData.course, `${students.length} học viên`].filter(Boolean).join(", ")}
      back={BACK}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <Tabs
        value={activeTab}
        onValueChange={(tab) => router.replace(`${TEACHER_ROUTES.CLASS(classId)}?tab=${tab}`, { scroll: false })}
      >
        <TabsList aria-label="Nội dung lớp học" className="mb-6">
          {TABS.map(([tab, label]) => (
            <TabsTrigger key={tab} value={tab}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

      <TabsContent value="students" className="!mt-0">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Học viên ({students.length})</h2>
              <p className="text-sm text-slate-600">Bấm vào tên để xem hồ sơ học tập của từng học viên.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || students.length === 0}
                className="ui-btn ui-btn-outline ui-btn-sm"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                {exporting ? "Đang xuất..." : "Xuất báo cáo Excel"}
              </button>
              <button
                type="button"
                onClick={() => setIsAddStudentModalOpen(true)}
                className="ui-btn ui-btn-primary ui-btn-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Thêm học viên
              </button>
            </div>
          </div>

          <div className="soft-card overflow-hidden">
            {students.length === 0 ? (
              <div className="p-6">
                <DataState loading={false} error="" empty="Lớp chưa có học viên" hint="Bấm Thêm học viên để đưa học viên vào lớp." />
              </div>
            ) : (
              <Table className="min-w-[760px]">
                <TableHeader>
                  <TableRow>
                    {["Học viên", "Chuyên cần", "Bài tập đã nộp", "Thi thử gần nhất"].map((head) => (
                      <TableHead key={head}>{head}</TableHead>
                    ))}
                    <TableHead>
                      <span className="sr-only">Thao tác</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => {
                    // The API answers with either a nested user or flat fields.
                    const flat = student as Partial<StudentInClass["user"]>;
                    const studentId = student.userId || student.user?.id || student.id;
                    const fullName = student.user?.fullName || flat.fullName || "Chưa có tên";
                    const summary = summaries.get(studentId);
                    return (
                      <TableRow key={studentId}>
                        <TableCell>
                          <Link href={TEACHER_ROUTES.STUDENT(classId, studentId)} className="hover:underline">
                            <Person
                              name={fullName}
                              detail={student.user?.email || flat.email}
                              avatar={student.user?.avatar || flat.avatar}
                            />
                          </Link>
                        </TableCell>
                        <TableCell>
                          {student.markedSessions
                            ? `${student.attendedSessions}/${student.markedSessions} buổi`
                            : "Chưa điểm danh"}
                        </TableCell>
                        <TableCell>
                          {summary?.homeworkAssigned
                            ? `${summary.homeworkSubmitted}/${summary.homeworkAssigned} bài`
                            : "Chưa giao bài"}
                        </TableCell>
                        <TableCell>{summary?.lastExamScore ?? "Chưa thi"}</TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(studentId, fullName)}
                            aria-label={`Xóa ${fullName} khỏi lớp`}
                            className="ui-btn ui-btn-ghost ui-btn-icon hover:!bg-red-50 hover:!text-red-700"
                          >
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
      </TabsContent>


      <TabsContent value="content" className="!mt-0">
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Nội dung khóa học ({lessons.length})</h2>
            <p className="text-sm text-slate-600">
              Lấy từ khóa học gốc. Sửa ở đây sẽ đổi cho mọi lớp dùng khóa này.
            </p>
          </div>
          {classData.courseId ? (
            <Link
              href={`/dashboard/teacher/courses/${classData.courseId}`}
              className="ui-btn ui-btn-primary ui-btn-sm shrink-0"
            >
              <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
              Chỉnh sửa nội dung
            </Link>
          ) : null}
        </div>
        <div className="soft-card px-6 py-2">
          {lessons.length === 0 ? (
            <DataState loading={false} error="" empty="Khóa học chưa có buổi học nào." />
          ) : (
            <ol className="divide-y divide-border">
              {lessons.map((lesson, index) => (
                <li key={lesson.id} className="flex items-center gap-4 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary-hover">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block break-words font-semibold text-slate-900">{lesson.title}</span>
                    <span className="block text-sm text-slate-600">
                      {lesson.materials_count} tài liệu, {lesson.homework_count} bài tập
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </TabsContent>

      <TabsContent value="sessions" className="!mt-0">
        <ClassSessionsView classId={classId} lessonPlanCount={lessons.length} />
      </TabsContent>

      <TabsContent value="homework" className="!mt-0">
        <ClassHomework classId={classId} />
      </TabsContent>
      </Tabs>

      <AddStudentModal
        isOpen={isAddStudentModalOpen}
        onClose={() => setIsAddStudentModalOpen(false)}
        classId={classId}
        onSuccess={fetchData}
      />
    </DashboardLayout>
  );
}
