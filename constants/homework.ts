export type HomeworkOption = {
  key: string;   // option_id (UUID) – used for answer comparison/saving
  label: string; // display label: A, B, C, D …
  text: string;
};

export type HomeworkQuestionData = {
  id: number;
  text: string;
  options: HomeworkOption[];
  correctAnswer: string;
  explanation: string;
};

export type HomeworkMeta = {
  id: string;
  title: string;
  lesson: string;
  deadline: string;
  timeLimitMinutes: number;
  totalQuestions: number;
};

export const HOMEWORK_META: Record<string, HomeworkMeta> = {
  "hw-12-1": {
    id: "hw-12-1",
    title: "Part 5 - Relative Clause Quiz",
    lesson: "Buổi 12 • Part 5 - Relative Clause",
    deadline: "26/06/2026 • 23:59",
    timeLimitMinutes: 45,
    totalQuestions: 6,
  },
};

export const HOMEWORK_QUESTIONS: Record<string, HomeworkQuestionData[]> = {
  "hw-12-1": [
    {
      id: 1,
      text: "Choose the correct answer.\n\nThe meeting _____ tomorrow.",
      options: [
        { key: "A", label: "A", text: "is" },
        { key: "B", label: "B", text: "are" },
        { key: "C", label: "C", text: "was" },
        { key: "D", label: "D", text: "be" },
      ],
      correctAnswer: "A",
      explanation:
        '"is" is correct because the subject "meeting" is singular and the sentence refers to a future event with "tomorrow".',
    },
    {
      id: 2,
      text: "Choose the correct answer.\n\nThe employee _____ submitted the report will receive a bonus.",
      options: [
        { key: "A", label: "A", text: "who" },
        { key: "B", label: "B", text: "which" },
        { key: "C", label: "C", text: "whose" },
        { key: "D", label: "D", text: "whom" },
      ],
      correctAnswer: "A",
      explanation:
        '"who" is used for people as the subject of the relative clause.',
    },
    {
      id: 3,
      text: "Choose the correct answer.\n\nThe documents _____ on the desk belong to the manager.",
      options: [
        { key: "A", label: "A", text: "lying" },
        { key: "B", label: "B", text: "lie" },
        { key: "C", label: "C", text: "lied" },
        { key: "D", label: "D", text: "lies" },
      ],
      correctAnswer: "A",
      explanation:
        '"lying" is the present participle modifying "documents" in a reduced relative clause.',
    },
    {
      id: 4,
      text: "Choose the correct answer.\n\nThis is the office _____ I used to work.",
      options: [
        { key: "A", label: "A", text: "where" },
        { key: "B", label: "B", text: "which" },
        { key: "C", label: "C", text: "who" },
        { key: "D", label: "D", text: "what" },
      ],
      correctAnswer: "A",
      explanation: '"where" refers to a place (office).',
    },
    {
      id: 5,
      text: "Choose the correct answer.\n\nThe project, _____ was delayed last month, is now on schedule.",
      options: [
        { key: "A", label: "A", text: "which" },
        { key: "B", label: "B", text: "who" },
        { key: "C", label: "C", text: "whose" },
        { key: "D", label: "D", text: "whom" },
      ],
      correctAnswer: "A",
      explanation:
        'Non-defining relative clause for things uses "which" with commas.',
    },
    {
      id: 6,
      text: "Choose the correct answer.\n\nThe candidate _____ experience impressed the panel was hired immediately.",
      options: [
        { key: "A", label: "A", text: "whose" },
        { key: "B", label: "B", text: "who" },
        { key: "C", label: "C", text: "which" },
        { key: "D", label: "D", text: "whom" },
      ],
      correctAnswer: "A",
      explanation:
        '"whose" shows possession (the candidate\'s experience).',
    },
  ],
};

export const DEFAULT_BUILDER_QUESTION: HomeworkQuestionData = {
  id: 1,
  text: "The meeting _____ tomorrow.",
  options: [
    { key: "A", label: "A", text: "is" },
    { key: "B", label: "B", text: "are" },
    { key: "C", label: "C", text: "was" },
    { key: "D", label: "D", text: "be" },
  ],
  correctAnswer: "A",
  explanation: '"is" is correct because the subject is singular.',
};

