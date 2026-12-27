import api from "@/lib/axios";
import type {
  AssignmentPart,
  AssignmentQuestion,
  AssignmentStatus,
  AssignmentType,
  AttemptData,
  AttemptProgress,
  AttemptResult,
  CreateAssignmentRequest,
  CreateOptionRequest,
  CreatePartRequest,
  CreateQuestionGroupRequest,
  CreateQuestionRequest,
  FullAssignment,
  FullQuestion,
  QuestionContentRequest,
  QuestionGroup,
  QuestionOption,
  SavedAnswer,
  SaveAnswerRequest,
  SessionAssignment,
  SubmitResult,
  UpdateAnswerRequest,
  UpdateAssignmentRequest,
  UpdateOptionRequest,
  UpdatePartRequest,
  UpdateQuestionGroupRequest,
  UpdateQuestionRequest,
} from "@/types/assignment.type";


function normalizeStatus(value: unknown): AssignmentStatus {
  const status = typeof value === "string" ? value.toLowerCase() : "";
  if (
    status === "draft" ||
    status === "published" ||
    status === "closed" ||
    status === "archived"
  ) {
    return status;
  }
  return "draft";
}

function normalizeList<T>(
  data: unknown,
  normalize: (raw: Record<string, unknown>) => T
): T[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { data?: unknown; items?: unknown }).items)
      : [];

  if (!Array.isArray(items)) return [];
  return items.map((item) => normalize(item as Record<string, unknown>));
}

function normalizeAssignment(raw: Record<string, unknown>): SessionAssignment {
  const isPublished =
    raw.is_published === true ||
    raw.isPublished === true ||
    normalizeStatus(raw.status) === "published";

  return {
    id: String(raw.id ?? raw.assignment_id ?? raw.assignmentId ?? ""),
    session_id: String(raw.session_id ?? raw.sessionId ?? ""),
    title: String(raw.title ?? raw.name ?? "Bài tập"),
    description: String(raw.description ?? raw.content ?? ""),
    assignment_type: raw.assignment_type
      ? String(raw.assignment_type)
      : raw.assignmentType
        ? String(raw.assignmentType)
        : undefined,
    deadline: raw.deadline ? String(raw.deadline) : undefined,
    status: normalizeStatus(raw.status),
    is_published: isPublished,
    time_limit:
      raw.time_limit != null
        ? Number(raw.time_limit)
        : raw.timeLimit != null
          ? Number(raw.timeLimit)
          : undefined,
    question_count:
      raw.question_count != null
        ? Number(raw.question_count)
        : raw.questionCount != null
          ? Number(raw.questionCount)
          : undefined,
    created_at: raw.created_at ? String(raw.created_at) : undefined,
    updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
  };
}

function normalizePart(raw: Record<string, unknown>): AssignmentPart {
  return {
    id: String(raw.id ?? raw.part_id ?? raw.partId ?? ""),
    assignment_id: String(raw.assignment_id ?? raw.assignmentId ?? ""),
    title: String(raw.title ?? raw.name ?? "Part"),
    description: raw.description ? String(raw.description) : undefined,
    order_index: Number(raw.order_index ?? raw.orderIndex ?? raw.order ?? 0),
  };
}

function normalizeQuestionGroup(raw: Record<string, unknown>): QuestionGroup {
  return {
    id: String(raw.id ?? raw.group_id  ?? raw.question_group_id ?? raw.questionGroupId ?? ""),
    part_id: String(raw.part_id ?? raw.partId ?? ""),
    title: String(raw.title ?? raw.name ?? "Group"),
    instructions: String(raw.instructions ?? raw.instruction ?? ""),
    audio_url: raw.audio_url
      ? String(raw.audio_url)
      : raw.audioUrl
        ? String(raw.audioUrl)
        : undefined,
    order_index: Number(raw.order_index ?? raw.orderIndex ?? raw.order ?? 0),
  };
}

function normalizeQuestion(raw: Record<string, unknown>): AssignmentQuestion {
  return {
    id: String(raw.id ?? raw.question_id ?? raw.questionId ?? ""),
    question_group_id: String(
      raw.question_group_id ??
      raw.questionGroupId ??
      raw.group_id ??
      raw.groupId ??
      ""
    ),
    question_text: String(
      raw.question_text ??
      raw.questionText ??
      raw.text ??
      ""
    ),

    explanation: String(
      raw.explanation ??
      raw.explanation_text ??
      ""
    ),

    question_type: String(
      raw.question_type ??
      raw.questionType ??
      "single_choice"
    ),

    score: Number(raw.score ?? raw.points ?? 1),

    order_index: Number(
      raw.order_index ??
      raw.orderIndex ??
      raw.order ??
      0
    ),
  };
}

