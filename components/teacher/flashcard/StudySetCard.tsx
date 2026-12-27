"use client";

import { Copy, Globe, Lock, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import type { StudySet } from "@/types/flashcard";

type Props = {
  studySet: StudySet;
  onDuplicate: (id: string, currentTitle: string) => void;
  onDelete: (id: string) => void;
};

export default function StudySetCard({ studySet, onDuplicate, onDelete }: Props) {
  const href = `/dashboard/teacher/study-sets/${studySet.study_set_id}`;
  const isPublic = studySet.visibility === "public";
  const Icon = isPublic ? Globe : Lock;

  return (
    <div className="soft-card flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-bold text-slate-900">
          <Link href={href} className="hover:text-primary-hover hover:underline">
            {studySet.title}
          </Link>
        </h2>
        <div className="-mr-2 -mt-1.5 shrink-0">
          <MoreMenu label={studySet.title}>
            <DropdownMenuItem asChild>
              <Link href={href}>
                <Pencil className="h-5 w-5" aria-hidden="true" />
                Sửa từ vựng
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(studySet.study_set_id, studySet.title)}>
              <Copy className="h-5 w-5" aria-hidden="true" />
              Nhân bản
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-700" onClick={() => onDelete(studySet.study_set_id)}>
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Xóa
            </DropdownMenuItem>
          </MoreMenu>
        </div>
      </div>
      {studySet.description ? (
        <p className="mt-1 line-clamp-2 text-slate-600">{studySet.description}</p>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-sm text-slate-600">{studySet.total_terms} từ</span>
        <span className={`ui-badge ${isPublic ? "bg-primary-light text-primary-hover" : "bg-slate-100 text-slate-700"}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {isPublic ? "Công khai" : "Riêng tư"}
        </span>
      </div>
    </div>
  );
}
