"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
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
      title="Điểm danh"
      subtitle={`Buổi ${session.orderIndex} - ${new Date(session.sessionDate).toLocaleDateString("vi-VN")}`}
      icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
      onClose={onClose}
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          ) : !students ? (
            <p className="text-center text-sm text-slate-500">Đang tải danh sách học viên...</p>
          ) : students.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Lớp chưa có học viên.</p>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">
                  Có mặt {presentCount}/{students.length}.
                </span>{" "}
                Mỗi học viên chỉ đọc được nhận xét dành cho mình.
              </p>
              <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                {students.map((student) => (
                  <li key={student.studentId} className="pb-3">
                    <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={Boolean(student.attended)}
                        onChange={(e) => update(student.studentId, { attended: e.target.checked })}
                        className="h-5 w-5 rounded border-slate-300 text-blue-600"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">
                          {student.fullName}
                        </span>
                        <span className="block truncate text-xs text-slate-500">{student.email}</span>
                      </span>
                      <span
                        className={`text-xs font-semibold ${student.attended ? "text-emerald-700" : "text-red-700"}`}
                      >
                        {student.attended ? "Có mặt" : "Vắng"}
                      </span>
                    </label>
                    <div className="px-4 sm:pl-12">
                      <textarea
                        value={student.comment ?? ""}
                        onChange={(e) => update(student.studentId, { comment: e.target.value })}
                        maxLength={1000}
                        rows={1}
                        placeholder="Nhận xét (không bắt buộc)"
                        aria-label={`Nhận xét cho ${student.fullName}`}
                        className="ui-field [field-sizing:content]"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-2xl justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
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
