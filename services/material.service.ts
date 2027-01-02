import api from "@/lib/axios";
import type { SessionMaterial, UpdateMaterialRequest } from "@/types/material.type";

function normalizeMaterial(raw: Record<string, unknown>): SessionMaterial {
  return {
    id: String(raw.id ?? raw.material_id ?? ""),
    session_id: String(raw.session_id ?? raw.sessionId ?? ""),
    name: String(raw.name ?? raw.title ?? raw.file_name ?? raw.fileName ?? "Tài liệu"),
    file_url: String(
      raw.file_url ?? raw.fileUrl ?? raw.url ?? raw.download_url ?? raw.downloadUrl ?? ""
    ),
    file_size:
      raw.file_size != null
        ? Number(raw.file_size)
        : raw.fileSize != null
          ? Number(raw.fileSize)
          : undefined,
    mime_type: raw.mime_type ? String(raw.mime_type) : undefined,
    created_at: raw.created_at ? String(raw.created_at) : undefined,
    updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
  };
}

function normalizeMaterialList(data: unknown): SessionMaterial[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { data?: unknown; items?: unknown }).items)
      : [];

  if (!Array.isArray(items)) return [];

  return items.map((item) => normalizeMaterial(item as Record<string, unknown>));
}

export const materialService = {
  listBySession: async (sessionId: string): Promise<SessionMaterial[]> => {
    const res = await api.get(`/sessions/${sessionId}/materials`);
    return normalizeMaterialList(res.data);
  },

  upload: async (sessionId: string, files: File[]): Promise<void> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    await api.post(`/sessions/${sessionId}/materials`, formData);
  },

  update: async (materialId: string, payload: UpdateMaterialRequest): Promise<SessionMaterial> => {
    const res = await api.patch(`/materials/${materialId}`, { file_name: payload.name });
    return normalizeMaterial(res.data as Record<string, unknown>);
  },

  delete: async (materialId: string): Promise<void> => {
    await api.delete(`/materials/${materialId}`);
  },

  download: async (material: SessionMaterial): Promise<void> => {
    if (material.file_url) {
      try {
        // Not through api: that would send the login token to the file host.
        const res = await fetch(material.file_url);
        if (!res.ok) throw new Error(`Download failed: ${res.status}`);
        triggerBlobDownload(await res.blob(), material.name);
        return;
      } catch {
        if (material.file_url.startsWith("http")) {
          window.open(material.file_url, "_blank", "noopener,noreferrer");
          return;
        }
      }
    }

    const res = await api.get(`/materials/${material.id}/download`, {
      responseType: "blob",
    });
    triggerBlobDownload(res.data as Blob, material.name);
  },
};

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}
