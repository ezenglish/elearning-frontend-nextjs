"use client";

import Link from "next/link";
import { statusLabel } from "@/components/dashboard/StatusBadge";
import { Video } from "lucide-react";
import type { CalendarOverviewEvent } from "@/mock/schedule";

type CalendarEventProps = {
  event: CalendarOverviewEvent;
  onClick: (classId: string) => void;
};

const TONES: Record<string, string> = {
  completed: "bg-emerald-100",
  cancelled: "bg-red-100",
  in_progress: "bg-amber-100",
};

export default function CalendarEvent({ event, onClick }: CalendarEventProps) {
  const tone = TONES[(event.status ?? "").toLowerCase()] ?? "bg-blue-100";

  // Check if class is about to start (within 10 mins) or already started
  const isJoinable = () => {
    if (!event.date || !event.startTime || !event.meetingUrl) return false;
    
    const now = new Date();
    const eventDateStr = `${event.date}T${event.startTime}:00`;
    const eventDate = new Date(eventDateStr);
    
    // allow joining 10 minutes before
    const tenMinsBefore = new Date(eventDate.getTime() - 10 * 60000);
    
    return now >= tenMinsBefore && !["completed", "cancelled"].includes((event.status ?? "").toLowerCase());
  };

  const canJoin = isJoinable();
  // The pages pass either a session number or a lesson title here.
  const lessonText =
    typeof event.lessonNumber === "number" ? `Buổi ${event.lessonNumber}` : (event.lessonNumber ?? "");

  return (
    <div className={`flex w-full flex-col rounded-lg text-left text-slate-900 ${tone}`}>
      <button
        type="button"
        className="focus-ring w-full rounded-lg px-2.5 py-2 text-left hover:brightness-95"
        onClick={() => onClick(event.classId)}
        title={[
          `Khóa học: ${event.course}`,
          `Lớp: ${event.className}`,
          lessonText,
          `Thời gian: ${event.startTime}${event.endTime ? ` - ${event.endTime}` : ""}`,
          event.studentCount ? `Học viên: ${event.studentCount}` : "",
          event.teacher ? `Giảng viên: ${event.teacher}` : "",
          `Trạng thái: ${statusLabel(event.status || "scheduled")}`,
        ]
          .filter(Boolean)
          .join("\n")}
      >
        <span className="block break-words text-sm font-semibold md:text-xs">
          <span className="tabular-nums">{event.startTime}</span> {event.className}
        </span>
        {lessonText || event.studentCount ? (
          <span className="mt-0.5 block text-xs md:line-clamp-1">
            {[lessonText, event.studentCount ? `${event.studentCount} học viên` : ""].filter(Boolean).join(", ")}
          </span>
        ) : null}
        <span className="mt-0.5 block text-xs md:sr-only">{statusLabel(event.status || "scheduled")}</span>
      </button>

      {canJoin && event.meetingUrl && (
        <Link 
          href={event.meetingUrl.startsWith('http') ? event.meetingUrl : `https://${event.meetingUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ui-btn ui-btn-primary ui-btn-sm m-1.5 mt-0"
          onClick={(e) => e.stopPropagation()}
        >
          <Video className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Vào lớp</span>
        </Link>
      )}
    </div>
  );
}
