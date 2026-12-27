import { TestMetaResponse } from "@/types/exam-test";

interface ExamHeaderProps {
  meta: TestMetaResponse;
  mode: "exam" | "review";
}

export function ExamHeader({ meta, mode }: ExamHeaderProps) {
  return (
    <div className="bg-white border-b p-4 flex flex-col sm:flex-row items-center justify-between shadow-sm">
      <div>
        <h1 className="text-xl font-bold">{meta.title}</h1>
        <p className="text-sm text-gray-500">
          Duration: {meta.duration_minutes} minutes • Questions: {meta.total_questions}
        </p>
      </div>
      <div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${mode === 'exam' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
          {mode === "exam" ? "Exam Mode" : "Review Mode"}
        </span>
      </div>
    </div>
  );
}