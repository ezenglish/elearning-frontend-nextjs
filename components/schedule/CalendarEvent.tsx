"use client";

import type { CalendarOverviewEvent } from "@/src/mock/schedule";
import { CLASS_COLOR_STYLES } from "@/src/mock/schedule";

type CalendarEventProps = {
  event: CalendarOverviewEvent;
  onClick: (classId: string) => void;
};

import Link from "next/link";

export default function CalendarEvent({ event, onClick }: CalendarEventProps) {
  const colorStyle = CLASS_COLOR_STYLES[event.color];

  // Check if class is about to start (within 10 mins) or already started
  const isJoinable = () => {
    if (!event.date || !event.startTime || !event.meetingUrl) return false;
    
    const now = new Date();
    const eventDateStr = `${event.date}T${event.startTime}:00`;
    const eventDate = new Date(eventDateStr);
    
    // allow joining 10 minutes before
    const tenMinsBefore = new Date(eventDate.getTime() - 10 * 60000);
    
    return now >= tenMinsBefore && event.status !== 'COMPLETED' && event.status !== 'CANCELLED';
  };

  const canJoin = isJoinable();

  return (
    <div
      className={`group relative flex w-full flex-col gap-1 rounded-xl border px-2.5 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${colorStyle.bg} ${colorStyle.border} ${colorStyle.text}`}
      title={`Khóa học: ${event.course}\nLớp: ${event.className}\n${event.lessonNumber !== undefined ? `Buổi: ${event.lessonNumber}\n` : ''}Thời gian: ${event.startTime} ${event.endTime ? `- ${event.endTime}` : ''}\nHọc viên: ${event.studentCount || 0}\n${event.teacher ? `Giảng viên: ${event.teacher}\n` : ''}Trạng thái: ${event.status || 'Đã lên lịch'}`}
    >
      <div 
        className="cursor-pointer"
        onClick={() => onClick(event.classId)}
      >
        <p className="text-xs font-bold">
          {event.startTime} {event.endTime ? `- ${event.endTime}` : ''}
        </p>
        <p className="mt-0.5 truncate text-xs font-semibold">{event.className}</p>
        <p className="mt-0.5 truncate text-[10px] font-medium">
          {event.lessonNumber !== undefined && `Buổi ${event.lessonNumber}`} 
          {event.studentCount !== undefined && ` • ${event.studentCount} HV`}
        </p>
        {event.teacher && (
          <p className="mt-0.5 truncate text-[10px] font-medium opacity-75">
            {event.teacher}
          </p>
        )}
        <p className="mt-0.5 truncate text-[10px] opacity-70">{event.course}</p>
        {event.status && (
          <p className="mt-1 inline-flex items-center rounded-sm bg-white/50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider">
            {event.status}
          </p>
        )}
      </div>

      {canJoin && event.meetingUrl && (
        <Link 
          href={event.meetingUrl.startsWith('http') ? event.meetingUrl : `https://${event.meetingUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
          onClick={(e) => e.stopPropagation()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2" ry="2"/></svg>
          <span>Vào lớp</span>
        </Link>
      )}
    </div>
  );
}
