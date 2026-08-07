import { TestMetaResponse } from "@/types/exam-test";

interface PartNavigationProps {
  parts: TestMetaResponse["parts"];
  activePartNo: number;
  onSelectPart: (partNo: number) => void;
}

export function PartNavigation({ parts, activePartNo, onSelectPart }: PartNavigationProps) {
  return (
    <div className="bg-gray-50 border-b overflow-x-auto">
      <div className="flex space-x-2 p-2">
        {parts.map((part) => (
          <button
            key={part.part_no}
            onClick={() => onSelectPart(part.part_no)}
            className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activePartNo === part.part_no
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-gray-100 border"
            }`}
          >
            Part {part.part_no}: {part.title || `Part ${part.part_no}`} ({part.total_questions} qs)
          </button>
        ))}
      </div>
    </div>
  );
}