export interface SessionMaterial {
  id: string;
  session_id: string;
  name: string;
  file_url: string;
  file_size?: number;
  mime_type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateMaterialRequest {
  name: string;
}
