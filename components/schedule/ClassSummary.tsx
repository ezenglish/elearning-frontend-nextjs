import type { TeacherClassSchedule } from "@/src/mock/schedule";
import { CLASS_COLOR_STYLES } from "@/src/mock/schedule";

type ClassSummaryProps = {
  classData: TeacherClassSchedule;
};

export default function ClassSummary({ classData }: ClassSummaryProps) {
  const colorStyle = CLASS_COLOR_STYLES[classData.color];

  return (
    <div className="soft-card rounded-2xl border border-slate-200 p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${colorStyle.bg} ${colorStyle.border}`}
          >
            <span className={`h-3 w-3 rounded-full ${colorStyle.dot}`} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{classData.className}</h2>
            <p className="mt-1 text-sm text-slate-500">{classData.course}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span>
                <span className="text-slate-400">Giáo viên:</span>{" "}
                <span className="font-medium text-slate-900">{classData.teacher}</span>
              </span>
              <span>
                <span className="text-slate-400">Học viên:</span>{" "}
                <span className="font-medium text-slate-900">{classData.studentCount}</span>
              </span>
              <span>
                <span className="text-slate-400">Buổi hiện tại:</span>{" "}
                <span className="font-medium text-slate-900">
                  Buổi {classData.currentLesson}/{classData.totalLessons}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="w-full lg:max-w-xs">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600">Tiến độ khóa học</span>
            <span className="font-bold text-blue-600">{classData.progress}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${classData.progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
