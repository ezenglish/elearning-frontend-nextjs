"use client";

import { useSyncExternalStore } from "react";
import { storage } from "@/lib/storage";

export type NotificationCategory =
  | "schedule"
  | "session_update"
  | "assignment"
  | "deadline"
  | "course_status"
  | "system";

export type AppNotification = {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  /** Optional in-app destination opened when the notification is clicked. */
  href?: string;
  /** ISO timestamp of when the event happened. */
  createdAt: string;
  read: boolean;
  /** When two events describe the same business fact, only keep one. */
  dedupeKey?: string;
};

export type AddNotificationInput = {
  category: NotificationCategory;
  title: string;
  message: string;
  href?: string;
  dedupeKey?: string;
};

type NotificationSnapshot = {
  scope: string;
  items: AppNotification[];
};

const STORAGE_PREFIX = "elearning:notifications:v1:";
const MAX_ITEMS = 50;

function computeScope(): string {
  if (typeof window === "undefined") return "guest";
  try {
    const user = storage.getUser() as
      | { user_id?: unknown; id?: unknown; email?: unknown; username?: unknown }
      | null;
    const identifier = user?.user_id ?? user?.id ?? user?.email ?? user?.username;
    if (typeof identifier === "string" && identifier.trim()) return identifier.trim();
  } catch {
    // Ignore malformed auth data and fall back to guest scope.
  }
  // Not logged in yet but has a token? Still keep a shared authenticated scope.
  try {
    if (storage.getToken()) return "authenticated";
  } catch {
    // ignore
  }
  return "guest";
}

function readItems(scope: string): AppNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${scope}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is AppNotification =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as AppNotification).id === "string" &&
          typeof (item as AppNotification).title === "string"
      )
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

function writeItems(scope: string, items: AppNotification[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${scope}`,
      JSON.stringify(items.slice(0, MAX_ITEMS))
    );
  } catch {
    // Storage can be unavailable (private mode/quota); notifications still work in memory.
  }
}

const EMPTY_SNAPSHOT: NotificationSnapshot = { scope: "guest", items: [] };

let snapshot: NotificationSnapshot = EMPTY_SNAPSHOT;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function ensureLoaded() {
  if (typeof window === "undefined") return;
  const scope = computeScope();
  if (!loaded || snapshot.scope !== scope) {
    loaded = true;
    snapshot = { scope, items: readItems(scope) };
  }
}

function setItems(items: AppNotification[]) {
  snapshot = { ...snapshot, items };
  writeItems(snapshot.scope, items);
  emit();
}

function handleExternalChange() {
  const scope = computeScope();
  loaded = true;
  snapshot = {
    scope,
    items: readItems(scope),
  };
  emit();
}

export function subscribeNotifications(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleExternalChange);
    window.addEventListener("authchange", handleExternalChange);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleExternalChange);
      window.removeEventListener("authchange", handleExternalChange);
    }
  };
}

export function getNotificationsSnapshot(): NotificationSnapshot {
  ensureLoaded();
  return snapshot;
}

export function getNotificationsServerSnapshot(): NotificationSnapshot {
  return EMPTY_SNAPSHOT;
}

/**
 * Persist a business notification in the Notification Center.
 * Identical `dedupeKey` notifications are not duplicated.
 */
export function addNotification(input: AddNotificationInput): AppNotification | null {
  ensureLoaded();
  const title = input.title.trim();
  const message = input.message.trim();
  if (!title || !message) return null;

  if (
    input.dedupeKey &&
    snapshot.items.some((item) => item.dedupeKey === input.dedupeKey)
  ) {
    return null;
  }

  const next: AppNotification = {
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    category: input.category,
    title,
    message,
    href: input.href,
    createdAt: new Date().toISOString(),
    read: false,
    dedupeKey: input.dedupeKey,
  };

  setItems([next, ...snapshot.items].slice(0, MAX_ITEMS));
  return next;
}

export function markNotificationRead(id: string) {
  ensureLoaded();
  if (!snapshot.items.some((item) => item.id === id && !item.read)) return;
  setItems(
    snapshot.items.map((item) => (item.id === id ? { ...item, read: true } : item))
  );
}

export function markAllNotificationsRead() {
  ensureLoaded();
  if (!snapshot.items.some((item) => !item.read)) return;
  setItems(snapshot.items.map((item) => ({ ...item, read: true })));
}

export function useNotifications() {
  const state = useSyncExternalStore(
    subscribeNotifications,
    getNotificationsSnapshot,
    getNotificationsServerSnapshot
  );
  const unreadCount = state.items.reduce(
    (count, item) => (item.read ? count : count + 1),
    0
  );
  return {
    notifications: state.items,
    unreadCount,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
