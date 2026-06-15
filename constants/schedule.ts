export type LessonStatus = "completed" | "pending" | "late";
export type HomeworkSubmitStatus = "submitted" | "pending" | "late" | "none";
export type ScheduleFilter = "all" | "not_studied" | "studied" | "has_homework";

export type ScheduleLesson = {
  id: string;
  stt: number;
  session: string;
  date: string;
  time: string;
  content: string;
  homeworkCount: number;
  homeworkStatus: HomeworkSubmitStatus;
  homeworkScore?: string;
  deadline: string;
  material: string;
  vocabulary: string;
  lessonStatus: LessonStatus;
  teacher: string;
  objectives: string[];
  materials: string[];
  homework: { title: string; id: string }[];
  recording?: string;
  notes?: string;
};

export const SCHEDULE_LESSONS: ScheduleLesson[] = [
  {
    id: "l-12",
    stt: 12,
    session: "Buổi 12",
    date: "25/06/2026",
    time: "19:00 - 21:00",
    content: "Part 5 - Relative Clause",
    homeworkCount: 2,
    homeworkStatus: "submitted",
    homeworkScore: "9.5",
    deadline: "26/06",
    material: "PDF",
    vocabulary: "120 từ",
    lessonStatus: "completed",
    teacher: "Cô Lan Anh",
    objectives: [
      "Nắm cấu trúc mệnh đề quan hệ",
      "Phân biệt who / which / that",
      "Luyện 20 câu Part 5 thực chiến",
    ],
    materials: ["Slide Part 5", "Bài tập Relative Clause", "Audio luyện nghe"],
    homework: [
      { title: "Part 5 - Relative Clause Quiz", id: "hw-12-1" },
      { title: "Vocabulary Review", id: "hw-12-2" },
    ],
    recording: "https://example.com/recording/12",
    notes: "Ôn lại mạo từ trước mệnh đề quan hệ.",
  },
  {
    id: "l-11",
    stt: 11,
    session: "Buổi 11",
    date: "22/06/2026",
    time: "19:00 - 21:00",
    content: "Part 6 - Text Completion",
    homeworkCount: 1,
    homeworkStatus: "pending",
    deadline: "24/06",
    material: "PDF",
    vocabulary: "85 từ",
    lessonStatus: "pending",
    teacher: "Cô Lan Anh",
    objectives: ["Đọc hiểu đoạn văn ngắn", "Chọn từ phù hợp ngữ cảnh"],
    materials: ["Slide Part 6", "Worksheet"],
    homework: [{ title: "Part 6 Practice", id: "hw-11-1" }],
  },
  {
    id: "l-10",
    stt: 10,
    session: "Buổi 10",
    date: "18/06/2026",
    time: "19:00 - 21:00",
    content: "Part 7 - Reading Comprehension",
    homeworkCount: 2,
    homeworkStatus: "late",
    homeworkScore: "7.0",
    deadline: "20/06",
    material: "PDF",
    vocabulary: "95 từ",
    lessonStatus: "completed",
    teacher: "Thầy Minh",
    objectives: ["Skimming & scanning", "Trả lời câu hỏi suy luận"],
    materials: ["Reading Pack", "Mock Part 7"],
    homework: [
      { title: "Part 7 Mock Test", id: "hw-10-1" },
      { title: "Speed Reading Drill", id: "hw-10-2" },
    ],
    recording: "https://example.com/recording/10",
  },
  {
    id: "l-9",
    stt: 9,
    session: "Buổi 9",
    date: "15/06/2026",
    time: "19:00 - 21:00",
    content: "Part 4 - Short Talks",
    homeworkCount: 0,
    homeworkStatus: "none",
    deadline: "—",
    material: "Audio",
    vocabulary: "60 từ",
    lessonStatus: "completed",
    teacher: "Thầy Minh",
    objectives: ["Nghe hiểu thông báo ngắn", "Ghi chú keyword"],
    materials: ["Audio Pack Part 4"],
    homework: [],
    recording: "https://example.com/recording/9",
  },
  {
    id: "l-8",
    stt: 8,
    session: "Buổi 8",
    date: "11/06/2026",
    time: "19:00 - 21:00",
    content: "Part 3 - Conversations",
    homeworkCount: 1,
    homeworkStatus: "submitted",
    homeworkScore: "8.5",
    deadline: "13/06",
    material: "PDF",
    vocabulary: "70 từ",
    lessonStatus: "completed",
    teacher: "Cô Lan Anh",
    objectives: ["Nghe hội thoại 2-3 người", "Dự đoán câu hỏi"],
    materials: ["Slide Part 3"],
    homework: [{ title: "Part 3 Listening", id: "hw-8-1" }],
  },
];
