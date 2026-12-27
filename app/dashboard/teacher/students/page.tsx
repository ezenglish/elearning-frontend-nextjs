"use client";

import Link from "next/link";
import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import Pager, { usePages } from "@/components/dashboard/Pager";
import Person from "@/components/dashboard/Person";
import SearchField from "@/components/dashboard/SearchField";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TEACHER_ROUTES } from "@/constants/routes";
import { useApiData } from "@/hooks/useApiData";
import { teacherService } from "@/services/teacher.service";

export default function TeacherStudentsPage() {
  const students = useApiData(teacherService.getMyStudents);
  const [search, setSearch] = useState("");

  const keyword = search.trim().toLowerCase();
  const matching = (students.data ?? []).filter((s) =>
    `${s.fullName} ${s.email} ${s.className}`.toLowerCase().includes(keyword)
  );
  const { shown, ...pages } = usePages(matching);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Học viên"
      subtitle="Tất cả học viên trong các lớp bạn đang dạy."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <SearchField
        label="Tìm theo tên, email hoặc lớp"
        value={search}
        onChange={setSearch}
        className="mb-6 max-w-md"
      />
      {shown.length ? (
        <>
          <div className="soft-card overflow-hidden">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Học viên</TableHead>
                  <TableHead>Lớp</TableHead>
                  <TableHead>Chuyên cần</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((s) => (
                  <TableRow key={`${s.classId}-${s.studentId}`}>
                    <TableCell>
                      <Link href={TEACHER_ROUTES.STUDENT(s.classId, s.studentId)} className="hover:underline">
                        <Person name={s.fullName} detail={s.email} />
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={TEACHER_ROUTES.CLASS(s.classId)} className="hover:text-primary-hover hover:underline">
                        {s.className}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {s.markedSessions ? `${s.attendedSessions}/${s.markedSessions} buổi` : "Chưa điểm danh"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager {...pages} total={matching.length} noun="học viên" />
        </>
      ) : (
        <div className="soft-card p-6">
          <DataState
            {...students}
            empty={keyword ? "Không tìm thấy học viên phù hợp." : "Các lớp của bạn chưa có học viên."}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
