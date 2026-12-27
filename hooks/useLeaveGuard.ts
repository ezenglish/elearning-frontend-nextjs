"use client";

import { useCallback, useEffect, useRef } from "react";

const isGuardEntry = () => Boolean(window.history.state?.__ezeLeaveGuard);

const pushGuardEntry = () =>
  window.history.pushState(
    { ...window.history.state, __ezeLeaveGuard: true },
    "",
    window.location.href
  );

/**
 * While `active`, browser Back calls `onAttempt` instead of leaving, and closing
 * or reloading the tab shows the browser's own warning (its text and buttons
 * cannot be changed by a page).
 *
 * Await the returned `release` before navigating away with `router.replace`: it
 * removes the extra history entry that catches Back.
 */
export function useLeaveGuard(active: boolean, onAttempt: () => void) {
  const onAttemptRef = useRef(onAttempt);
  const releasedRef = useRef(false);

  useEffect(() => {
    onAttemptRef.current = onAttempt;
  }, [onAttempt]);

  useEffect(() => {
    if (!active) return;
    const guardedUrl = window.location.href;
    if (!isGuardEntry()) pushGuardEntry();

    const handlePopState = () => {
      // A jump further back lands on another page: too late to stop it.
      if (releasedRef.current || window.location.href !== guardedUrl) return;
      if (!isGuardEntry()) pushGuardEntry();
      onAttemptRef.current();
    };
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!releasedRef.current) event.preventDefault();
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [active]);

  return useCallback(
    () =>
      new Promise<void>((resolve) => {
        releasedRef.current = true;
        if (!isGuardEntry()) return resolve();
        // Let the router handle this popstate too before the caller navigates.
        window.addEventListener("popstate", () => window.setTimeout(resolve, 0), { once: true });
        window.history.back();
      }),
    []
  );
}
