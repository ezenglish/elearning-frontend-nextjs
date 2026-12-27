export const FULL_TEST_DURATION = 120;
export const LISTENING_DURATION = 45;
export const READING_DURATION = 75;

export const TOEIC_PARTS = [
  { id: 1, label: "Part 1", count: 6, duration: 5, section: "LISTENING" },
  { id: 2, label: "Part 2", count: 25, duration: 8, section: "LISTENING" },
  { id: 3, label: "Part 3", count: 39, duration: 18, section: "LISTENING" },
  { id: 4, label: "Part 4", count: 30, duration: 14, section: "LISTENING" },
  { id: 5, label: "Part 5", count: 30, duration: 15, section: "READING" },
  { id: 6, label: "Part 6", count: 16, duration: 10, section: "READING" },
  { id: 7, label: "Part 7", count: 54, duration: 50, section: "READING" },
] as const;

export const partQuestionCount = (parts: number[]) =>
  TOEIC_PARTS.filter((part) => parts.includes(part.id)).reduce((sum, part) => sum + part.count, 0);

export const partDuration = (parts: number[]) =>
  TOEIC_PARTS.filter((part) => parts.includes(part.id)).reduce((sum, part) => sum + part.duration, 0);
