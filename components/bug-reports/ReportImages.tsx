"use client";

/* eslint-disable @next/next/no-img-element -- read with the user's token, which next/image cannot send */
import { useEffect, useState } from "react";
import { bugReportService } from "@/services/bug-report.service";

function ReportImage({ reportId, imageId, label }: { reportId: string; imageId: string; label: string }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    let created = "";
    bugReportService
      .image(reportId, imageId)
      .then((blob) => {
        if (!current) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [reportId, imageId, attempt]);

  const box = "h-28 w-28 rounded-xl border border-border";
  if (failed) {
    return (
      <button
        type="button"
        onClick={() => {
          setFailed(false);
          setAttempt(attempt + 1);
        }}
        className={`${box} focus-ring bg-white p-2 text-sm text-slate-700 hover:bg-slate-50`}
      >
        Chưa tải được ảnh. Thử lại
      </button>
    );
  }
  if (!url) return <div role="status" aria-label={`Đang tải ${label}`} className={`${box} animate-pulse bg-slate-200`} />;
  return (
    <a href={url} target="_blank" rel="noreferrer" title="Mở ảnh cỡ đầy đủ" className="focus-ring block rounded-xl">
      <img src={url} alt={label} className={`${box} bg-white object-cover`} />
    </a>
  );
}

export default function ReportImages({ reportId, ids }: { reportId: string; ids: string[] }) {
  if (!ids.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-3">
      {ids.map((id, index) => (
        <li key={id}>
          <ReportImage reportId={reportId} imageId={id} label={`Ảnh đính kèm ${index + 1}`} />
        </li>
      ))}
    </ul>
  );
}
