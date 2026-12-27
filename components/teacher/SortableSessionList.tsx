"use client";

import Link from "next/link";
import { ClipboardList, FolderOpen, GripVertical } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import SessionActions from "@/components/teacher/SessionActions";
import type { CourseSession } from "@/types/session.type";

type RowProps = {
  courseId: string;
  session: CourseSession;
  sortable: boolean;
  onManageMaterials: (session: CourseSession) => void;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
};

function SessionRow({ courseId, session, sortable, onManageMaterials, onDeleted, onEdited }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: session.id,
    disabled: !sortable,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex flex-col gap-3 bg-white px-4 py-4 sm:px-6 lg:flex-row lg:items-center ${
        isDragging ? "relative z-10 rounded-xl ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {sortable ? (
          <button
            type="button"
            aria-label={`Đổi vị trí ${session.title}`}
            className="focus-ring -ml-2 shrink-0 cursor-grab touch-none rounded-lg p-2 text-slate-500 active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary-hover">
          {session.session_number}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-bold text-slate-900">{session.title}</h3>
          <p className="text-sm text-slate-600">
            {session.materials_count} tài liệu, {session.homework_count} bài tập
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => onManageMaterials(session)}
          className="ui-btn ui-btn-outline ui-btn-sm flex-1 lg:flex-none"
        >
          <FolderOpen className="h-[18px] w-[18px]" aria-hidden="true" />
          Tài liệu
        </button>
        <Link
          href={`/dashboard/teacher/courses/${courseId}/sessions/${session.id}/assignments`}
          className="ui-btn ui-btn-outline ui-btn-sm flex-1 lg:flex-none"
        >
          <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
          Bài tập
        </Link>
        <SessionActions session={session} onDeleted={onDeleted} onEdited={onEdited} />
      </div>
    </li>
  );
}

export default function SortableSessionList({
  sessions,
  onReorder,
  ...row
}: Omit<RowProps, "session"> & {
  sessions: CourseSession[];
  onReorder: (sessions: CourseSession[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = sessions.findIndex((session) => session.id === active.id);
    const to = sessions.findIndex((session) => session.id === over.id);
    if (from !== -1 && to !== -1) onReorder(arrayMove(sessions, from, to));
  };

  return (
    <DndContext id="course-sessions" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sessions.map((session) => session.id)} strategy={verticalListSortingStrategy}>
        <ul className="soft-card divide-y divide-border overflow-hidden">
          {sessions.map((session) => (
            <SessionRow key={session.id} session={session} {...row} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
