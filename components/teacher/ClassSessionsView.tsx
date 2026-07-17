"use client";

import { useState, useEffect } from "react";
import { classService } from "@/services/class";
import { ClassSessionItem } from "@/types/class";

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

export default function ClassSessionsView({ classId }: { classId: string }) {
  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await classService.getSessions(classId);
      setSessions(data);
    } catch (error) {
      console.error("Failed to fetch sessions", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [classId]);

  const handleDelete = async (sessionId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa buổi học này?")) return;
    try {
      await classService.deleteSession(classId, sessionId);
      setSessions(sessions.filter(s => s.sessionId !== sessionId));
    } catch (error) {
      console.error("Failed to delete session", error);
      alert("Xóa buổi học thất bại.");
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-sm text-slate-500">Đang tải danh sách buổi học...</div>;
  }

  return (
    <section className="soft-card p-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Buổi học ({sessions.length})</h2>
          <p className="text-sm text-slate-500">Quản lý lịch học và điểm danh cho lớp.</p>
        </div>
        <button 
          onClick={() => {
            alert("Chức năng thêm buổi học đang được phát triển."); // Placeholder
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
        >
          <PlusIcon />
          Thêm buổi học
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 rounded-tl-xl font-semibold">Ngày học</th>
              <th className="px-4 py-3 font-semibold">Giờ bắt đầu</th>
              <th className="px-4 py-3 font-semibold">Nội dung (Lesson Plan)</th>
              <th className="px-4 py-3 rounded-tr-xl font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.sessionId} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <td className="px-4 py-4 font-medium text-slate-900">
                  {new Date(session.sessionDate).toLocaleDateString("vi-VN")}
                </td>
                <td className="px-4 py-4">
                  {new Date(session.startTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className="px-4 py-4">
                  {session.lessonPlanTitle || <span className="text-slate-400 italic">Chưa chọn nội dung</span>}
                </td>
                <td className="px-4 py-4 text-right">
                  <button 
                    onClick={() => handleDelete(session.sessionId)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors" 
                    title="Xóa buổi học"
                  >
                    <TrashIcon />
                  </button>
                </td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Chưa có buổi học nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}