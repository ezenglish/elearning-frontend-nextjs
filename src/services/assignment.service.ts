import api from "@/src/lib/axios";
import type {
  AssignmentPart,
  AssignmentQuestion,
  AssignmentStatus,
  AssignmentType,
  CreateAssignmentRequest,
  CreateOptionRequest,
  CreatePartRequest,
  CreateQuestionGroupRequest,
  CreateQuestionRequest,
  FullAssignment,
  QuestionGroup,
  QuestionOption,
  SessionAssignment,
  UpdateAssignmentRequest,
  UpdateOptionRequest,
  UpdatePartRequest,
  UpdateQuestionGroupRequest,
  UpdateQuestionRequest,
} from "@/src/types/assignment.type";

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
};
