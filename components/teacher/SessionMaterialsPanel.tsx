"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { materialService } from "@/src/services/material.service";
import type { SessionMaterial } from "@/src/types/material.type";
import type { CourseSession } from "@/src/types/session.type";

type SessionMaterialsPanelProps = {
  session: CourseSession | null;
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
};

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getSessionLabel(session: CourseSession): string {
  const title = session.title.trim();
  if (/^session\s+\d+/i.test(title)) return title;
  return `Session ${session.session_number} - ${title}`;
}

export default function SessionMaterialsPanel({
  session,
  open,
  onClose,
  onUpdated,
}: SessionMaterialsPanelProps) {
  const [materials, setMaterials] = useState<SessionMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadMaterials = useCallback(async () => {
    if (!session) return;

    setIsLoading(true);
    setError("");

    try {
      const data = await materialService.listBySession(session.id);
      setMaterials(data);
    } catch {
      setError("Không thể tải danh sách tài liệu.");
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!open || !session) return;
    loadMaterials();
    setEditingId(null);
    setEditingName("");
  }, [open, session, loadMaterials]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  const uploadFiles = async (files: File[]) => {
    if (!session || files.length === 0) return;

    setIsUploading(true);
    setError("");

    try {
      await materialService.upload(session.id, files);
      await loadMaterials();
      onUpdated?.();
    } catch {
      setError("Không thể tải lên tài liệu. Vui lòng thử lại.");
    } finally {
      setIsUploading(false);
      setDragActive(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const files = Array.from(event.dataTransfer.files);
    uploadFiles(files);
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    uploadFiles(files);
    event.target.value = "";
  };

  const startEditing = (material: SessionMaterial) => {
    setEditingId(material.id);
    setEditingName(material.name);
  };

  const saveName = async (materialId: string) => {
    const name = editingName.trim();
    if (!name) return;

    setSavingId(materialId);
    setError("");

    try {
      await materialService.update(materialId, { name });
      setEditingId(null);
      setEditingName("");
      await loadMaterials();
      onUpdated?.();
    } catch {
      setError("Không thể cập nhật tên tài liệu.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (material: SessionMaterial) => {
    const confirmed = window.confirm(`Xóa tài liệu "${material.name}"?`);
    if (!confirmed) return;

    setDeletingId(material.id);
    setError("");

    try {
      await materialService.delete(material.id);
      await loadMaterials();
      onUpdated?.();
    } catch {
      setError("Không thể xóa tài liệu.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (material: SessionMaterial) => {
    setError("");
    try {
      await materialService.download(material);
    } catch {
      setError("Không thể tải xuống tài liệu.");
    }
  };

  if (!open || !session) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900">Quản lý tài liệu</h2>
              <p className="mt-1 text-sm text-slate-600">{getSessionLabel(session)}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            >
              Close
            </button>
          </div>
        </div>

        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto px-5 py-5 sm:px-6">
          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDragLeave={(e) => {
              e.preventDefault();
              setDragActive(false);
            }}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
              dragActive
                ? "border-blue-500 bg-blue-50"
                : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
            }`}
          >
            <p className="text-sm font-semibold text-slate-900">
              Kéo thả nhiều file vào đây
            </p>
            <p className="mt-1 text-xs text-slate-500">
              hoặc chọn file từ máy tính
            </p>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? "Đang tải lên..." : "+ Thêm tài liệu"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileInput}
            />
          </div>

          {error ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Danh sách tài liệu ({materials.length})
            </h3>

            {isLoading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : materials.length === 0 ? (
              <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                Chưa có tài liệu. Kéo thả file để thêm.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {materials.map((material) => (
                  <li
                    key={material.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        {editingId === material.id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:max-w-xs"
                            />
                            <button
                              type="button"
                              disabled={savingId === material.id}
                              onClick={() => saveName(material.id)}
                              className="rounded-lg border border-blue-600 bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                              {savingId === material.id ? "Lưu..." : "Lưu"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditingName("");
                              }}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-500"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="truncate text-sm font-semibold text-slate-900">
                              📄 {material.name}
                            </p>
                            {material.file_size ? (
                              <p className="mt-0.5 text-xs text-slate-500">
                                {formatFileSize(material.file_size)}
                              </p>
                            ) : null}
                          </>
                        )}
                      </div>

                      {editingId !== material.id ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(material)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700"
                          >
                            Cập nhật tên
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownload(material)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700"
                          >
                            Download
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === material.id}
                            onClick={() => handleDelete(material)}
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                          >
                            {deletingId === material.id ? "Đang xóa..." : "Delete"}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
