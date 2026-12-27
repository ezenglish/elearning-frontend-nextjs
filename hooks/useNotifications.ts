import { useCallback, useEffect, useState } from "react";
import { notificationService, type AppNotification } from "@/services/notification.service";

const PAGE_SIZE = 20;
const POLL_MS = 60_000;

/** The signed-in user's notifications, refreshed every minute while the tab is visible. */
export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (page: number) => {
    try {
      const { data, meta } = await notificationService.list(page, PAGE_SIZE);
      // New notifications shift the pages, so merge by id instead of appending.
      setItems((prev) =>
        [...new Map([...prev, ...data].map((item) => [item.id, item])).values()].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        )
      );
      setTotal(meta.total);
      setUnreadCount(meta.unread);
      setStatus("ready");
    } catch {
      setStatus((prev) => (prev === "ready" ? prev : "error"));
    }
  }, []);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void load(1);
    };
    refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const markRead = async (id: string) => {
    if (items.find((item) => item.id === id)?.read !== false) return;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
    // On failure the next refresh shows the real state again.
    await notificationService.markRead(id).catch(() => load(1));
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setItems((prev) => prev.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch {
      await load(1);
    }
  };

  return {
    items,
    unreadCount,
    status,
    hasMore: items.length < total,
    loadMore: () => load(Math.floor(items.length / PAGE_SIZE) + 1),
    markRead,
    markAllRead,
  };
}
