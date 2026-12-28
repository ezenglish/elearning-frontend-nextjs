"use client";

import { useParams } from "next/navigation";
import BugReportThread from "@/components/bug-reports/BugReportThread";
import AccountFrame from "@/components/profile/AccountFrame";

export default function BugReportPage() {
  const { reportId } = useParams<{ reportId: string }>();
  return (
    <AccountFrame title="Chi tiết báo lỗi" back={{ label: "Báo lỗi", href: "/dashboard/bug-reports" }}>
      <BugReportThread key={reportId} reportId={reportId} />
    </AccountFrame>
  );
}