function normalizeOption(raw: Record<string, unknown>): QuestionOption {
  return {
    id: String(raw.id ?? raw.option_id ?? raw.optionId ?? ""),
    question_id: String(raw.question_id ?? raw.questionId ?? ""),
    option_label: String(raw.option_label ?? raw.optionLabel ?? raw.label ?? ""),
    option_text: String(raw.option_text ?? raw.optionText ?? raw.text ?? ""),
    is_correct: Boolean(raw.is_correct ?? raw.isCorrect ?? raw.correct ?? false),
    order_index: Number(raw.order_index ?? raw.orderIndex ?? raw.order ?? 0),
  };
}

function sortByOrderIndex<T extends { order_index: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order_index - b.order_index);
}

export const ASSIGNMENT_TYPE_OPTIONS: { value: AssignmentType; label: string }[] = [
  { value: "toeic_listening", label: "TOEIC Listening" },
  { value: "toeic_reading", label: "TOEIC Reading" },
  { value: "toeic_full", label: "TOEIC Full Test" },
  { value: "quiz", label: "Quiz tổng hợp" },
];

export const assignmentService = {
  listBySession: async (sessionId: string): Promise<SessionAssignment[]> => {
    const res = await api.get(`/sessions/${sessionId}/assignments`);
    return normalizeList(res.data, normalizeAssignment);
  },

  /** GET /assignments/:id/full — returns the full nested structure with parts/groups/questions/options */
  getFull: async (assignmentId: string): Promise<FullAssignment> => {
    const res = await api.get(`/assignments/${assignmentId}/full`);
    const raw = res.data;
    // API returns { data: {...} } or directly the object
    return ((raw as { data?: unknown })?.data ?? raw) as FullAssignment;
  },


  create: async (
    sessionId: string,
    payload: CreateAssignmentRequest
  ): Promise<SessionAssignment> => {
    const res = await api.post(`/sessions/${sessionId}/assignments`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeAssignment(data as Record<string, unknown>);
  },

  update: async (
    assignmentId: string,
    payload: UpdateAssignmentRequest
  ): Promise<SessionAssignment> => {
    const res = await api.patch(`/assignments/${assignmentId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeAssignment(data as Record<string, unknown>);
  },

  publish: async (assignmentId: string): Promise<SessionAssignment> => {
    return assignmentService.update(assignmentId, { isPublished: true });
  },

  delete: async (assignmentId: string): Promise<void> => {
    await api.delete(`/assignments/${assignmentId}`);
  },

  listParts: async (assignmentId: string): Promise<AssignmentPart[]> => {
    const res = await api.get(`/assignments/${assignmentId}/parts`);
    return sortByOrderIndex(normalizeList(res.data, normalizePart));
  },

  createPart: async (
    assignmentId: string,
    payload: CreatePartRequest
  ): Promise<AssignmentPart> => {
    const res = await api.post(`/assignments/${assignmentId}/parts`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizePart(data as Record<string, unknown>);
  },

  updatePart: async (partId: string, payload: UpdatePartRequest): Promise<AssignmentPart> => {
    const res = await api.patch(`/parts/${partId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizePart(data as Record<string, unknown>);
  },

  deletePart: async (partId: string): Promise<void> => {
    await api.delete(`/parts/${partId}`);
  },

  listQuestionGroups: async (partId: string): Promise<QuestionGroup[]> => {
    const res = await api.get(`/parts/${partId}/question-groups`);
    return sortByOrderIndex(normalizeList(res.data, normalizeQuestionGroup));
  },

  createQuestionGroup: async (
    partId: string,
    payload: CreateQuestionGroupRequest
  ): Promise<QuestionGroup> => {
    const res = await api.post(`/parts/${partId}/question-groups`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeQuestionGroup(data as Record<string, unknown>);
  },

  updateQuestionGroup: async (
    groupId: string,
    payload: UpdateQuestionGroupRequest
  ): Promise<QuestionGroup> => {
    const res = await api.patch(`/question-groups/${groupId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeQuestionGroup(data as Record<string, unknown>);
  },

  deleteQuestionGroup: async (groupId: string): Promise<void> => {
    await api.delete(`/question-groups/${groupId}`);
  },

  listQuestions: async (groupId: string): Promise<AssignmentQuestion[]> => {
    const res = await api.get(`/question-groups/${groupId}/questions`);
    return sortByOrderIndex(normalizeList(res.data, normalizeQuestion));
  },

  createQuestion: async (
    groupId: string,
    payload: CreateQuestionRequest
  ): Promise<AssignmentQuestion> => {
    const res = await api.post(`/question-groups/${groupId}/questions`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeQuestion(data as Record<string, unknown>);
  },

  updateQuestion: async (
    questionId: string,
    payload: UpdateQuestionRequest
  ): Promise<AssignmentQuestion> => {
    const res = await api.patch(`/questions/${questionId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeQuestion(data as Record<string, unknown>);
  },

  /** POST /question-groups/:id/questions/bulk: adds questions with their options at once. */
  createQuestions: async (
    groupId: string,
    questions: QuestionContentRequest[]
  ): Promise<FullQuestion[]> => {
    const res = await api.post(`/question-groups/${groupId}/questions/bulk`, { questions });
    return ((res.data as { data?: unknown })?.data ?? res.data) as FullQuestion[];
  },

  /** PUT /questions/:id/content: saves the question and its options together. */
  saveQuestionContent: async (
    questionId: string,
    payload: QuestionContentRequest
  ): Promise<FullQuestion> => {
    const res = await api.put(`/questions/${questionId}/content`, payload);
    return ((res.data as { data?: unknown })?.data ?? res.data) as FullQuestion;
  },

  deleteQuestion: async (questionId: string): Promise<void> => {
    await api.delete(`/questions/${questionId}`);
  },

  listOptions: async (questionId: string): Promise<QuestionOption[]> => {
    const res = await api.get(`/questions/${questionId}/options`);
    return sortByOrderIndex(normalizeList(res.data, normalizeOption));
  },

  createOption: async (
    questionId: string,
    payload: CreateOptionRequest
  ): Promise<QuestionOption> => {
    const res = await api.post(`/questions/${questionId}/options`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeOption(data as Record<string, unknown>);
  },

  updateOption: async (
    optionId: string,
    payload: UpdateOptionRequest
  ): Promise<QuestionOption> => {
    const res = await api.patch(`/options/${optionId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeOption(data as Record<string, unknown>);
  },

  deleteOption: async (optionId: string): Promise<void> => {
    await api.delete(`/options/${optionId}`);
  },

  /* ── Attempt (student exam-taking) ── */

  /**
   * GET /assignments/:assignmentId/my-attempt
   * Kiểm tra học viên đã có attempt chưa.
   * Trả về AttemptData nếu đã có, null nếu chưa (404).
   */
  checkMyAttempt: async (assignmentId: string): Promise<AttemptData | null> => {
    try {
      const res = await api.get(`/assignments/${assignmentId}/my-attempt`);
      const raw = ((res.data as { data?: unknown })?.data ?? res.data) as Record<string, unknown>;
      return {
        attempt_id: String(raw.attempt_id ?? raw.attemptId ?? raw.id ?? ""),
        assignment_id: String(raw.assignment_id ?? raw.assignmentId ?? ""),
        student_id: String(raw.student_id ?? raw.studentId ?? ""),
        status: String(raw.status ?? "in_progress") as AttemptData["status"],
        attempt_type: (String(raw.attempt_type ?? raw.attemptType ?? "official")) as AttemptData["attempt_type"],
        attempt_no: Number(raw.attempt_no ?? raw.attemptNo ?? 1),
        started_at: String(raw.started_at ?? raw.startedAt ?? ""),
        submitted_at: raw.submitted_at
          ? String(raw.submitted_at)
          : raw.submittedAt
            ? String(raw.submittedAt)
            : null,
      };
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) return null;
      throw err;
    }
  },

  /**
   * POST /assignments/:assignmentId/start
   * Bắt đầu bài thi, tạo attempt mới.
   */
  startAttempt: async (assignmentId: string): Promise<AttemptData> => {
    const res = await api.post(`/assignments/${assignmentId}/start`);
    const raw = ((res.data as { data?: unknown })?.data ?? res.data) as Record<string, unknown>;
    return {
      attempt_id: String(raw.attempt_id ?? raw.attemptId ?? raw.id ?? ""),
      assignment_id: String(raw.assignment_id ?? raw.assignmentId ?? ""),
      student_id: String(raw.student_id ?? raw.studentId ?? ""),
      status: String(raw.status ?? "in_progress") as AttemptData["status"],
      attempt_type: (String(raw.attempt_type ?? raw.attemptType ?? "official")) as AttemptData["attempt_type"],
      attempt_no: Number(raw.attempt_no ?? raw.attemptNo ?? 1),
      started_at: String(raw.started_at ?? raw.startedAt ?? new Date().toISOString()),
      submitted_at: raw.submitted_at
        ? String(raw.submitted_at)
        : raw.submittedAt
          ? String(raw.submittedAt)
          : null,
    };
  },

  /**
   * POST /assignments/:assignmentId/retry
   * Tạo practice attempt mới sau khi đã hoàn thành official.
   */
  retryAttempt: async (assignmentId: string): Promise<AttemptData> => {
    const res = await api.post(`/assignments/${assignmentId}/retry`);
    const raw = ((res.data as { data?: unknown })?.data ?? res.data) as Record<string, unknown>;
    return {
      attempt_id: String(raw.attempt_id ?? raw.attemptId ?? raw.id ?? ""),
      assignment_id: String(raw.assignment_id ?? raw.assignmentId ?? ""),
      student_id: String(raw.student_id ?? raw.studentId ?? ""),
      status: String(raw.status ?? "in_progress") as AttemptData["status"],
      attempt_type: (String(raw.attempt_type ?? raw.attemptType ?? "practice")) as AttemptData["attempt_type"],
      attempt_no: Number(raw.attempt_no ?? raw.attemptNo ?? 2),
      started_at: String(raw.started_at ?? raw.startedAt ?? new Date().toISOString()),
      submitted_at: null,
    };
  },

  /**
   * GET /assignments/:assignmentId/history
   * Lấy lịch sử tất cả các lần làm bài (official + practices).
   */
  getHistory: async (assignmentId: string): Promise<import("@/types/assignment.type").AssignmentHistory> => {
    const res = await api.get(`/assignments/${assignmentId}/history`);
    const wrapper = res.data as Record<string, unknown>;
    const raw = ((wrapper.data as Record<string, unknown>) ?? wrapper) as Record<string, unknown>;

    function parseRecord(item: Record<string, unknown>): import("@/types/assignment.type").AttemptRecord {
      return {
        attempt_id: String(item.attempt_id ?? item.attemptId ?? item.id ?? ""),
        attempt_type: (String(item.attempt_type ?? item.attemptType ?? "official")) as import("@/types/assignment.type").AttemptType,
        attempt_no: Number(item.attempt_no ?? item.attemptNo ?? 1),
        status: String(item.status ?? "submitted") as import("@/types/assignment.type").AttemptStatus,
        score: item.score != null ? Number(item.score) : null,
        total_correct: item.total_correct != null ? Number(item.total_correct) : item.correct != null ? Number(item.correct) : null,
        total_questions: item.total_questions != null ? Number(item.total_questions) : item.total != null ? Number(item.total) : null,
        started_at: String(item.started_at ?? item.startedAt ?? ""),
        submitted_at: item.submitted_at ? String(item.submitted_at) : item.submittedAt ? String(item.submittedAt) : null,
      };
    }

    // Handle both { official, practices } and flat array formats
    if (Array.isArray(raw)) {
      const all = raw.map((item) => parseRecord(item as Record<string, unknown>));
      const official = all.find((r) => r.attempt_type === "official") ?? null;
      const practices = all.filter((r) => r.attempt_type === "practice");
      return { official, practices };
    }

    const officialRaw = raw.official as Record<string, unknown> | null | undefined;
    const practicesRaw = Array.isArray(raw.practices) ? raw.practices as Record<string, unknown>[] : [];

    return {
      official: officialRaw ? parseRecord(officialRaw) : null,
      practices: practicesRaw.map(parseRecord),
    };
  },

  /**
   * GET /attempts/:attemptId/answers
   * Lấy danh sách đáp án đã lưu (dùng khi F5 hoặc làm tiếp).
   */
  getAnswers: async (attemptId: string): Promise<SavedAnswer[]> => {
    const res = await api.get(`/attempts/${attemptId}/answers`);
    const raw = res.data;
    const items = Array.isArray(raw)
      ? raw
      : Array.isArray((raw as { data?: unknown })?.data)
        ? (raw as { data: unknown[] }).data
        : [];
    return items.map((item: Record<string, unknown>) => ({
      questionId: String(
        item.questionId ??
        item.question_id ??
        item.question ??
        ""
      ),
      selectedOptionId: String(
        item.selectedOptionId ??
        item.selected_option_id ??
        item.optionId ??
        item.option_id ??
        ""
      ),
    }));
  },

  /**
   * POST /attempts/:attemptId/answers
   * Lưu đáp án lần đầu cho một câu hỏi.
   */
  saveAnswer: async (attemptId: string, payload: SaveAnswerRequest): Promise<void> => {
    await api.post(`/attempts/${attemptId}/answers`, payload);
  },

  /**
   * PATCH /attempts/:attemptId/answers/:questionId
   * Đổi đáp án đã lưu trước đó.
   */
  updateAnswer: async (
    attemptId: string,
    questionId: string,
    payload: UpdateAnswerRequest
  ): Promise<void> => {
    await api.patch(`/attempts/${attemptId}/answers/${questionId}`, payload);
  },

  /**
   * GET /attempts/:attemptId/progress
   * Lấy số câu đã làm / tổng số câu.
   */
  getProgress: async (attemptId: string): Promise<AttemptProgress> => {
    const res = await api.get(`/attempts/${attemptId}/progress`);
    const raw = (res.data as { data?: unknown })?.data ?? res.data;
    return raw as AttemptProgress;
  },

  /**
   * POST /attempts/:attemptId/submit
   * Nộp bài. Backend tính điểm và cập nhật trạng thái.
   */
  submitAttempt: async (attemptId: string): Promise<SubmitResult> => {
    const res = await api.post(`/attempts/${attemptId}/submit`);
    // API trả về: { message: "Submit successfully", result: { score, total_correct, total_questions, ... } }
    const wrapper = res.data as Record<string, unknown>;
    const raw = (
      (wrapper.data as Record<string, unknown>) ??
      (wrapper.result as Record<string, unknown>) ??
      wrapper
    ) as Record<string, unknown>;
    return {
      score: Number(raw.score ?? 0),
      correct: Number(
        raw.correct ??
        raw.total_correct ??
        raw.correct_count ??
        raw.correctCount ??
        raw.correct_answers ??
        0
      ),
      total: Number(
        raw.total ??
        raw.total_questions ??
        raw.totalQuestions ??
        raw.total_count ??
        0
      ),
      startedAt: raw.started_at ? String(raw.started_at) : raw.startedAt ? String(raw.startedAt) : undefined,
      submittedAt: raw.submitted_at ? String(raw.submitted_at) : raw.submittedAt ? String(raw.submittedAt) : undefined,
    };
  },

  /**
   * GET /attempts/:attemptId/result
   * Xem kết quả sau khi đã nộp bài.
   */
  getResult: async (attemptId: string): Promise<AttemptResult> => {
    const res = await api.get(`/attempts/${attemptId}/result`);
    // Thử unwrap result key (tương tự submitAttempt)
    const wrapper = res.data as Record<string, unknown>;
    const raw = (
      (wrapper.data as Record<string, unknown>) ??
      (wrapper.result as Record<string, unknown>) ??
      wrapper
    ) as Record<string, unknown>;
    const correct = Number(
      raw.correct ??
      raw.total_correct ??
      raw.correct_count ??
      raw.correctCount ??
      raw.correct_answers ??
      0
    );
    const wrong = Number(
      raw.wrong ??
      raw.wrong_count ??
      raw.wrongCount ??
      raw.incorrect_count ??
      0
    );
    const total = Number(
      raw.total ??
      raw.total_questions ??
      raw.totalQuestions ??
      raw.total_count ??
      correct + wrong
    );
    return {
      score: Number(raw.score ?? 0),
      correct,
      wrong: wrong || (total - correct),
      submittedAt: String(
        raw.submittedAt ??
        raw.submitted_at ??
        raw.submittedAt ??
        ""
      ),
    };
  },
};

