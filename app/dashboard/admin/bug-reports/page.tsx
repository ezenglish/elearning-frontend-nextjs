"use client";

import { useCallback, useEffect, useState } from "react";
import BugReportList from "@/components/bug-reports/BugReportList";
import { BUG_STATUS } from "@/components/bug-reports/StatusBadge";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import Pager from "@/components/dashboard/Pager";
import SearchField from "@/components/dashboard/SearchField";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { usePagedList } from "@/hooks/usePagedList";
import { bugReportService, type BugStatus } from "@/services/bug-report.service";

const STATUSES = Object.keys(BUG_STATUS) as BugStatus[];

export default function AdminBugReportsPage() {
  const [status, setStatus] = useState<BugStatus>("NEW");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const list = usePagedList(
    useCallback(
      (page: number) => bugReportService.list({ page, status, search: search || undefined }),
      [status, search]
    )
  );
  const { result } = list;

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Báo lỗi"
      subtitle="Lỗi người dùng gửi về. Mở từng báo lỗi để trả lời và đổi trạng thái."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      <Tabs value={status} onValueChange={(value) => setStatus(value as BugStatus)}>
        <TabsList>
          {STATUSES.map((value) => (
            <TabsTrigger key={value} value={value}>
              {BUG_STATUS[value].label}
              {result ? ` (${result.counts[value]})` : ""}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <SearchField
        label="Tìm theo tiêu đề, tên hoặc email"
        value={text}
        onChange={setText}
        className="my-4 max-w-md"
      />
      {result?.data.length && !list.error ? (
        <div className={list.loading ? "opacity-60" : ""} aria-busy={list.loading}>
          <div className="soft-card overflow-hidden">
            <BugReportList items={result.data} baseHref="/dashboard/admin/bug-reports" forStaff />
          </div>
          <Pager
            total={result.meta.total}
            noun="báo lỗi"
            page={list.page}
            pageCount={result.meta.totalPages}
            setPage={list.setPage}
          />
        </div>
      ) : (
        <div className="soft-card p-6">
          <DataState loading={list.loading} error={list.error} empty="Không có báo lỗi nào." />
        </div>
      )}
    </DashboardLayout>
  );
}
