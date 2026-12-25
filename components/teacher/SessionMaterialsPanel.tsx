"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FolderOpen } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { materialService } from "@/services/material.service";
import type { SessionMaterial } from "@/types/material.type";
import type { CourseSession } from "@/types/session.type";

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
  const confirm = useConfirm();
  const [materials, setMaterials] = useState<SessionMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [nameError, setNameError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isConfirmingCloseRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  const editingMaterial = editingId
    ? materials.find((material) => material.id === editingId)
    : undefined;
  const hasUnsavedChanges = Boolean(
    editingMaterial && editingName.trim() !== editingMaterial.name
  );

  const closeWithAnimation = useCallback(() => {
    if (closeTimerRef.current !== null) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      onClose();
    }, FULLSCREEN_MODAL_CLOSE_MS);
  }, [onClose]);

  const requestClose = useCallback(async () => {
    if (isConfirmingCloseRef.current || closeTimerRef.current !== null) return;

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description: "Tên tài liệu bạn đang chỉnh sửa chưa được lưu. Nếu đóng bây giờ, thay đổi sẽ bị mất.",
        confirmLabel: "Đóng và bỏ thay đổi",
        cancelLabel: "Tiếp tục chỉnh sửa",
        variant: "warning",
      });
      if (confirmed) {
        closeWithAnimation();
      }
    } finally {
      isConfirmingCloseRef.current = false;
    }
  }, [closeWithAnimation, confirm, hasUnsavedChanges]);

  useFullscreenModal({ open, onRequestClose: requestClose });

  const loadMaterials = useCallback(async (options?: { silent?: boolean }) => {
    if (!session) return;

    if (!options?.silent) {
      setIsLoading(true);
    }
    setLoadError("");

    try {
      const data = await materialService.listBySession(session.id);
      setMaterials(data);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "Không thể tải danh sách tài liệu. Vui lòng thử lại."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!open || !session) return;
    loadMaterials();
    setEditingId(null);
    setEditingName("");
    setNameError("");
  }, [open, session, loadMaterials]);

  const uploadFiles = async (files: File[]) => {
    if (!session || files.length === 0) return;

    setIsUploading(true);

    try {
      await materialService.upload(session.id, files);
      notify.success("Đã tải lên tài liệu thành công.");
      await loadMaterials({ silent: true });
      onUpdated?.();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể tải lên tài liệu. Vui lòng thử lại.")
      );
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
    setNameError("");
  };

  const saveName = async (materialId: string) => {
    const name = editingName.trim();
    if (!name) {
      setNameError("Vui lòng nhập tên tài liệu.");
      return;
    }

    setSavingId(materialId);
    setNameError("");

    try {
      await materialService.update(materialId, { name });
      setEditingId(null);
      setEditingName("");
      notify.success("Đã cập nhật tên tài liệu.");
      await loadMaterials({ silent: true });
      onUpdated?.();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật tên tài liệu. Vui lòng thử lại.")
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (material: SessionMaterial) => {
    const confirmed = await confirm({
      title: "Xóa tài liệu?",
      description: `Xóa tài liệu "${material.name}"? Hành động này không thể hoàn tác.`,
      confirmLabel: "Xóa tài liệu",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    setDeletingId(material.id);

    try {
      await materialService.delete(material.id);
      notify.success("Đã xóa tài liệu.");
      await loadMaterials({ silent: true });
      onUpdated?.();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa tài liệu. Vui lòng thử lại.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (material: SessionMaterial) => {
    try {
      await materialService.download(material);
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể tải xuống tài liệu. Vui lòng thử lại.")
      );
    }
  };

  if (!open || !session) return null;

  return (
    <FullscreenModal
      title="Quản lý tài liệu khóa học"
      subtitle={getSessionLabel(session)}
      icon={<FolderOpen className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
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

          {loadError ? (
            <div
              role="alert"
              className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => loadMaterials()}
                className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Thử lại
              </button>
            </div>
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
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => {
                                  setEditingName(e.target.value);
                                  if (nameError) setNameError("");
                                }}
                                aria-invalid={Boolean(nameError) || undefined}
                                className={`w-full min-w-0 rounded-lg border px-3 py-2 text-sm outline-none sm:max-w-xs ${
                                  nameError
                                    ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-2 focus:ring-red-400/20"
                                    : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                }`}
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
                                  setNameError("");
                                }}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-500"
                              >
                                Hủy
                              </button>
                            </div>
                            {nameError ? (
                              <p className="mt-1 text-xs text-red-600">{nameError}</p>
                            ) : null}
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
    </FullscreenModal>
  );
}
