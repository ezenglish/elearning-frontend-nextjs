"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableAttributes,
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
import {
  STATUS_LABELS,
  STATUS_STYLES,
  formatDate,
  formatTimeRange,
  getSessionLabel,
} from "@/components/teacher/session-display";
import type { CourseSession } from "@/src/types/session.type";

type SortableSessionListProps = {
  courseId: string;
  sessions: CourseSession[];
  sortable?: boolean;
  isSaving?: boolean;
  onManageMaterials: (session: CourseSession) => void;
  onManageAssignments: (session: CourseSession) => void;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
  onReorder: (sessions: CourseSession[]) => void;
};

type SessionCardProps = {
  session: CourseSession;
  courseId: string;
  sortable?: boolean;
  dragHandleProps?: {
    attributes: DraggableAttributes;
    listeners: ReturnType<typeof useSortable>["listeners"];
  };
  onManageMaterials: (session: CourseSession) => void;
  onManageAssignments: (session: CourseSession) => void;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
};

function SessionCard({
  session,
  courseId,
  sortable = false,
  dragHandleProps,
  onManageMaterials,
  onManageAssignments,
  onDeleted,
  onEdited,
}: SessionCardProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-1 gap-3">
        {sortable && dragHandleProps ? (
          <button
            type="button"
            className="mt-1 flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-500 transition hover:border-blue-500 hover:text-blue-600 active:cursor-grabbing"
            aria-label="Kéo để sắp xếp"
            {...dragHandleProps.attributes}
            {...dragHandleProps.listeners}
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path d="M7 4a1 1 0 110 2 1 1 0 010-2zm6 0a1 1 0 110 2 1 1 0 010-2zM7 9a1 1 0 110 2 1 1 0 010-2zm6 0a1 1 0 110 2 1 1 0 010-2zM7 14a1 1 0 110 2 1 1 0 010-2zm6 0a1 1 0 110 2 1 1 0 010-2z" />
            </svg>
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            {getSessionLabel(session)}
          </h3>
          <p className="mt-2 text-sm text-slate-600">Thứ tự: {session.session_number}</p>
          <p className="mt-1 text-sm text-slate-600">📄 {session.materials_count} tài liệu</p>
          {session.content ? (
            <p className="mt-2 line-clamp-2 text-sm text-slate-500">{session.content}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
            <span>{formatDate(session.scheduled_date)}</span>
            <span>{formatTimeRange(session.start_time, session.end_time)}</span>
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[session.status]}`}
            >
              {STATUS_LABELS[session.status]}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onManageMaterials(session)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Quản lý tài liệu
        </button>
        <SessionActions
          session={session}
          courseId={courseId}
          onDeleted={onDeleted}
          onEdited={onEdited}
          onManageAssignments={() => onManageAssignments(session)}
          compact
        />
      </div>
    </div>
  );
}

function SortableSessionItem({
  session,
  courseId,
  sortable,
  onManageMaterials,
  onManageAssignments,
  onDeleted,
  onEdited,
}: {
  session: CourseSession;
  courseId: string;
  sortable: boolean;
  onManageMaterials: (session: CourseSession) => void;
  onManageAssignments: (session: CourseSession) => void;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: session.id,
    disabled: !sortable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`soft-card rounded-2xl border p-5 sm:p-6 ${
        isDragging
          ? "z-10 border-blue-400 bg-blue-50/40 shadow-lg"
          : "border-slate-200 bg-white"
      }`}
    >
      <SessionCard
        session={session}
        courseId={courseId}
        sortable={sortable}
        dragHandleProps={{ attributes, listeners }}
        onManageMaterials={onManageMaterials}
        onManageAssignments={onManageAssignments}
        onDeleted={onDeleted}
        onEdited={onEdited}
      />
    </div>
  );
}

function StaticSessionItem({
  session,
  courseId,
  onManageMaterials,
  onManageAssignments,
  onDeleted,
  onEdited,
}: {
  session: CourseSession;
  courseId: string;
  onManageMaterials: (session: CourseSession) => void;
  onManageAssignments: (session: CourseSession) => void;
  onDeleted: () => void;
  onEdited: (updated: CourseSession) => void;
}) {
  return (
    <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
      <SessionCard
        session={session}
        courseId={courseId}
        onManageMaterials={onManageMaterials}
        onManageAssignments={onManageAssignments}
        onDeleted={onDeleted}
        onEdited={onEdited}
      />
    </div>
  );
}

export default function SortableSessionList({
  courseId,
  sessions,
  sortable = true,
  isSaving = false,
  onManageMaterials,
  onManageAssignments,
  onDeleted,
  onEdited,
  onReorder,
}: SortableSessionListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sessions.findIndex((session) => session.id === active.id);
    const newIndex = sessions.findIndex((session) => session.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onReorder(arrayMove(sessions, oldIndex, newIndex));
  };

  if (!sortable) {
    return (
      <div className="space-y-4">
        {sessions.map((session) => (
          <StaticSessionItem
            key={session.id}
            session={session}
            courseId={courseId}
            onManageMaterials={onManageMaterials}
            onManageAssignments={onManageAssignments}
            onDeleted={onDeleted}
            onEdited={onEdited}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <span>Kéo thả biểu tượng ⋮⋮ để sắp xếp thứ tự buổi học</span>
        {isSaving ? <span className="font-medium text-blue-600">Đang lưu...</span> : null}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sessions.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {sessions.map((session) => (
              <SortableSessionItem
                key={session.id}
                session={session}
                courseId={courseId}
                sortable={sortable}
                onManageMaterials={onManageMaterials}
                onManageAssignments={onManageAssignments}
                onDeleted={onDeleted}
                onEdited={onEdited}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
