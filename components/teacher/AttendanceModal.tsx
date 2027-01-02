"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import FullscreenModal from "@/components/ui/FullscreenModal";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { classService } from "@/services/class";
import type { ClassSessionItem, SessionAttendance } from "@/types/class";

type AttendanceModalProps = {
  session: ClassSessionItem;
  onClose: () => void;
};

export default function AttendanceModal({ session, onClose }: AttendanceModalProps) {
  const [students, setStudents] = useState<SessionAttendance["students"] | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useFullscreenModal({ open: true, onRequestClose: onClose });

  useEffect(() => {
    let cancelled = false;
    classService
      .getAttendance(session.sessionId)
      .then((data) => {
        if (cancelled) return;
        // First time: start from "everyone present" and untick the absent ones.
        setStudents(
          data.recorded
            ? data.students
            : data.students.map((s) => ({ ...s, attended: true }))
        );
      })
      .catch((err) => {
        if (!cancelled)
          setError(getApiErrorMessage(err, "Không thể tải danh sách điểm danh."));
      });
    return () => {
      cancelled = true;
    };
  }, [session.sessionId]);

  const update = (
    studentId: string,
    change: Partial<SessionAttendance["students"][number]>
  ) =>
    setStudents(
      (prev) => prev?.map((s) => (s.studentId === studentId ? { ...s, ...change } : s)) ?? null
    );

  const save = async () => {
    if (!students?.length) return;
    setSaving(true);
    try {
      await classService.saveAttendance(
        session.sessionId,
        students.map((s) => ({
          studentId: s.studentId,
          attended: Boolean(s.attended),
          comment: s.comment ?? "",
        }))
      );
      notify.success("Đã lưu điểm danh.");
      onClose();
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Lưu điểm danh thất bại. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students?.filter((s) => s.attended).length ?? 0;

  return (
    <FullscreenModal
      width={700}
      title="Điểm danh"
      subtitle={`Buổi ${session.orderIndex}, ${new Date(session.sessionDate).toLocaleDateString("vi-VN")}${students?.length ? `. Có mặt ${presentCount}/${students.length} học viên` : ""}`}
      icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
      onClose={onClose}
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-5 pb-5 pt-1">
          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          ) : !students ? (
            <p className="text-center text-sm text-slate-600">Đang tải danh sách học viên...</p>
          ) : students.length === 0 ? (
            <p className="text-center text-sm text-slate-600">Lớp chưa có học viên.</p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {students.map((student) => (
                  <li key={student.studentId} className="grid gap-3 py-3.5 sm:grid-cols-[180px_auto_minmax(0,1fr)] sm:items-center">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-slate-900">{student.fullName}</p>
                      <p className="truncate text-sm text-slate-600">{student.email}</p>
                    </div>
                    <div
                      role="group"
                      aria-label={`Điểm danh ${student.fullName}`}
                      className="relative isolate flex w-fit gap-1 rounded-xl bg-[#E9EEF5] p-1"
                    >
                      <SlidingThumb />
                      {[
                        { value: true, label: "Có mặt", tone: "text-emerald-700" },
                        { value: false, label: "Vắng", tone: "text-red-700" },
                      ].map(({ value, label, tone }) => (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={Boolean(student.attended) === value}
                          onClick={() => update(student.studentId, { attended: value })}
                          className={`focus-ring h-10 rounded-lg px-3 text-sm font-semibold ${
                            Boolean(student.attended) === value ? `bg-white ${tone}` : "text-slate-600"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={student.comment ?? ""}
                      onChange={(e) => update(student.studentId, { comment: e.target.value })}
                      maxLength={1000}
                      rows={1}
                      placeholder="Nhận xét (không bắt buộc)"
                      aria-label={`Nhận xét cho ${student.fullName}`}
                      className="ui-field [field-sizing:content]"
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-slate-600">Mỗi học viên chỉ đọc được nhận xét dành cho mình.</p>
            </>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-border">
        <div className="flex flex-col-reverse gap-3 px-5 py-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="ui-btn ui-btn-outline"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || !students?.length}
            className="ui-btn ui-btn-primary"
          >
            {saving ? "Đang lưu..." : "Lưu điểm danh"}
          </button>
        </div>
      </div>
    </FullscreenModal>
  );
}
