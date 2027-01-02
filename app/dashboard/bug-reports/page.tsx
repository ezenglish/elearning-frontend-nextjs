"use client";

import BugReportForm from "@/components/bug-reports/BugReportForm";
import BugReportList from "@/components/bug-reports/BugReportList";
import DataState from "@/components/dashboard/DataState";
import Pager from "@/components/dashboard/Pager";
import AccountFrame from "@/components/profile/AccountFrame";
import { usePagedList } from "@/hooks/usePagedList";
import { bugReportService } from "@/services/bug-report.service";

function MyReports() {
  const list = usePagedList(bugReportService.mine);
  const { result } = list;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <BugReportForm onSent={() => (list.page === 1 ? list.reload() : list.setPage(1))} />
      <section className="soft-card min-w-0 overflow-hidden">
        <h2 className="px-5 pt-6 text-lg font-bold text-slate-900 sm:px-6">Báo lỗi đã gửi</h2>
        {result?.data.length && !list.error ? (
          <>
            <div className="mt-3">
              <BugReportList items={result.data} baseHref="/dashboard/bug-reports" />
            </div>
            {result.meta.totalPages > 1 ? (
              <div className="px-5 pb-5 sm:px-6">
                <Pager
                  total={result.meta.total}
                  noun="báo lỗi"
                  page={list.page}
                  pageCount={result.meta.totalPages}
                  setPage={list.setPage}
                />
              </div>
            ) : null}
          </>
        ) : (
          <div className="px-5 pb-6 sm:px-6">
            <DataState loading={list.loading} error={list.error} empty="Bạn chưa gửi báo lỗi nào." />
          </div>
        )}
      </section>
    </div>
  );
}

export default function BugReportsPage() {
  return (
    <AccountFrame title="Báo lỗi" subtitle="Gửi lỗi bạn gặp và xem trả lời của trung tâm.">
      <MyReports />
    </AccountFrame>
  );
}
