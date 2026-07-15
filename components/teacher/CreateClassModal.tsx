"use client";

import { useState, useEffect } from "react";
import { classService } from "@/services/class";
import { useAuthSnapshot } from "@/src/lib/useAuthSnapshot";
import axios from "axios";

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateClassModal({ isOpen, onClose, onSuccess }: CreateClassModalProps) {
  const { user } = useAuthSnapshot();
  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [classType, setClassType] = useState("GROUP");
  const [maxStudents, setMaxStudents] = useState<number>(20);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchCourses();
    }
  }, [isOpen]);

  const fetchCourses = async () => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
      const token = localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/teachers/me/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(res.data);
      if (res.data.length > 0) {
        setCourseId(res.data[0].course_id);
      }
    } catch (err) {
      console.error("Failed to fetch courses", err);
    }
  };

  if (!isOpen) return null;

  const generateClassCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Vui lòng nhập tên lớp");
      return;
    }
    if (!courseId) {
      setError("Vui lòng chọn khóa học");
      return;
    }
    if (!maxStudents || maxStudents <= 0) {
      setError("Số học viên tối đa phải lớn hơn 0");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const generatedCode = generateClassCode();
      await classService.createClass({ 
        className: name.trim(),
        courseId: courseId,
        classCode: generatedCode,
        classType: classType,
        maxStudents: maxStudents
      });
      setName("");
      setClassType("GROUP");
      setMaxStudents(20);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Không thể tạo lớp học. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Tạo lớp học mới</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Tên lớp học <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: TOEIC 0-550 K12"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="courseId" className="mb-1.5 block text-sm font-medium text-slate-700">
                Khóa học <span className="text-red-500">*</span>
              </label>
              <select
                id="courseId"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                disabled={loading || courses.length === 0}
              >
                {courses.length === 0 && <option value="">Đang tải danh sách khóa học...</option>}
                {courses.map(c => (
                  <option key={c.course_id} value={c.course_id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="classType" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Loại lớp học <span className="text-red-500">*</span>
                </label>
                <select
                  id="classType"
                  value={classType}
                  onChange={(e) => setClassType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  disabled={loading}
                >
                  <option value="ONE_ON_ONE">1-1 (One on One)</option>
                  <option value="GROUP">Nhóm (Group)</option>
                </select>
              </div>

              <div>
                <label htmlFor="maxStudents" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Số lượng HV tối đa <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="maxStudents"
                  value={maxStudents}
                  onChange={(e) => setMaxStudents(parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  disabled={loading}
                />
              </div>
            </div>
            
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Đang tạo..." : "Tạo lớp học"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}