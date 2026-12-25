"use client";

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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group relative">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <Link href={`/dashboard/teacher/study-sets/${studySet.study_set_id}`}>
              <h3 className="font-semibold text-lg text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                {studySet.title}
              </h3>
            </Link>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 mt-1">
              {studySet.total_terms} terms
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Mở thao tác study set"
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-36 overflow-hidden p-0">
              <div className="py-1">
                <DropdownMenuItem asChild className={itemClass}>
                  <Link href={`/dashboard/teacher/study-sets/${studySet.study_set_id}`}>
                    Edit terms
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={itemClass}
                  onClick={() =>
                    onDuplicate(studySet.study_set_id, studySet.title)
                  }
                >
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="w-full rounded-md px-4 py-2 text-sm text-red-600 hover:bg-red-50 focus:bg-red-50"
                  onClick={() => onDelete(studySet.study_set_id)}
                >
                  Delete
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
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
                Public
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                Private
              </>
            )}
          </div>
          <span className="text-xs text-slate-400">
            {studySet.created_at || "Just now"}
          </span>
        </div>
      </div>
    </div>
  );
}
