"use client";

import { useEffect, useId, useRef } from "react";
import { hasOpenDialog } from "@/components/ui/dialog";

type ModalHistoryState = Record<string, unknown> & {
  __ezeFullscreenModal?: string;
};

type UseFullscreenModalOptions = {
  /** Whether the full-screen modal is currently open. */
  open: boolean;
  /** Called for every user-initiated close attempt (Close, Escape, browser Back). */
  onRequestClose: () => void;
  /**
   * Set to false when the modal is opened by another mechanism that does not
   * create a history entry, so we never touch Browser History unexpectedly.
   */
  syncHistory?: boolean;
};

/**
 * Shared full-screen modal behaviour:
 * - locks background scroll while open
 * - closes on Escape via `onRequestClose`
 * - keeps a single sentinel history entry so the first browser Back closes
 *   the modal instead of leaving the page
 */
export function useFullscreenModal({
  open,
  onRequestClose,
  syncHistory = true,
}: UseFullscreenModalOptions) {
  const modalId = useId();
  const onRequestCloseRef = useRef(onRequestClose);
  const sentinelActiveRef = useRef(false);
  const cleanupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onRequestCloseRef.current = onRequestClose;
  }, [onRequestClose]);

  // Escape handling + body scroll lock.
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // A confirm dialog on top takes the key first.
      if (event.key !== "Escape" || event.defaultPrevented || hasOpenDialog()) return;
      event.preventDefault();
      onRequestCloseRef.current();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Browser History sync: one sentinel entry per open modal.
  useEffect(() => {
    if (!open || !syncHistory) return;

    const getState = (): ModalHistoryState =>
      (window.history.state ?? {}) as ModalHistoryState;
    const isSentinelEntry = () =>
      getState().__ezeFullscreenModal === modalId;

    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }

    // Avoid pushing twice on re-renders / StrictMode effect re-runs.
    if (!isSentinelEntry()) {
      window.history.pushState(
        { ...getState(), __ezeFullscreenModal: modalId },
        "",
        window.location.href
      );
    }
    sentinelActiveRef.current = true;

    const handlePopState = () => {
      if (!sentinelActiveRef.current) return;

      sentinelActiveRef.current = false;

      // Re-arm the sentinel right away so an async confirm dialog cannot be
      // bypassed by another Back press while it is open.
      window.history.pushState(
        { ...getState(), __ezeFullscreenModal: modalId },
        "",
        window.location.href
      );
      sentinelActiveRef.current = true;

      onRequestCloseRef.current();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);

      const shouldRemoveSentinel =
        sentinelActiveRef.current && isSentinelEntry();
      sentinelActiveRef.current = false;

      if (shouldRemoveSentinel) {
        // Defer one tick so React StrictMode's setup → cleanup → setup cycle
        // does not trigger a spurious history.back() on mount.
        cleanupTimerRef.current = window.setTimeout(() => {
          cleanupTimerRef.current = null;
          if (sentinelActiveRef.current) return;
          if (isSentinelEntry()) {
            window.history.back();
          }
        }, 0);
      }
    };
  }, [open, syncHistory, modalId]);
}
