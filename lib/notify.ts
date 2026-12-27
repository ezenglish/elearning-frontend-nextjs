export type ToastType = "success" | "error" | "warning" | "info";

export type ToastItem = {
  id: string;
  type: ToastType;
  message: string;
  /** Auto-dismiss duration in milliseconds. */
  duration: number;
  /** Bumped when the same toast is triggered again so the timer restarts. */
  version: number;
};

export type NotifyOptions = {
  duration?: number;
};

export const TOAST_AUTO_DISMISS_MS = 3000;
const MAX_VISIBLE_TOASTS = 5;

let toasts: ToastItem[] = [];
let counter = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function pushToast(type: ToastType, message: string, options?: NotifyOptions) {
  const text = typeof message === "string" ? message.trim() : "";
  if (!text) return;

  const duration = options?.duration ?? TOAST_AUTO_DISMISS_MS;

  // Dedupe: if an identical toast (same type + message) is already visible,
  // refresh its timer instead of stacking a copy.
  const duplicate = toasts.find(
    (toast) => toast.type === type && toast.message === text
  );
  if (duplicate) {
    toasts = toasts.map((toast) =>
      toast.id === duplicate.id
        ? { ...toast, duration, version: toast.version + 1 }
        : toast
    );
    emit();
    return;
  }

  counter += 1;
  const next: ToastItem = {
    id: `toast-${Date.now()}-${counter}`,
    type,
    message: text,
    duration,
    version: 0,
  };
  toasts = [...toasts, next].slice(-MAX_VISIBLE_TOASTS);
  emit();
}

export function dismissToast(id: string) {
  const next = toasts.filter((toast) => toast.id !== id);
  if (next.length === toasts.length) return;
  toasts = next;
  emit();
}

export function dismissAllToasts() {
  if (toasts.length === 0) return;
  toasts = [];
  emit();
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const EMPTY_TOASTS: ToastItem[] = [];

export function getToastsSnapshot(): ToastItem[] {
  return toasts;
}

export function getToastsServerSnapshot(): ToastItem[] {
  return EMPTY_TOASTS;
}

/**
 * Shared notification helper.
 *
 * Use `notify.success/error/warning/info` for transient feedback about
 * user-initiated actions (CRUD results, API action failures). Load / data
 * errors and validation errors should stay inline in the page or under the
 * corresponding field instead.
 */
export const notify = {
  success: (message: string, options?: NotifyOptions) =>
    pushToast("success", message, options),
  error: (message: string, options?: NotifyOptions) =>
    pushToast("error", message, options),
  warning: (message: string, options?: NotifyOptions) =>
    pushToast("warning", message, options),
  info: (message: string, options?: NotifyOptions) =>
    pushToast("info", message, options),
  dismiss: dismissToast,
  dismissAll: dismissAllToasts,
};
