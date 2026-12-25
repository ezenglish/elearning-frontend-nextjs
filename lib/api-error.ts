import { notify } from "@/lib/notify";

type ErrorData = {
  message?: unknown;
  error?: unknown;
  errors?: unknown;
  fieldErrors?: unknown;
  field_errors?: unknown;
  [key: string]: unknown;
};

type ApiLikeError = {
  response?: {
    data?: ErrorData;
    status?: number;
  };
  message?: unknown;
};

function getErrorData(error: unknown): ErrorData | null {
  if (typeof error !== "object" || error === null) return null;
  const data = (error as ApiLikeError).response?.data;
  if (typeof data === "object" && data !== null) return data;
  return null;
}

/**
 * Extract a user-facing message from an API error.
 * Keeps meaningful Vietnamese messages from the backend and falls back to the
 * caller-provided message when the response has nothing usable.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Đã xảy ra lỗi"
): string {
  const data = getErrorData(error);
  const candidates = [data?.message, data?.error, (error as ApiLikeError | null)?.message];

  // Prefer backend-provided `message` / `error`, but ignore axios/network
  // technical messages in English.
  for (const candidate of [data?.message, data?.error]) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  const technical = candidates[2];
  if (
    typeof technical === "string" &&
    technical.trim() &&
    !/^(network error|timeout of \d+ms exceeded|request failed with status code \d+)$/i.test(
      technical.trim()
    )
  ) {
    return technical.trim();
  }

  return fallback;
}

function toMessage(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = toMessage(item);
      if (message) return message;
    }
  }
  if (typeof value === "object" && value !== null) {
    const record = value as { message?: unknown; msg?: unknown };
    return toMessage(record.message ?? record.msg);
  }
  return "";
}

function normalizeFieldErrors(raw: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return result;

  for (const [field, value] of Object.entries(raw as Record<string, unknown>)) {
    const message = toMessage(value);
    if (message) result[field] = message;
  }
  return result;
}

/**
 * Extract field-level validation errors from common backend payloads:
 * `{ errors: { email: ["..."] } }`, `{ fieldErrors: { email: "..." } }`, etc.
 * Returns a map keyed by field name; empty object when none exist.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  const data = getErrorData(error);
  if (!data) return {};

  const containers = [
    data.fieldErrors,
    data.field_errors,
    data.errors,
    (data as { data?: ErrorData }).data?.errors,
    (data as { data?: ErrorData }).data?.fieldErrors,
  ];

  for (const container of containers) {
    const normalized = normalizeFieldErrors(container);
    if (Object.keys(normalized).length > 0) return normalized;
  }

  return {};
}

/** Show an API error as an error toast with the standardized message. */
export function notifyApiError(
  error: unknown,
  fallback = "Đã xảy ra lỗi. Vui lòng thử lại."
): string {
  const message = getApiErrorMessage(error, fallback);
  notify.error(message);
  return message;
}
