"use client";

import { EllipsisVertical, Globe, Lock } from "lucide-react";
import Link from "next/link";
import type { StudySet } from "@/types/flashcard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  studySet: StudySet;
  onDuplicate: (id: string, currentTitle: string) => void;
  onDelete: (id: string) => void;
};

const itemClass =
  "w-full rounded-md px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 focus:bg-slate-50";

export default function StudySetCard({ studySet, onDuplicate, onDelete }: Props) {
  return (
    <div className="soft-card transition-shadow group relative">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <Link href={`/dashboard/teacher/study-sets/${studySet.study_set_id}`}>
              <h3 className="font-semibold text-lg text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                {studySet.title}
              </h3>
            </Link>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 mt-1">
              {studySet.total_terms} từ
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Mở thao tác bộ thẻ"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-slate-600 hover:text-slate-600 rounded-md hover:bg-slate-100"
            >
              <EllipsisVertical className="h-4 w-4" aria-hidden="true" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-36 overflow-hidden p-0">
              <div className="py-1">
                <DropdownMenuItem asChild className={itemClass}>
                  <Link href={`/dashboard/teacher/study-sets/${studySet.study_set_id}`}>
                    Sửa từ vựng
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={itemClass}
                  onClick={() =>
                    onDuplicate(studySet.study_set_id, studySet.title)
                  }
                >
                  Nhân bản
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="w-full rounded-md px-4 py-2 text-sm text-red-700 hover:bg-red-50 focus:bg-red-50"
                  onClick={() => onDelete(studySet.study_set_id)}
                >
                  Xóa
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="text-sm text-slate-500 line-clamp-2 min-h-[40px]">
          {studySet.description}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            {studySet.visibility === "public" ? (
              <>
                <Globe className="h-4 w-4" aria-hidden="true" />
                Công khai
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Riêng tư
              </>
            )}
          </div>
          <span className="text-xs text-slate-500">
            {studySet.created_at ? new Date(studySet.created_at).toLocaleDateString("vi-VN") : "Vừa tạo"}
          </span>
        </div>
      </div>
    </div>
  );
}
